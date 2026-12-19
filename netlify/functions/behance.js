const BEHANCE_RSS_URL = "https://www.behance.net/feeds/user?username=thwahaahnaf";

function extractTag(block, tagName) {
  const regex = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, "i");
  const match = block.match(regex);
  if (!match) return "";
  return match[1]
    .replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/i, "$1")
    .trim();
}

exports.handler = async function handler() {
  try {
    const response = await fetch(BEHANCE_RSS_URL, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; PortfolioNetlifySync/1.0)"
      }
    });

    if (!response.ok) {
      return {
        statusCode: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "public, max-age=120"
        },
        body: JSON.stringify({ items: [] })
      };
    }

    const xml = await response.text();
    const itemBlocks = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];
    const items = itemBlocks.map((block) => ({
      title: extractTag(block, "title"),
      link: extractTag(block, "link"),
      pubDate: extractTag(block, "pubDate"),
      description: extractTag(block, "description")
    }));

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=120"
      },
      body: JSON.stringify({ items })
    };
  } catch {
    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
      },
      body: JSON.stringify({ items: [] })
    };
  }
};
