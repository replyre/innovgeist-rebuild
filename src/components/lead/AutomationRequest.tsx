"use client";

import { useRef, useState, type ReactNode } from "react";
import { ArrowRight } from "@/components/icons";
import type { IndustryForm } from "@/leads/industryForms";
import { LeadForm } from "./LeadForm";

type Props = { area: string; title: string; detail: string; industryName: string; preset: IndustryForm; whatsapp: string; variant?: "card" | "primary" | "tile"; children?: ReactNode; covers?: string[] };

export function AutomationRequest({ area, title, detail, industryName, preset, whatsapp, variant = "card", children, covers: coversIn }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const show = () => {
    setOpen(true);
    ref.current?.showModal();
  };
  const close = () => ref.current?.close();
  const covers = coversIn ?? [
    `How ${title.charAt(0).toLowerCase()}${title.slice(1)} runs in your ${preset.noun} today, and who does it`,
    "Where it costs time or money, with the steps that slip most often",
    "The automation we would build, the tools it connects and what your team still decides",
    "A fixed quote and a start date, whether or not you go ahead",
  ];
  return (
    <>
      {variant === "tile" ? (
        <button type="button" onClick={show} className="group flex h-full w-full flex-col rounded-l bg-surface p-5 text-start shadow-edge transition-[box-shadow,transform] hover:-translate-y-px hover:shadow-edge-hover">
          {children}
          <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-[14px] font-[560] text-accent-text">
            Get a free deep audit <ArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
        </button>
      ) : variant === "primary" ? (
        <button
          type="button"
          onClick={show}
          className="inline-flex h-[46px] items-center gap-2 rounded-m bg-accent px-5 text-[15.5px] font-[560] text-white shadow-[inset_0_1px_0_oklch(1_0_0/0.18),0_1px_2px_oklch(0.3_0.05_228/0.25)] transition-[transform,background-color] hover:bg-accent-hover active:scale-[.97]"
        >
          {children ?? "Get a free deep audit"}
        </button>
      ) : (
        <button
          type="button"
          onClick={show}
          className="group mt-auto inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-m bg-surface text-[14.5px] font-[560] text-accent-text shadow-[inset_0_0_0_1px_var(--color-line-strong)] transition-[box-shadow,background-color] hover:bg-accent-soft hover:shadow-[inset_0_0_0_1px_var(--color-accent)]"
        >
          Get a free deep audit <ArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" />
        </button>
      )}
      <dialog
        ref={ref}
        onClose={() => setOpen(false)}
        aria-labelledby={`ar-${title}`}
        className="relative m-auto max-h-[calc(100dvh-24px)] w-[min(960px,calc(100vw-24px))] overflow-hidden rounded-xl bg-bg p-0 text-text shadow-[0_24px_80px_oklch(0.2_0.03_228/0.35)] backdrop:bg-[oklch(0.18_0.02_228/0.55)] backdrop:backdrop-blur-[2px]"
      >
        {open ? (
          <>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="absolute top-3 right-3 z-10 flex h-9 w-9 bg-bg/80 backdrop-blur items-center justify-center rounded-full text-text-2 hover:bg-surface-2 hover:text-text"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            <div className="grid max-h-[calc(100dvh-24px)] overflow-y-auto md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div className="bg-surface-2 p-7 pr-14 md:p-9">
              <p className="text-label uppercase text-accent-text mono">
                {area ? `${industryName} · ${area}` : industryName}
              </p>
              <h2 id={`ar-${title}`} className="mt-3 text-h3 font-[640] [font-stretch:90%] text-balance">
                {title}
              </h2>
              <p className="mt-3 text-body text-text-2">{detail}</p>
              <h3 className="mt-7 hidden text-label uppercase text-text-3 mono md:block">The deep audit covers</h3>
              <ul className="mt-3 hidden gap-2.5 md:grid">
                {covers.map((c) => (
                  <li key={c} className="flex gap-2.5 text-[15px]">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true" className="mt-1 shrink-0 text-accent">
                      <path d="M5 12.5 10 17 19 7" />
                    </svg>
                    {c}
                  </li>
                ))}
              </ul>
              <p className="mt-5 border-t border-line pt-4 text-small text-text-2 md:mt-7">Free, no obligation. We reply on WhatsApp within one working day and send the audit by email.</p>
            </div>
            <div className="p-7 md:p-9">
              <h3 className="mb-5 text-h4 font-[620]">Tell us about your {preset.noun}</h3>
              <LeadForm whatsapp={whatsapp} form="automation" preset={preset} automation={area ? `${area}: ${title}` : title} submitLabel="Request my deep audit" />
            </div>
          </div>
          </>
        ) : null}
      </dialog>
    </>
  );
}
