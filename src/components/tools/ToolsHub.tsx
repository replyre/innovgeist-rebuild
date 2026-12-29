import type { CardItem } from "@/components/blocks";
import { FilterHub } from "@/components/site/FilterHub";

export type HubTool = CardItem & { type: string };
const LABEL: Record<string, string> = { interactive: "Generators & calculators", templates: "Templates", external: "Apps" };

export function ToolsHub({ items }: { items: HubTool[] }) {
  return <FilterHub items={items.map(({ type, ...i }) => ({ ...i, group: type }))} labels={LABEL} ariaLabel="Filter tools" similarLabel="More free tools" eager />;
}
