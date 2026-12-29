"use client";

import { BrandLogo } from "@/components/brand/BrandLogo";
import { cn } from "@/lib/cn";
import s from "./StoryDemo.module.css";
import { useRun } from "./useRun";

type DemoStep = { log: string; at?: string } | { biz: string; buttons?: string[]; at?: string } | { them: string; at?: string };
export type Demo = { contact: string; side: string; steps: DemoStep[] };

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

export function StoryDemo({ demo, stack }: { demo: Demo; stack?: string[] }) {
  const n = demo.steps.length;
  const { ref, active, reduced, paused, toggle } = useRun(n, { hold: 1700, rest: 3600 });
  const finished = active >= n;
  const shown = demo.steps.slice(0, active);
  const next = demo.steps[active];
  const chat = shown.map((st, i) => ({ st, i })).filter(({ st }) => !("log" in st));
  const logs = demo.steps.map((st, i) => ({ st, i })).filter(({ st }) => "log" in st);
  const lastShown = active - 1;
  const [side, ...rest] = demo.side.split(",");

  return (
    <div ref={ref} className="rounded-xl bg-surface p-4 shadow-lift sm:p-5" role="figure" aria-label={`Example: ${demo.contact}`}>
      <div className="mb-3.5 flex items-center justify-between">
        <p className="text-label uppercase text-text-3 mono">Live example · sample data</p>
        {!reduced && !finished ? (
          <button type="button" onClick={toggle} aria-pressed={paused} className="rounded-s px-2 py-1 text-caption text-text-2 hover:bg-surface-2">
            {paused ? "Play" : "Pause"}
          </button>
        ) : null}
      </div>

      <div className={s.grid}>
        <div className={s.phone} aria-hidden="true">
          <div className={s.screen}>
            <div className={s.top}>
              <span className={s.av}>{initials(demo.contact)}</span>
              <span className="min-w-0">
                <span className={cn(s.nm, "block truncate")}>{demo.contact}</span>
                <span className={s.ps}>WhatsApp Business</span>
              </span>
            </div>
            <div className={s.chat}>
              {chat.map(({ st, i }) => {
                if ("biz" in st) {
                  const reply = demo.steps.slice(i + 1, active).find((x) => "them" in x) as { them: string } | undefined;
                  return (
                    <div key={i} className={cn("contents")}>
                      <div className={cn(s.m, s.biz, s.enter)}>
                        {st.biz}
                        <span className={s.t}>{st.at ?? ""}</span>
                      </div>
                      {st.buttons?.length ? (
                        <div className={cn(s.btns, s.enter)}>
                          {st.buttons.map((b) => (
                            <span key={b} className={cn(s.btn, reply?.them === b && s.tapped)}>
                              {b}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  );
                }
                return (
                  <div key={i} className={cn(s.m, s.them, s.enter)}>
                    {"them" in st ? st.them : null}
                    <span className={s.t}>
                      {st.at ?? ""}
                      <span className={s.tk}>✓✓</span>
                    </span>
                  </div>
                );
              })}
              {!finished && next && "biz" in next && active > 0 ? (
                <div className={s.typing}>
                  <i />
                  <i />
                  <i />
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className={s.side}>
          <p className={s.sideH}>
            {side}
            {rest.length ? <span>,{rest.join(",")}</span> : null}
          </p>
          <ol className={s.log}>
            {logs.map(({ st, i }) => {
              const done = i < active;
              const pend = !done && i === active;
              return (
                <li key={i} className={cn(done && s.done, pend && s.pend, i === lastShown && s.just)}>
                  <span className={s.dot} />
                  <span className={s.row}>
                    <span className={s.tx}>{"log" in st ? st.log : null}</span>
                    {st.at ? <span className={cn(s.tm, "mono")}>{done ? st.at : ""}</span> : null}
                  </span>
                </li>
              );
            })}
          </ol>
          {stack?.length ? (
            <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-line pt-3 text-caption text-text-3">
              <span>Runs on</span>
              {stack.slice(0, 4).map((x) => (
                <span key={x} className="inline-flex items-center gap-1.5 text-text-2">
                  <BrandLogo name={x} size={14} fallback="bolt" />
                  {x}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {lastShown >= 0 ? (() => {
          const st = demo.steps[lastShown];
          return "log" in st ? st.log : "biz" in st ? `${demo.contact}: ${st.biz}` : `Reply: ${st.them}`;
        })() : ""}
      </p>
    </div>
  );
}
