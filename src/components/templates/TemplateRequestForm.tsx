"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { StepIcon } from "@/components/icons";
import { btnPrimary } from "@/components/blocks";
import { control, controlErr, label, loadTurnstile } from "@/components/lead/LeadForm";
import { cn } from "@/lib/cn";
import { track } from "@/lib/analytics";
import { COUNTRY_CODES } from "@/leads/options";
import type { TemplateRequestResponse } from "@/leads/templateRequest";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const SAVED_KEY = "ig_tpl_contact";

type Saved = { email: string; name?: string; countryCode?: string; phone?: string };
type Fields = Partial<Record<"email" | "name" | "phone", string>>;
type State = { kind: "idle" | "sending" } | { kind: "error"; message: string } | { kind: "done"; email: string; queued?: boolean };

function readSaved(): Saved | undefined {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    const v = raw ? (JSON.parse(raw) as Saved) : undefined;
    return v?.email ? v : undefined;
  } catch {
    return undefined;
  }
}

export function TemplateRequestForm({ slug, title, platform }: { slug: string; title: string; platform: "apps-script" | "n8n" }) {
  const [saved, setSaved] = useState<Saved>();
  const [editing, setEditing] = useState(true);
  const [state, setState] = useState<State>({ kind: "idle" });
  const [errors, setErrors] = useState<Fields>({});
  const [token, setToken] = useState("");
  const startedAt = useRef(0);
  const widget = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string>(undefined);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
    const s = readSaved();
    if (s) {
      setSaved(s);
      setEditing(false);
    }
    if (!SITE_KEY) return;
    let cancelled = false;
    loadTurnstile()
      .then(() => {
        if (cancelled || !widget.current || !window.turnstile) return;
        widgetId.current = window.turnstile.render(widget.current, {
          sitekey: SITE_KEY,
          action: "template",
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

  async function send(values: Saved, honeypot: string) {
    setState({ kind: "sending" });
    setErrors({});
    try {
      const res = await fetch("/api/template-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          template: slug,
          email: values.email,
          name: values.name || undefined,
          countryCode: values.phone ? values.countryCode : undefined,
          phone: values.phone || undefined,
          company_url: honeypot || undefined,
          startedAt: startedAt.current,
          turnstileToken: token,
          page: location.pathname,
        }),
      });
      const body = (await res.json().catch(() => ({ ok: false, error: "Something went wrong. Please try again." }))) as TemplateRequestResponse;
      if (!body.ok) {
        setErrors(body.fields ?? {});
        setState({ kind: "error", message: body.error });
        if (body.fields) setEditing(true);
        return;
      }
      localStorage.setItem(SAVED_KEY, JSON.stringify(values));
      setSaved(values);
      setEditing(false);
      track("generate_lead", { form: "template", template: slug });
      setState({ kind: "done", email: values.email, queued: body.queued });
    } catch {
      setState({ kind: "error", message: "Network problem. Please check your connection and try again." });
    } finally {
      if (widgetId.current && window.turnstile) {
        window.turnstile.reset(widgetId.current);
        setToken("");
      }
    }
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const values: Saved = {
      email: String(f.get("email") ?? "").trim(),
      name: String(f.get("name") ?? "").trim() || undefined,
      countryCode: String(f.get("countryCode") ?? "+91"),
      phone: String(f.get("phone") ?? "").trim() || undefined,
    };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      setErrors({ email: "Enter a valid email so we can send the template" });
      setState({ kind: "idle" });
      return;
    }
    void send(values, String(f.get("company_url") ?? ""));
  }

  if (state.kind === "done")
    return (
      <div className="rounded-xl bg-surface p-6 shadow-edge md:p-8" role="status">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ok-bg text-ok">
          <StepIcon name="check" size={20} />
        </span>
        <p className="mt-4 text-h4 font-[600]">{state.queued ? "Request received" : `Sent to ${state.email}`}</p>
        <p className="mt-1.5 text-body text-text-2">
          {state.queued ? (
            <>
              We&apos;ll email <b className="font-[560] text-text">{title}</b> and its setup guide to {state.email} within one working day.
            </>
          ) : (
            <>
              Check your inbox in a minute for <b className="font-[560] text-text">{title}</b> and its setup guide. If it isn&apos;t there, look in Spam or Promotions.
            </>
          )}
        </p>
        <button type="button" onClick={() => setState({ kind: "idle" })} className="mt-4 text-small font-[560] text-accent-text">
          Send it again
        </button>
      </div>
    );

  return (
    <form ref={form} onSubmit={onSubmit} noValidate className="rounded-xl bg-surface p-6 shadow-edge md:p-8">
      <p className="text-h3 font-[620] [font-stretch:90%]">Get this template free</p>
      <ul className="mt-4 grid gap-2 text-small text-text-2">
        {[platform === "n8n" ? "The workflow file to import into n8n" : "The script to paste into Apps Script", "A step-by-step setup guide", "Sent to your email from Google Drive"].map((t) => (
          <li key={t} className="flex items-center gap-2.5">
            <StepIcon name="check" className="text-ok" />
            {t}
          </li>
        ))}
      </ul>

      <input type="text" name="company_url" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 opacity-0" />

      {saved && !editing ? (
        <div className="mt-6 border-t border-line pt-6">
          <p className="text-small text-text-2">
            Sending to <b className="font-[560] text-text">{saved.email}</b>
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button type="button" disabled={state.kind === "sending"} onClick={() => void send(saved, "")} className={cn(btnPrimary, "gap-2")}>
              <StepIcon name="mail" size={18} />
              {state.kind === "sending" ? "Sending…" : "Email me this template"}
            </button>
            <button type="button" onClick={() => setEditing(true)} className="text-small font-[560] text-accent-text">
              Use a different email
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor={`${slug}-email`} className={label}>
              Email <span className="font-[400] text-text-3">(we send it here)</span>
            </label>
            <input
              id={`${slug}-email`}
              name="email"
              type="email"
              autoComplete="email"
              required
              defaultValue={saved?.email}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? `${slug}-email-err` : undefined}
              className={cn(control, errors.email && controlErr)}
            />
            {errors.email ? (
              <p id={`${slug}-email-err`} className="mt-1.5 text-small text-bad">
                {errors.email}
              </p>
            ) : null}
          </div>
          <div>
            <label htmlFor={`${slug}-name`} className={label}>
              Name <span className="font-[400] text-text-3">(optional)</span>
            </label>
            <input id={`${slug}-name`} name="name" autoComplete="name" defaultValue={saved?.name} className={control} />
          </div>
          <div>
            <label htmlFor={`${slug}-phone`} className={label}>
              WhatsApp <span className="font-[400] text-text-3">(optional)</span>
            </label>
            <div className="flex gap-2">
              <select name="countryCode" aria-label="Country code" defaultValue={saved?.countryCode ?? "+91"} className={cn(control, "w-[86px] shrink-0 px-2")}>
                {COUNTRY_CODES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                id={`${slug}-phone`}
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                defaultValue={saved?.phone}
                aria-invalid={Boolean(errors.phone)}
                className={cn(control, errors.phone && controlErr)}
              />
            </div>
            {errors.phone ? <p className="mt-1.5 text-small text-bad">{errors.phone}</p> : null}
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={state.kind === "sending"} className={cn(btnPrimary, "h-12 w-full justify-center gap-2")}>
              <StepIcon name="mail" size={18} />
              {state.kind === "sending" ? "Sending…" : "Email me this template"}
            </button>
            <p className="mt-2.5 text-center text-caption text-text-3">No spam. No sign-up. Free to use and change.</p>
          </div>
        </div>
      )}

      <div ref={widget} className="empty:hidden mt-3" />
      {state.kind === "error" ? (
        <p className="mt-3 text-small text-bad" role="alert">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
