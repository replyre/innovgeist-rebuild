import { Card, FeaturedList, type CardItem } from "./index";
import { FilterGrid, type FilterOption } from "./FilterGrid";

export type ListItem = CardItem & { tags?: string[]; group?: string };

export const FILTER_AFTER = 12;

export function SmartList({ items, similarLabel, filters = [], filterLabel = "Filter", eager }: { items: ListItem[]; similarLabel?: string; filters?: FilterOption[]; filterLabel?: string; eager?: boolean }) {
  if (!items.length) return null;
  const used = filters.filter((f) => items.some((i) => i.tags?.includes(f.value)));
  if (items.length <= FILTER_AFTER || used.length < 2) return <FeaturedList items={items} similarLabel={similarLabel} eager={eager} />;
  return (
    <FilterGrid
      label={filterLabel}
      filters={used}
      items={items.map((i, n) => ({
        key: i.href,
        tags: i.tags ?? [],
        group: i.group,
        node: <Card item={i.image ? { ...i, text: undefined, kicker: undefined } : i} className="h-full" eager={eager && n === 0} />,
      }))}
    />
  );
}
