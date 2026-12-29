import type { CaseItem } from "@/components/site/Cases";
import { getEntry, type Entry } from "@/content/load";
import { sortForList, visibleEntries } from "@/site/cards";
import { MARKET_LABEL } from "@/site/labels";

export function sectorOf(e: Entry<"case-studies">) {
  const d = e.data;
  const ind = d.industry ? getEntry("industries", d.industry) : undefined;
  return ind?.data.industryName ?? d.sector ?? d.industry ?? "";
}

export function caseItem(e: Entry<"case-studies">): CaseItem {
  const d = e.data;
  return {
    href: e.url,
    title: d.title,
    text: d.description,
    kicker: `${sectorOf(e)} · ${MARKET_LABEL[d.market]}`,
    client: d.clientPermission === "named" ? d.client : sectorOf(e),
    logo: d.clientPermission === "named" ? d.logo : undefined,
    logoMark: d.logoMark,
    shot: d.shot,
    result: d.results[0],
  };
}

export function caseList() {
  return sortForList(visibleEntries("case-studies")) as Entry<"case-studies">[];
}
