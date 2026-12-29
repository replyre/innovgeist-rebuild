"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { cn } from "@/lib/cn";
import { CONSENT_TEXT, COUNTRY_CODES, INDUSTRIES, SOURCES } from "@/leads/options";
import type { LeadResponse } from "@/leads/schema";
import { track } from "@/lib/analytics";
import type { IndustryForm } from "@/leads/industryForms";

type Turnstile = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id?: string) => void;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

type Utm = Partial<Record<"source" | "medium" | "campaign" | "term" | "content" | "gclid" | "fbclid", string>>;
type Fields = Partial<Record<string, string>>;
type State = { kind: "idle" | "sending" } | { kind: "error"; message: string } | { kind: "done"; ref: string; name: string };

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const FT_KEY = "ig_ft";
const UTM_KEY = "ig_utm";

function readUtm(): Utm | undefined {
  const p = new URLSearchParams(window.location.search);
  const out: Utm = {};
  for (const k of ["source", "medium", "campaign", "term", "content"] as const) {
    const v = p.get(`utm_${k}`);
    if (v) out[k] = v.slice(0, 150);
  }
  for (const k of ["gclid", "fbclid"] as const) {
    const v = p.get(k);
    if (v) out[k] = v.slice(0, 300);
  }
  return Object.keys(out).length ? out : undefined;
}

function safeJson<T>(raw: string | null): T | undefined {
  try {
    return raw ? (JSON.parse(raw) as T) : undefined;
  } catch {
    return undefined;
  }
}

export function loadTurnstile() {
  if (window.turnstile) return Promise.resolve();
  const existing = document.querySelector<HTMLScriptElement>("script[data-turnstile]");
  return new Promise<void>((resolve, reject) => {
    const s = existing ?? document.createElement("script");
    s.addEventListener("load", () => resolve());
    s.addEventListener("error", () => reject(new Error("turnstile")));
    if (!existing) {
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      s.async = true;
      s.dataset.turnstile = "";
      document.head.appendChild(s);
    }
  });
}

export const label = "mb-1.5 block text-small font-[560]";
export const control =
  "h-11 w-full rounded-m bg-surface px-3 text-[16px] shadow-[inset_0_0_0_1px_var(--color-line-strong)] transition-shadow focus:outline-none focus:shadow-[inset_0_0_0_1px_var(--color-accent),0_0_0_3px_var(--color-a-100)]";
export const controlErr = "shadow-[inset_0_0_0_1px_var(--color-bad)]";

