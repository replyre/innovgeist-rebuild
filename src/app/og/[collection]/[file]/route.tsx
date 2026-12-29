import { COLLECTION_NAMES, type CollectionName } from "@/content/collections";
import { getCollection, getEntry, type Entry } from "@/content/load";
import { renderOg } from "@/og/render";
import { OG_HUBS, hubCard, ogCard, ogFile } from "@/seo/og";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  const entries = COLLECTION_NAMES.filter((c) => c !== "legal").flatMap((c) => (getCollection(c) as Entry[]).map((e) => ({ collection: c, file: ogFile(e.slug) })));
  const hubs = Object.keys(OG_HUBS)
    .filter((h) => hubCard(h))
    .map((h) => ({ collection: "hub", file: `${h}.png` }));
  return [...entries, ...hubs];
}

const notFound = () => new Response("Not found", { status: 404 });

export async function GET(_req: Request, ctx: { params: Promise<{ collection: string; file: string }> }) {
  const { collection, file } = await ctx.params;
  const slug = file.replace(/\.png$/, "").replace(/__/g, "/");
  if (collection === "hub") {
    const card = hubCard(slug);
    return card ? renderOg(card) : notFound();
  }
  if (!COLLECTION_NAMES.includes(collection as CollectionName)) return notFound();
  const e = getEntry(collection as CollectionName, slug) as Entry | undefined;
  return e ? renderOg(await ogCard(e)) : notFound();
}
