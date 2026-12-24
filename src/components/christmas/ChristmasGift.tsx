"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Options as ConfettiOptions } from "canvas-confetti";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/cn";
import { AUTOMATIONS, GIFTS, PAGE_URL, TERMS, WHATSAPP_NUMBER, type GiftChoice } from "./data";
import { GiftBox, MiniGift } from "./GiftBox";
import styles from "./christmas.module.css";

type Status = "idle" | "sending" | "done" | "error";

const inputCls =
  "w-full bg-void border border-stone-600/40 rounded-lg px-4 py-3 text-[15px] text-chalk placeholder:text-stone-600 focus:outline-none focus:border-accent/60 transition-colors";

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

async function celebrate() {
  const confetti = (await import("canvas-confetti")).default;
  const colors = ["#2DD4BF", "#F59E0B", "#ef4444", "#F5F0EB"];
  if (prefersReducedMotion()) {
    confetti({ particleCount: 80, spread: 90, origin: { y: 0.6 }, colors, disableForReducedMotion: false });
    return;
  }
  const burst = (ratio: number, opts: ConfettiOptions) =>
    confetti({ origin: { y: 0.65 }, colors, ...opts, particleCount: Math.floor(420 * ratio) });
  burst(0.25, { spread: 26, startVelocity: 55 });
  burst(0.2, { spread: 60 });
  burst(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
  burst(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
  burst(0.1, { spread: 120, startVelocity: 45 });
  const end = Date.now() + 4000;
  (function frame() {
    confetti({ particleCount: 2, angle: 60, spread: 55, origin: { x: 0 }, colors });
    confetti({ particleCount: 2, angle: 120, spread: 55, origin: { x: 1 }, colors });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}

function readSource(): Record<string, string> {
  const params = new URLSearchParams(window.location.search);
  const out: Record<string, string> = {};
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "ref"]) {
    const v = params.get(key);
    if (v) out[key] = v;
  }
  if (document.referrer) out.referrer = document.referrer;
  out.landing = window.location.pathname + window.location.search;
  return out;
}

function waLink(text: string, number = WHATSAPP_NUMBER) {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export function ChristmasGift() {
  const [open, setOpen] = useState(false);
  const [sound, setSound] = useState(true);
  const [gift, setGift] = useState<GiftChoice>("audit");
  const [automation, setAutomation] = useState("");
  const [openTiles, setOpenTiles] = useState<Set<number>>(() => new Set());
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [claimed, setClaimed] = useState<{ name: string; business: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const startedAt = useRef(0);
  const claimRef = useRef<HTMLElement>(null);
  const soundRef = useRef(sound);

  useEffect(() => {
    soundRef.current = sound;
  }, [sound]);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const scrollToClaim = useCallback((delay: number) => {
    window.setTimeout(() => {
      claimRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    }, delay);
  }, []);

  const openGift = useCallback(
    (scrollDelay = 1800) => {
      if (open) {
        scrollToClaim(0);
        return;
      }
      setOpen(true);
      if (soundRef.current) {
        const jingle = new Audio("/christmas/jingle.mp3");
        jingle.volume = 0.6;
        jingle.play().catch(() => {});
        window.setTimeout(() => {
          if (!soundRef.current) return;
          new Audio("/christmas/hoho.mp3").play().catch(() => {});
        }, 500);
      }
      celebrate();
      scrollToClaim(scrollDelay);
    },
    [open, scrollToClaim],
  );

  const toggleTile = (i: number) =>
    setOpenTiles((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  const pickAutomation = (title: string) => {
    setGift("automation");
    setAutomation(title);
    openGift(open ? 0 : 1400);
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const payload = {
      name: String(form.get("name") ?? ""),
      business: String(form.get("business") ?? ""),
      phone: String(form.get("phone") ?? ""),
      email: String(form.get("email") ?? ""),
      message: String(form.get("message") ?? ""),
      website: String(form.get("website") ?? ""),
      gift,
      automation: gift === "automation" ? automation : "",
      startedAt: startedAt.current,
      source: readSource(),
    };

    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/christmas-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; fallback?: boolean };
      if (data.ok) {
        setClaimed({ name: payload.name.trim().split(" ")[0], business: payload.business.trim() });
        setStatus("done");
        return;
      }
      if (data.fallback) {
        const backup = await fetch("https://formsubmit.co/ajax/replyrgupta@gmail.com", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            Name: payload.name,
            Business: payload.business,
            Phone: payload.phone,
            Email: payload.email,
            Gift: GIFTS.find((g) => g.id === gift)?.title,
            Automation: payload.automation || "Not picked",
            Message: payload.message || "-",
            _subject: `Christmas gift claimed: ${payload.business}`,
            _captcha: "false",
            _template: "table",
          }),
        }).catch(() => null);
        if (backup?.ok) {
          setClaimed({ name: payload.name.trim().split(" ")[0], business: payload.business.trim() });
          setStatus("done");
          return;
        }
      }
      setError(data.error || "We couldn't save that. Please message us on WhatsApp instead.");
      setStatus("error");
    } catch {
      setError("No connection. Please try again, or message us on WhatsApp.");
      setStatus("error");
    }
  }

  const giftTitle = GIFTS.find((g) => g.id === gift)?.title ?? "";
  const shareText = `A Christmas gift for your business from Innovgeist: a free automation audit, or one automation built free. Only 10 spots. ${PAGE_URL}?ref=share`;

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title: "A Christmas gift for your business", text: shareText });
        return;
      } catch {
        return;
      }
    }
    await navigator.clipboard?.writeText(`${PAGE_URL}?ref=share`).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  }

  return (
    <main className="bg-void overflow-x-clip">
      <section className="relative min-h-[100svh] pt-[72px] flex flex-col overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 45% at 50% 62%, rgba(245,158,11,0.14), transparent 70%), radial-gradient(40% 30% at 50% 30%, rgba(45,212,191,0.08), transparent 70%)",
          }}
        />
        {open && (
          <div aria-hidden>
            <Image src="/christmas/merry.webp" alt="" width={360} height={278} unoptimized className={cn(styles.corner, styles.merry)} />
            <Image src="/christmas/bells.webp" alt="" width={260} height={226} unoptimized className={cn(styles.corner, styles.bells)} />
            <Image src="/christmas/tree.webp" alt="" width={260} height={260} unoptimized className={cn(styles.corner, styles.tree)} />
            <Image src="/christmas/snowman.webp" alt="" width={190} height={130} unoptimized className={cn(styles.corner, styles.snowman)} />
          </div>
        )}
        <button
          type="button"
          onClick={() => setSound((s) => !s)}
          aria-pressed={sound}
          className="absolute z-[3] top-[86px] left-1/2 -translate-x-1/2 font-mono text-[11px] tracking-[0.15em] uppercase text-stone-400 hover:text-chalk border border-stone-600/40 bg-void/60 rounded-full px-3 py-1.5 transition-colors"
        >
          Sound {sound ? "on" : "off"}
        </button>
        <Container className="relative z-[2] flex-1 flex flex-col items-center justify-center text-center pt-24 pb-28 sm:pt-28 sm:pb-32 lg:pt-14 lg:pb-12">
          <p className="font-mono text-[11px] sm:text-xs tracking-[0.25em] uppercase text-ember">
            Merry Christmas from Innovgeist
          </p>
          <h1 className="mt-4 font-display text-[clamp(2rem,6.5vw,3.75rem)] leading-[1.05] text-chalk max-w-[16ch] xl:max-w-[22ch]">
            We wrapped something for your business
          </h1>
          <p className="mt-3 sm:mt-4 text-stone-400 text-[15px] sm:text-base max-w-[42ch]">
            {open
              ? "Merry Christmas! Your gift is just below."
              : "No catch, no card details. Open the box to see what's inside."}
          </p>

          <div className="mt-6 sm:mt-10 lg:mt-6">
            <GiftBox open={open} onOpen={() => openGift()} />
          </div>

          {open ? (
            <button
              type="button"
              onClick={() => scrollToClaim(0)}
              className={cn(styles.reveal, "mt-8 inline-flex items-center gap-2 h-12 px-6 rounded-lg bg-accent text-void font-semibold hover:bg-accent-muted transition-colors")}
            >
              See your gift
              <span aria-hidden>↓</span>
            </button>
          ) : (
            <Image
              src="/christmas/clickhere.webp"
              alt="Click here to open the gift"
              width={300}
              height={211}
              priority
              className={cn(styles.clickHere, styles.hint)}
            />
          )}

        </Container>
      </section>

      {open && (
        <section ref={claimRef} id="claim" className="scroll-mt-[72px] py-14 sm:py-20">
          <Container className="max-w-5xl mx-auto">
            <div className={cn(styles.reveal, "rounded-2xl border border-stone-600/30 bg-surface overflow-hidden")}>
              <div className="grid lg:grid-cols-[1fr_1.05fr]">
                <div className="p-6 sm:p-10 border-b lg:border-b-0 lg:border-r border-stone-600/30">
                  <p className="font-mono text-[11px] tracking-[0.25em] uppercase text-accent">A gift from Innovgeist</p>
                  <h2 className="mt-3 font-display text-[clamp(1.75rem,4vw,2.5rem)] leading-[1.1] text-chalk">
                    Pick one gift for your business
                  </h2>
                  <p className="mt-3 text-stone-400 text-[15px]">
                    We build automations for businesses in India and abroad. This Christmas, the first one is on us.
                  </p>

                  <div role="radiogroup" aria-label="Choose your gift" className="mt-6 grid gap-3">
                    {GIFTS.map((g) => {
                      const active = gift === g.id;
                      return (
                        <button
                          key={g.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setGift(g.id)}
                          className={cn(
                            "text-left rounded-xl border p-4 sm:p-5 transition-colors",
                            active ? "border-accent bg-accent/10" : "border-stone-600/40 hover:border-stone-400",
                          )}
                        >
                          <span className="flex items-start gap-3">
                            <span
                              aria-hidden
                              className={cn(
                                "mt-1 size-4 shrink-0 rounded-full border-2",
                                active ? "border-accent bg-accent shadow-[inset_0_0_0_3px_var(--color-surface)]" : "border-stone-600",
                              )}
                            />
                            <span>
                              <span className="block font-semibold text-chalk">{g.title}</span>
                              <span className="mt-1.5 block text-sm text-stone-400 leading-relaxed">{g.text}</span>
                              <span className="mt-2 block font-mono text-[11px] tracking-wide uppercase text-ember">{g.meta}</span>
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <details className="mt-6 group">
                    <summary className="cursor-pointer list-none font-mono text-[11px] tracking-[0.2em] uppercase text-stone-400 hover:text-chalk">
                      <span className="group-open:hidden">+ </span>
                      <span className="hidden group-open:inline">− </span>
                      The small print
                    </summary>
                    <ul className="mt-3 grid gap-2 text-sm text-stone-400 leading-relaxed">
                      {TERMS.map((t) => (
                        <li key={t} className="flex gap-2">
                          <span aria-hidden className="text-accent">•</span>
                          {t}
                        </li>
                      ))}
                    </ul>
                  </details>
                </div>

                <div className="p-6 sm:p-10">
                  {status === "done" && claimed ? (
                    <div className="h-full flex flex-col justify-center" aria-live="polite">
                      <p className="font-mono text-[11px] tracking-[0.25em] uppercase text-accent">Gift claimed</p>
                      <h3 className="mt-3 font-display text-3xl text-chalk leading-tight">
                        Thank you{claimed.name ? `, ${claimed.name}` : ""}. Your gift is reserved.
                      </h3>
                      <p className="mt-3 text-stone-400">
                        We&apos;ll message you within one working day to set up your {giftTitle.toLowerCase()}. Want to start now? Say hi on WhatsApp.
                      </p>
                      <div className="mt-6 flex flex-col sm:flex-row gap-3">
                        <a
                          href={waLink(`Hi Innovgeist, I just claimed the Christmas gift (${giftTitle}${automation && gift === "automation" ? `: ${automation}` : ""}) for ${claimed.business}.`)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center h-12 px-6 rounded-lg bg-accent text-void font-semibold hover:bg-accent-muted transition-colors"
                        >
                          Continue on WhatsApp
                        </a>
                        <button
                          type="button"
                          onClick={share}
                          className="inline-flex items-center justify-center h-12 px-6 rounded-lg border border-stone-600 text-chalk hover:border-chalk transition-colors"
                        >
                          {copied ? "Link copied" : "Send this gift to a friend"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} noValidate={false} className="grid gap-4">
                      <h3 className="font-semibold text-chalk text-lg">Claim your gift</h3>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <label className="grid gap-1.5 text-sm text-stone-400">
                          Your name
                          <input name="name" required minLength={2} maxLength={80} autoComplete="name" className={inputCls} />
                        </label>
                        <label className="grid gap-1.5 text-sm text-stone-400">
                          Business name
                          <input name="business" required minLength={2} maxLength={120} autoComplete="organization" className={inputCls} />
                        </label>
                        <label className="grid gap-1.5 text-sm text-stone-400">
                          WhatsApp number
                          <input name="phone" type="tel" required minLength={8} maxLength={20} autoComplete="tel" inputMode="tel" placeholder="+91" className={inputCls} />
                        </label>
                        <label className="grid gap-1.5 text-sm text-stone-400">
                          Email
                          <input name="email" type="email" required maxLength={120} autoComplete="email" className={inputCls} />
                        </label>
                      </div>

                      {gift === "automation" && (
                        <label className="grid gap-1.5 text-sm text-stone-400">
                          Which automation?
                          <select value={automation} onChange={(e) => setAutomation(e.target.value)} className={cn(inputCls, "appearance-none")}>
                            <option value="">Not sure yet, suggest one</option>
                            {AUTOMATIONS.map((a) => (
                              <option key={a.title} value={a.title}>
                                {a.title}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}

                      <label className="grid gap-1.5 text-sm text-stone-400">
                        What eats most of your week? <span className="text-stone-600">(optional)</span>
                        <textarea
                          name="message"
                          rows={3}
                          maxLength={1500}
                          placeholder="For example: we reply to every enquiry by hand and some get missed."
                          className={cn(inputCls, "resize-y")}
                        />
                      </label>

                      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />

                      {status === "error" && (
                        <p role="alert" className="text-sm text-red-400">
                          {error}{" "}
                          <a href={waLink("Hi Innovgeist, I'd like to claim the Christmas gift.")} target="_blank" rel="noopener noreferrer" className="underline">
                            WhatsApp us
                          </a>
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={status === "sending"}
                        className="mt-1 inline-flex items-center justify-center h-12 px-6 rounded-lg bg-accent text-void font-semibold hover:bg-accent-muted disabled:opacity-60 transition-colors"
                      >
                        {status === "sending" ? "Claiming…" : "Claim my gift"}
                      </button>
                      <p className="text-xs text-stone-600">
                        We only use these details to set up your gift. No spam, no sharing.
                      </p>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </Container>
        </section>
      )}

      {open && (
        <section className="py-14 sm:py-20">
          <Container className="max-w-6xl mx-auto">
            <div className="text-center">
              <p className="font-mono text-[11px] tracking-[0.25em] uppercase text-ember">More gifts under the tree</p>
              <h2 className="mt-3 font-display text-[clamp(1.75rem,4vw,2.5rem)] leading-[1.1] text-chalk">
                Pick the automation you want
              </h2>
              <p className="mt-3 text-stone-400 max-w-[46ch] mx-auto">
                Tap a box to see what&apos;s inside. Any one of these can be your free automation.
              </p>
            </div>

            <ul className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              {AUTOMATIONS.map((a, i) => {
                const tileOpen = openTiles.has(i);
                return (
                  <li key={a.title} className={styles.tile} data-open={tileOpen}>
                    <div className={styles.tileInner}>
                      <button
                        type="button"
                        onClick={() => toggleTile(i)}
                        aria-expanded={tileOpen}
                        aria-label={`Open gift: ${a.tag}`}
                        tabIndex={tileOpen ? -1 : 0}
                        className={cn(
                          styles.face,
                          "flex flex-col items-center justify-center gap-3 rounded-xl border border-stone-600/30 bg-surface hover:border-ember/50 p-4 min-h-[210px] sm:min-h-[230px] transition-colors",
                        )}
                      >
                        <MiniGift />
                        <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-stone-400">{a.tag}</span>
                      </button>
                      <div
                        aria-hidden={!tileOpen}
                        className={cn(styles.face, styles.back, "flex flex-col rounded-xl border border-accent/40 bg-surface p-4 sm:p-5 text-left")}
                      >
                        <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-accent">{a.tag}</p>
                        <h3 className="mt-1.5 font-semibold text-chalk leading-snug">{a.title}</h3>
                        <p className="mt-2 text-[13px] sm:text-sm text-stone-400 leading-relaxed">{a.text}</p>
                        <p className="mt-2 text-[11px] text-stone-600">{a.tools.join(" · ")}</p>
                        <div className="mt-auto pt-3 flex flex-col gap-1.5">
                          <button
                            type="button"
                            tabIndex={tileOpen ? 0 : -1}
                            onClick={() => pickAutomation(a.title)}
                            className="h-10 rounded-lg bg-accent text-void text-sm font-semibold hover:bg-accent-muted transition-colors"
                          >
                            Make this my gift
                          </button>
                          <button
                            type="button"
                            tabIndex={tileOpen ? 0 : -1}
                            onClick={() => toggleTile(i)}
                            className="h-8 text-xs text-stone-400 hover:text-chalk"
                          >
                            Close
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Container>
        </section>
      )}

      <section className="pb-20 sm:pb-28">
        <Container className="max-w-3xl mx-auto">
          <div className="rounded-2xl border border-stone-600/30 p-6 sm:p-10 text-center">
            <h2 className="font-display text-[clamp(1.5rem,3.5vw,2rem)] leading-tight text-chalk">
              Know a business owner who&apos;d like this?
            </h2>
            <p className="mt-3 text-stone-400">Send them the gift. Only 10 businesses get one.</p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center h-12 px-6 rounded-lg bg-accent text-void font-semibold hover:bg-accent-muted transition-colors"
              >
                Share on WhatsApp
              </a>
              <button
                type="button"
                onClick={share}
                className="inline-flex items-center justify-center h-12 px-6 rounded-lg border border-stone-600 text-chalk hover:border-chalk transition-colors"
              >
                {copied ? "Link copied" : "Copy link"}
              </button>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