export function LeadForm({
  whatsapp,
  form = "audit",
  submitLabel = "Request my free audit",
  preset,
  automation,
}: {
  whatsapp: string;
  form?: "audit" | "contact" | "automation";
  submitLabel?: string;
  preset?: IndustryForm;
  automation?: string;
}) {
  const strict = form === "automation";
  const [state, setState] = useState<State>({ kind: "idle" });
  const [fields, setFields] = useState<Fields>({});
  const [token, setToken] = useState("");
  const startedAt = useRef(0);
  const widget = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
    const utm = readUtm();
    if (utm) sessionStorage.setItem(UTM_KEY, JSON.stringify(utm));
    if (!localStorage.getItem(FT_KEY)) {
      localStorage.setItem(
        FT_KEY,
        JSON.stringify({ page: location.pathname, referrer: document.referrer || undefined, utm, at: new Date().toISOString() }),
      );
    }
    if (!SITE_KEY) return;
    let cancelled = false;
    loadTurnstile()
      .then(() => {
        if (cancelled || !widget.current || !window.turnstile) return;
        widgetId.current = window.turnstile.render(widget.current, {
          sitekey: SITE_KEY,
          action: "lead",
          appearance: "interaction-only",
          callback: (t: string) => setToken(t),
          "expired-callback": () => setToken(""),
          "error-callback": () => setToken(""),
        });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
    };
  }, []);

  function focusFirst(errs: Fields) {
    const first = Object.keys(errs)[0];
    if (!first) return;
    const el = formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`);
    el?.focus();
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state.kind === "sending") return;
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? "").trim();

    const errs: Fields = {};
    if (get("name").length < 2) errs.name = "Enter your name";
    if (!/^\d{6,13}$/.test(get("phone").replace(/[\s()-]/g, "").replace(/^0+/, ""))) errs.phone = "Enter a WhatsApp number we can reach";
    if (strict && get("business").length < 2) errs.business = "Enter the name of your organisation";
    if (strict && !get("email")) errs.email = "Enter your email so we can send the audit";
    else if (get("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(get("email"))) errs.email = "Enter a valid email or leave it empty";
    if (!fd.get("consent")) errs.consent = "Tick the box so we can contact you";
    setFields(errs);
    if (Object.keys(errs).length) {
      setState({ kind: "idle" });
      focusFirst(errs);
      return;
    }

    setState({ kind: "sending" });
    const body = {
      form,
      name: get("name"),
      business: get("business"),
      countryCode: get("countryCode"),
      phone: get("phone"),
      email: get("email"),
      industry: get("industry"),
      sources: fd.getAll("sources").map(String),
      website: get("website"),
      automation: automation || undefined,
      size: get("size") || undefined,
      message: get("message"),
      consent: true,
      company_url: get("company_url"),
      startedAt: startedAt.current,
      turnstileToken: token,
      context: {
        page: location.pathname,
        referrer: document.referrer || undefined,
        utm: readUtm() ?? safeJson<Utm>(sessionStorage.getItem(UTM_KEY)),
        firstTouch: safeJson(localStorage.getItem(FT_KEY)),
      },
    };

    try {
      const res = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = (await res.json()) as LeadResponse;
      if (data.ok) {
        track("generate_lead", { form, lead_ref: data.ref, industry: body.industry });
        setState({ kind: "done", ref: data.ref, name: body.name.split(/\s+/)[0] });
        return;
      }
      if (data.fields) {
        setFields(data.fields);
        focusFirst(data.fields);
      }
      setState({ kind: "error", message: data.error });
    } catch {
      setState({ kind: "error", message: "Couldn't send. Check your connection, or message us on WhatsApp." });
    }
    if (widgetId.current && window.turnstile) {
      window.turnstile.reset(widgetId.current);
      setToken("");
    }
  }

  if (state.kind === "done") {
    const wa = `https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi, I just requested a free audit (${state.ref}).`)}`;
    return (
      <div role="status" className="max-w-[520px] rounded-l bg-surface p-7 shadow-edge">
        <p className="text-label uppercase text-accent-text mono">Request received</p>
        <h3 className="mt-3 text-h3 font-[640]">Thanks, {state.name}.</h3>
        <p className="mt-3 text-body text-text-2">
          We&apos;ll message you on WhatsApp within one working day. Your reference is{" "}
          <span className="mono text-text">{state.ref}</span>.
        </p>
        <a
          href={wa}
          target="_blank"
          rel="noopener"
          className="mt-6 inline-flex h-11 items-center rounded-m bg-accent px-5 text-small font-[560] text-white transition-colors hover:bg-accent-hover"
        >
          Continue on WhatsApp now
        </a>
      </div>
    );
  }

  const err = (k: string) =>
    fields[k] ? (
      <p id={`${k}-err`} className="mt-1.5 text-caption text-bad">
        {fields[k]}
      </p>
    ) : null;
  const a11y = (k: string) => ({ "aria-invalid": Boolean(fields[k]) || undefined, "aria-describedby": fields[k] ? `${k}-err` : undefined });

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid max-w-[520px] gap-4">
      <div>
        <label htmlFor="lf-name" className={label}>
          Your name
        </label>
        <input id="lf-name" name="name" autoComplete="name" required className={cn(control, fields.name && controlErr)} {...a11y("name")} />
        {err("name")}
      </div>
      <div>
        <label htmlFor="lf-business" className={label}>
          {preset?.org ?? "Business name"} {strict ? null : <span className="font-normal text-text-3">(optional)</span>}
        </label>
        <input id="lf-business" name="business" autoComplete="organization" placeholder={preset?.orgPlaceholder} required={strict} className={cn(control, fields.business && controlErr)} {...a11y("business")} />
        {err("business")}
      </div>
      <div>
        <label htmlFor="lf-phone" className={label}>
          WhatsApp number
        </label>
        <div className="grid grid-cols-[96px_1fr] gap-2">
          <select name="countryCode" aria-label="Country code" defaultValue={preset?.country ?? "+971"} className={control}>
            {COUNTRY_CODES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <input
            id="lf-phone"
            name="phone"
            inputMode="tel"
            autoComplete="tel-national"
            required
            className={cn(control, fields.phone && controlErr)}
            {...a11y("phone")}
          />
        </div>
        {err("phone") ?? <p className="mt-1.5 text-caption text-text-3">We reply here. No marketing messages.</p>}
      </div>
      <div>
        <label htmlFor="lf-email" className={label}>
          Email {strict ? null : <span className="font-normal text-text-3">(optional)</span>}
        </label>
        <input id="lf-email" name="email" type="email" autoComplete="email" required={strict} className={cn(control, fields.email && controlErr)} {...a11y("email")} />
        {err("email")}
      </div>
      {preset ? (
        <>
          <input type="hidden" name="industry" value={preset.industry} />
          <div>
            <label htmlFor="lf-size" className={label}>
              {preset.size.label} <span className="font-normal text-text-3">(optional)</span>
            </label>
            <select id="lf-size" name="size" defaultValue="" className={control}>
              <option value="">Choose one</option>
              {preset.size.options.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </div>
        </>
      ) : (
        <>
      <div>
          <label htmlFor="lf-industry" className={label}>
            Industry
          </label>
          <select id="lf-industry" name="industry" defaultValue="real-estate" className={control}>
            {INDUSTRIES.map((i) => (
              <option key={i.value} value={i.value}>
                {i.label}
              </option>
            ))}
          </select>
        </div>
        <fieldset>
          <legend className={label}>Where do your enquiries come from?</legend>
          <div className="flex flex-wrap gap-2">
            {SOURCES.map((s) => (
              <label key={s.value} className="cursor-pointer">
                <input type="checkbox" name="sources" value={s.value} className="peer sr-only" />
                <span className="inline-flex h-9 items-center rounded-full bg-surface px-3.5 text-small text-text-2 shadow-[inset_0_0_0_1px_var(--color-line-strong)] transition-colors peer-checked:bg-accent-soft peer-checked:text-accent-text peer-checked:shadow-[inset_0_0_0_1px_var(--color-accent)] peer-focus-visible:ring-2 peer-focus-visible:ring-a-300">
                  {s.label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        </>
      )}
      <div>
        <label htmlFor="lf-website" className={label}>
          Website or Instagram <span className="font-normal text-text-3">(optional)</span>
        </label>
        <input id="lf-website" name="website" inputMode="url" className={cn(control, fields.website && controlErr)} {...a11y("website")} />
        {err("website")}
      </div>
      {form === "contact" || strict ? (
        <div>
          <label htmlFor="lf-message" className={label}>
            {strict ? "How do you handle this today?" : "Message"} <span className="font-normal text-text-3">(optional)</span>
          </label>
          <textarea id="lf-message" name="message" rows={strict ? 3 : 4} placeholder={strict ? "A line or two helps us prepare the audit." : undefined} className={cn(control, strict ? "h-20 py-2.5" : "h-24 py-2.5")} />
        </div>
      ) : null}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>
          Company website
          <input name="company_url" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div ref={widget} />
      <div>
        <label className="grid grid-cols-[18px_1fr] gap-2.5 text-[13px] text-text-3">
          <input type="checkbox" name="consent" className="mt-0.5 h-4 w-4 accent-accent" {...a11y("consent")} />
          <span>
            {CONSENT_TEXT}{" "}
            <Link href="/privacy" className="text-accent-text underline underline-offset-2">
              Privacy policy
            </Link>
          </span>
        </label>
        {err("consent")}
      </div>
      <div>
        <button
          type="submit"
          disabled={state.kind === "sending"}
          className="inline-flex h-[46px] items-center rounded-m bg-accent px-5 text-[15.5px] font-[560] text-white transition-[transform,background-color] hover:bg-accent-hover active:scale-[.97] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {state.kind === "sending" ? "Sending…" : submitLabel}
        </button>
        <p aria-live="polite" className="mt-3 min-h-5 text-small text-bad">
          {state.kind === "error" ? state.message : ""}
        </p>
      </div>
    </form>
  );
}
