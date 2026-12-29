import { absoluteUrl } from "@/seo/site";
import { SITEMAPS, urlsFor } from "@/seo/routes";
import { esc, xmlResponse } from "@/seo/xml";

export const dynamic = "force-static";

export function GET() {
  const items = SITEMAPS.map((name) => ({ name, urls: urlsFor(name) }))
    .filter((s) => s.urls.length)
    .map((s) => {
      const last = s.urls.map((u) => u.updated).sort().at(-1);
      return `  <sitemap><loc>${esc(absoluteUrl(`/sitemaps/${s.name}.xml`))}</loc>${last ? `<lastmod>${last}</lastmod>` : ""}</sitemap>`;
    });
  return xmlResponse(`<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items.join("\n")}\n</sitemapindex>\n`);
}
