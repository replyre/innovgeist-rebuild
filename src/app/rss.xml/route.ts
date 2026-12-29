import { getCollection, getEntry } from "@/content/load";
import { absoluteUrl, site } from "@/seo/site";
import { esc, xmlResponse } from "@/seo/xml";

export const dynamic = "force-static";

export function GET() {
  const posts = getCollection("blog")
    .filter((e) => e.data.status === "published")
    .sort((a, b) => b.data.published.localeCompare(a.data.published));
  const items = posts.map((e) => {
    const author = getEntry("people", e.data.author ?? "")?.data.name ?? site.name;
    return [
      "    <item>",
      `      <title>${esc(e.data.title)}</title>`,
      `      <link>${esc(absoluteUrl(e.url))}</link>`,
      `      <guid isPermaLink="true">${esc(absoluteUrl(e.url))}</guid>`,
      `      <pubDate>${new Date(`${e.data.published}T00:00:00Z`).toUTCString()}</pubDate>`,
      `      <dc:creator>${esc(author)}</dc:creator>`,
      `      <description>${esc(e.data.answer)}</description>`,
      "    </item>",
    ].join("\n");
  });
  const updated = posts[0]?.data.updated;
  return xmlResponse(
    [
      '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">',
      "  <channel>",
      `    <title>${esc(`${site.name} blog`)}</title>`,
      `    <link>${esc(absoluteUrl("/blog"))}</link>`,
      `    <atom:link href="${esc(absoluteUrl("/rss.xml"))}" rel="self" type="application/rss+xml" />`,
      `    <description>${esc(site.shortDescription)}</description>`,
      "    <language>en</language>",
      ...(updated ? [`    <lastBuildDate>${new Date(`${updated}T00:00:00Z`).toUTCString()}</lastBuildDate>`] : []),
      ...items,
      "  </channel>",
      "</rss>",
      "",
    ].join("\n"),
    "application/rss+xml",
  );
}
