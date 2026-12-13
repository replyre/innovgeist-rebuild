import { renderOg, OG_CONTENT_TYPE, OG_SIZE } from "@/og/render";
import { site } from "@/seo/site";

export const alt = `${site.name}: ${site.tagline}`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOg({ title: site.tagline, kicker: "Done-for-you automation · Dubai · India" });
}
