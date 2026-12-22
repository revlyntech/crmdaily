"""Finds real sources for an article and makes sure they are linked.

Only a URL that a web search actually returned (or that came from the day's news
feed) may be linked. Anything else the model writes as a link is removed, so an
invented URL can never be published.
"""
import html
import re
from urllib.parse import urlsplit

MODEL = "claude-sonnet-4-6"
MIN_SOURCES = 2
OWN_DOMAIN = "crmdaily.co"
ANCHOR = re.compile(r'<a\b[^>]*?href=["\']([^"\']+)["\'][^>]*>(.*?)</a>', re.I | re.S)


def url_key(url):
    """Same page, ignoring http/https, www, tracking tags and a final slash."""
    parts = urlsplit(html.unescape(url).strip())
    query = "&".join(p for p in parts.query.split("&") if p and not p.lower().startswith("utm_"))
    host = parts.netloc.lower().removeprefix("www.")
    return host + parts.path.rstrip("/") + ("?" + query if query else "")


def is_own(url):
    host = urlsplit(url).netloc.lower()
    return not host or host == OWN_DOMAIN or host.endswith("." + OWN_DOMAIN)


def search_and_ask(client, prompt, max_searches=5, max_tokens=4000):
    """Runs a prompt with web search. Returns (text, {url: page title})."""
    messages = [{"role": "user", "content": prompt}]
    found, text = {}, []
    for _ in range(4):  # a long search turn can pause and must be continued
        reply = client.messages.create(
            model=MODEL,
            max_tokens=max_tokens,
            messages=messages,
            tools=[{
                "type": "web_search_20250305",
                "name": "web_search",
                "max_uses": max_searches,
                "blocked_domains": [OWN_DOMAIN],
            }],
        )
        for block in reply.content:
            if block.type == "text":
                text.append(block.text)
            elif block.type == "web_search_tool_result" and isinstance(block.content, list):
                for result in block.content:
                    found[result.url] = result.title or urlsplit(result.url).netloc
        if reply.stop_reason != "pause_turn":
            break
        messages.append({"role": "assistant", "content": reply.content})
    return "".join(text), found


def research(topic, instruction, client):
    """Facts for an article, each with its source. Returns (notes, sources)."""
    notes, sources = search_and_ask(client, f"""Research this article for a CRM and RevOps publication.

TOPIC: {topic}
TASK: {instruction}

Search the web, then list 6 to 10 specific, current facts the article can use: prices, limits, features, dates, definitions or study results.

Rules:
- Prefer original sources: the vendor's own pricing, documentation or announcement, a government or standards body, or the study itself. Avoid listicles and affiliate sites.
- State only what a page you found says. If sources disagree, say so.
- Write each fact as one line in your own words: FACT - full source URL
Reply with only the list.""")
    print(f"   Research: {len(sources)} pages found")
    return notes, sources


def link_sources(content, allowed):
    """Removes outside links that are not in `allowed` ({url: title}) and adds a
    Sources list of those that are used. Returns (html, number of sources)."""
    known = {url_key(u): (u, t) for u, t in allowed.items()}
    used = {}

    def check(match):
        href, label = match.group(1), match.group(2)
        if is_own(href):
            return match.group(0)
        key = url_key(href)
        if key not in known:
            print(f"   Removed a link that is not a verified source: {href[:80]}")
            return label
        url, title = known[key]
        used[key] = (url, title)
        return f'<a href="{html.escape(url)}" target="_blank" rel="noopener">{label}</a>'

    content = ANCHOR.sub(check, content)
    if used:
        items = "".join(
            f'<li><a href="{html.escape(u)}" target="_blank" rel="noopener">{html.escape(t)}</a>'
            f' ({html.escape(urlsplit(u).netloc.removeprefix("www."))})</li>'
            for u, t in used.values()
        )
        content = content.rstrip() + f"\n<h2>Sources</h2>\n<ul>{items}</ul>"
    return content, len(used)


def link_phrase(content, phrase, url):
    """Links the first plain-text appearance of `phrase`. Never touches text
    inside a tag, an existing link or a heading. Returns None if not found."""
    depth = 0
    pieces = re.split(r"(<[^>]+>)", content)
    for i, piece in enumerate(pieces):
        if piece.startswith("<"):
            if re.match(r"<(a|h[1-6])\b", piece, re.I):
                depth += 1
            elif re.match(r"</(a|h[1-6])\b", piece, re.I):
                depth -= 1
        elif depth == 0 and phrase in piece:
            link = f'<a href="{html.escape(url)}" target="_blank" rel="noopener">{phrase}</a>'
            pieces[i] = piece.replace(phrase, link, 1)
            return "".join(pieces)
    return None
