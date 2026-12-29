import "server-only";
import type { ListItem } from "@/components/blocks/SmartList";
import { getCollection, getEntry, type Entry } from "@/content/load";
import { sortForList } from "./cards";
import { card } from "./entry";

type A = Entry<"industry-automations">;

const all = () => sortForList(getCollection("industry-automations") as Entry[]) as A[];
const categoryKey = (c: string) => c.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export const automationsFor = (industry: string) => all().filter((e) => e.data.industry === industry);
export const automationsBasedOn = (useCase: string) => all().filter((e) => e.data.basedOn === useCase);

export function automationItem(e: A, kicker?: string): ListItem {
  return { ...card(e, kicker ?? e.data.category), group: e.data.category, tags: [categoryKey(e.data.category)] };
}

export function categoryFilters(items: A[]) {
  return Array.from(new Set(items.map((e) => e.data.category))).map((c) => ({ value: categoryKey(c), label: c }));
}

export const industryOf = (e: A) => getEntry("industries", e.data.industry);
