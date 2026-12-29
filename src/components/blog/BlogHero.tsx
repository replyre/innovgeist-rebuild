import Image from "next/image";
import { FlowRun } from "@/components/flow/FlowRun";
import { StepIcon, iconFor } from "@/components/icons";
import type { Entry } from "@/content/load";
import { photoFor } from "@/site/cards";
import { label } from "@/site/entry";
import { HeroBars, HtmlHero } from "./visuals";

type Money = Entry<"industries"> | Entry<"use-cases"> | undefined;

function Photo({ src, alt }: { src: string; alt: string }) {
  return <Image src={src} alt={alt} width={1200} height={800} priority sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[3/2] w-full rounded-xl object-cover shadow-lift" />;
}

function Flow({ money }: { money: NonNullable<Money> }) {
  return <FlowRun title={label(money)} steps={money.data.workflow} stack={"stack" in money.data ? money.data.stack : money.data.softwareWorksWith} />;
}

export function BlogHero({ e, money, headings }: { e: Entry<"blog">; money: Money; headings: { id: string; text: string }[] }) {
  const d = e.data;
  const h = d.hero;
  if (h?.type === "image") return <Photo src={h.src} alt={h.alt} />;
  if (h?.type === "bars") return <HeroBars hero={h} sources={d.sources} />;
  if (h?.type === "html") return <HtmlHero src={h.src} title={h.title} ratio={h.ratio} />;
  if (h?.type === "flow" && money) return <Flow money={money} />;
  if (d.cover) return <Photo src={d.cover.src} alt={d.cover.alt} />;
  const photo = photoFor("blog", e);
  if (photo) return <Photo src={photo} alt="" />;
  if (money) return <Flow money={money} />;
  return <Answers items={headings} />;
}

function Answers({ items }: { items: { id: string; text: string }[] }) {
  if (!items.length) return null;
  return (
    <div className="rounded-xl bg-surface p-5 shadow-lift md:p-6">
      <p className="text-label uppercase text-text-3 mono">This post answers</p>
      <ul className="mt-4 grid gap-3">
        {items.slice(0, 5).map((h) => (
          <li key={h.id}>
            <a href={`#${h.id}`} className="flex items-start gap-3 text-body text-n-800 hover:text-text">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent-soft text-accent-text">
                <StepIcon name={iconFor(h.text)} />
              </span>
              <span className="pt-1">{h.text}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
