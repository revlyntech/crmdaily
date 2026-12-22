"""Stops the site publishing the same article twice.

The live WordPress archive is the source of truth, not a local log file. Every
check here compares against what is actually published. If the archive cannot be
read, fetch_live_posts() raises, and nothing is published that run.
"""
import json
import os
import re

import requests

GRAPHQL_URL = "https://cms.crmdaily.co/graphql"
REDIRECTS_FILE = os.path.join(
    os.path.dirname(os.path.abspath(__file__)), "..", "src", "data", "articleRedirects.json"
)

# Categories that work through a fixed topic list. News categories do not.
EVERGREEN_CATEGORIES = {
    "CRM Fundamentals", "Explainer", "Tool Comparison", "Deep Guide", "Best Tools",
}

IGNORED_WORDS = set(
    "a an the is are was be do does did and or of to in on for with from by at as it its "
    "your you our we they that this what why how which who when should can will every "
    "complete guide explained definition examples actually really best matter matters "
    "one new need needs team teams vs versus".split()
)

SIMILAR_TITLE = 0.6


def words(text):
    """The meaningful words of a title. Years are dropped, so a 2026 and a 2027
    version of one article count as the same article."""
    text = re.sub(r"&#?\w+;", " ", (text or "").lower()).replace("'", "").replace("\u2019", "")
    found = re.findall(r"[a-z0-9]+", text)
    return {w for w in found if w not in IGNORED_WORDS and not re.fullmatch(r"20\d\d", w)}


def _comparison(title):
    """The two sides of an 'A vs B' title as word sets, else None."""
    match = re.match(r"(.+?)\s+vs\.?\s+([^:?,]+)", title or "", re.I)
    return tuple(words(side) for side in match.groups()) if match else None


def _same_comparison(sides, title):
    """True if `title` is also a comparison that names both sides."""
    return bool(re.search(r"\bvs\b", title, re.I)) and all(sides) and all(s <= words(title) for s in sides)


def similarity(a, b):
    wa, wb = words(a), words(b)
    return len(wa & wb) / len(wa | wb) if wa and wb else 0.0


def fetch_live_posts():
    """Every published post as {title, slug, category}. Raises on any failure."""
    query = """query($after: String) {
      posts(first: 100, after: $after, where: { status: PUBLISH }) {
        nodes { title slug categories { nodes { name } } }
        pageInfo { hasNextPage endCursor }
      }
    }"""
    posts, after = [], None
    while True:
        response = requests.post(
            GRAPHQL_URL, json={"query": query, "variables": {"after": after}}, timeout=30
        )
        response.raise_for_status()
        data = response.json()
        if data.get("errors"):
            raise RuntimeError(f"WordPress error: {data['errors'][0].get('message')}")
        page = data["data"]["posts"]
        for node in page["nodes"]:
            categories = node["categories"]["nodes"]
            posts.append({
                "title": node["title"],
                "slug": node["slug"],
                "category": categories[0]["name"] if categories else "",
            })
        after = page["pageInfo"]["endCursor"]
        if not page["pageInfo"]["hasNextPage"] or not after:
            break
    if not posts:
        raise RuntimeError("WordPress returned no posts, so duplicates cannot be checked")
    return posts


def redirected_slugs():
    with open(REDIRECTS_FILE, encoding="utf-8") as f:
        return set(json.load(f))


def topic_is_covered(topic, posts):
    """True if an evergreen topic from writer.py already has a live article."""
    pair = _comparison(topic)
    core = words(re.split(r"[:?]", topic)[0])
    for post in posts:
        if post["category"] not in EVERGREEN_CATEGORIES:
            continue
        if pair:
            if _same_comparison(pair, post["title"]):
                return True
        elif core and core <= words(post["title"]):
            return True
        elif similarity(topic, post["title"]) >= SIMILAR_TITLE:
            return True
    return False


def find_duplicate(title, posts):
    """The live title that this new title repeats, or None."""
    pair = _comparison(title)
    for post in posts:
        if pair and _same_comparison(pair, post["title"]):
            return post["title"]
        if similarity(title, post["title"]) >= SIMILAR_TITLE:
            return post["title"]
    return None
