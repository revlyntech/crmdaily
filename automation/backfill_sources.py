"""Adds source links to articles that are already published.

  python automation/backfill_sources.py --limit 5     find sources, change nothing
  python automation/backfill_sources.py --apply       publish what was found

The first command writes source_backfill_report.json. Read it before applying.
It also lists claims that no source supports, which need a person to fix.
Needs ANTHROPIC_API_KEY, and WP_APP_PASSWORD for both commands.
"""
import argparse
import json
import os
import re

import requests

from dedupe import fetch_live_posts, redirected_slugs
from publisher import WP_URL, get_auth_header
from sources import link_phrase, link_sources, search_and_ask, url_key

REPORT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "source_backfill_report.json")


def load_report():
    if os.path.exists(REPORT):
        with open(REPORT, encoding="utf-8") as f:
            return json.load(f)
    return {}


def save_report(report):
    with open(REPORT, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2, ensure_ascii=False)


def get_post(slug, headers):
    response = requests.get(
        f"{WP_URL}/wp-json/wp/v2/posts", params={"slug": slug, "context": "edit"},
        headers=headers, timeout=30,
    )
    response.raise_for_status()
    return response.json()[0]


def find_sources(title, content, client):
    text, found = search_and_ask(client, f"""Fact-check this published article and find sources for it.

TITLE: {title}
ARTICLE HTML:
{content}

Pick the 4 to 8 claims that most need a source: prices, numbers, dates, product features, definitions. Search for each one, preferring the vendor's own page or the original study.

Reply with only this JSON:
{{"links": [{{"phrase": "3 to 8 words copied exactly from the article text", "url": "page you found that supports the claim"}}],
 "unsupported": [{{"claim": "claim that is wrong, outdated or that you could not support", "note": "what you found"}}]}}
Only add a link when the page clearly supports the claim. The phrase must not include HTML tags.""", max_searches=8)
    result = json.loads(re.search(r"\{.*\}", text, re.S).group(0))
    known = {url_key(u): u for u in found}
    links = [
        {"phrase": l["phrase"], "url": known[url_key(l["url"])], "title": found[known[url_key(l["url"])]]}
        for l in result.get("links", [])
        if url_key(l["url"]) in known and link_phrase(content, l["phrase"], l["url"])
    ]
    return {"links": links, "unsupported": result.get("unsupported", [])}


def add_links(content, links):
    for link in links:
        content = link_phrase(content, link["phrase"], link["url"]) or content
    # Links the article already had are kept, so they count as allowed here.
    allowed = {u: u for u in re.findall(r'href=["\'](https?://[^"\']+)', content)}
    allowed.update({l["url"]: l["title"] for l in links})
    return link_sources(content, allowed)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--limit", type=int, default=5, help="articles to check (default 5)")
    parser.add_argument("--slug", help="check one article")
    parser.add_argument("--apply", action="store_true", help="publish the links in the report")
    args = parser.parse_args()
    report, headers = load_report(), get_auth_header()

    if args.apply:
        for slug, entry in report.items():
            if entry.get("applied") or not entry["links"]:
                continue
            post = get_post(slug, headers)
            content = post["content"]["raw"]
            if "<h2>Sources</h2>" in content:
                continue
            content, count = add_links(content, entry["links"])
            response = requests.post(
                f"{WP_URL}/wp-json/wp/v2/posts/{post['id']}",
                headers=headers, json={"content": content}, timeout=30,
            )
            response.raise_for_status()
            entry["applied"] = True
            save_report(report)
            print(f"Updated {slug}: {count} sources")
        return

    import anthropic
    client = anthropic.Anthropic(api_key=os.environ["ANTHROPIC_API_KEY"])
    skip = redirected_slugs() | set(report)
    slugs = [args.slug] if args.slug else [p["slug"] for p in fetch_live_posts() if p["slug"] not in skip][:args.limit]
    for slug in slugs:
        post = get_post(slug, headers)
        content = post["content"]["raw"]
        if "<h2>Sources</h2>" in content:
            continue
        try:
            report[slug] = find_sources(post["title"]["raw"], content, client)
        except (AttributeError, ValueError, KeyError) as error:
            print(f"Skipped {slug}: unreadable reply ({error})")
            continue
        save_report(report)
        print(f"{slug}: {len(report[slug]['links'])} links, {len(report[slug]['unsupported'])} claims to check")
    print(f"\nNothing was published. Review {REPORT}, then run with --apply.")


if __name__ == "__main__":
    main()
