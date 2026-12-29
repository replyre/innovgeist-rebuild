import { absoluteUrl } from "@/seo/site";
import { SITEMAPS, urlsFor, type SitemapName } from "@/seo/routes";
import { esc, xmlResponse } from "@/seo/xml";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return SITEMAPS.map((name) => ({ name: `${name}.xml` }));
}

export async function GET(_req: Request, ctx: { params: Promise<{ name: string }> }) {
  const { name } = await ctx.params;
  const key = name.replace(/\.xml$/, "") as SitemapName;
  if (!SITEMAPS.includes(key)) return new Response("Not found", { status: 404 });
  const rows = urlsFor(key).map((u) => `  <url><loc>${esc(absoluteUrl(u.path))}</loc><lastmod>${u.updated}</lastmod></url>`);
  return xmlResponse(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</urlset>\n`);
}
