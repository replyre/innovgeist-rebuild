import { renderOg, OG_CONTENT_TYPE, OG_SIZE } from "@/og/render";
import { homeCard } from "@/seo/og";
import { site } from "@/seo/site";

export const alt = `${site.name}: ${site.tagline}`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOg(homeCard(site.tagline));
}
