import "server-only";
import type { CardItem } from "@/components/blocks";
import type { Entry } from "@/content/load";
import { visibleEntries } from "./cards";

export type TemplateCard = CardItem & { platform: "apps-script" | "n8n"; category: string; setupMinutes: number };

const PLATFORM_LABEL = { "apps-script": "Apps Script", n8n: "n8n" } as const;

export function templateCard(e: Entry<"templates">): TemplateCard {
  const d = e.data;
  return { href: e.url, title: d.title, text: d.description, kicker: `${PLATFORM_LABEL[d.platform]} · ${d.setupMinutes} min setup`, platform: d.platform, category: d.category, setupMinutes: d.setupMinutes };
}

export function allTemplates(): TemplateCard[] {
  return (visibleEntries("templates") as Entry<"templates">[])
    .sort((a, b) => a.data.platform.localeCompare(b.data.platform) || a.data.title.localeCompare(b.data.title))
    .map(templateCard);
}
