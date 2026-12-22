import sys
import os

os.chdir(os.path.dirname(os.path.abspath(__file__)))

from scraper import scrape_news, save_published_title, save_published_url
from writer import generate_article, save_used_topic
from sources import MIN_SOURCES
from publisher import publish_article
from emailer import run as send_newsletter

def run():
    print("=" * 50)
    print("CRM Daily - Automation Engine")
    print("=" * 50)

    # Step 1 - Scrape news
    print("\n📰 Step 1: Fetching today's CRM news...")
    news = scrape_news()

    if not news:
        print("❌ No relevant news found. Skipping today.")
        sys.exit(0)

    # Step 2 - Write article
    print("\n✍️  Step 2: Writing article with Claude AI...")
    article, rejected = None, []
    for attempt in range(2):
        draft = generate_article(news, avoid_titles=rejected)
        if draft["duplicate_of"]:
            print(f"   ⏭ Repeats a live article: {draft['duplicate_of']}")
            rejected.append(draft["title"])
        elif draft["source_count"] < MIN_SOURCES:
            print(f"   ⏭ Only {draft['source_count']} sources linked, {MIN_SOURCES} needed")
        else:
            article = draft
            break
    if not article:
        print("\n❌ No new, sourced article this run. Nothing published.")
        sys.exit(1)

    # Step 3 - Publish to WordPress
    print("\n🚀 Step 3: Publishing to WordPress...")
    success = publish_article(article)

    if not success:
        print("\n❌ Publishing failed")
        sys.exit(1)

    # Log the published title and source URLs so they are never repeated
    save_published_title(article["title"])
    if article["topic"]:
        save_used_topic(article["category"], article["topic"])
    for item in news:
        if item.get("link"):
            save_published_url(item["link"])
    print(f"   📝 Logged title + {len(news)} source URLs to dedup lists")

    # Step 4 - Send newsletter
    send_newsletter(article)

    print("\n✅ Done! Article live + newsletter sent to subscribers.")

if __name__ == "__main__":
    run()
