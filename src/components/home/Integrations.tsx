import type { CSSProperties } from "react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import s from "./Integrations.module.css";

const SOURCES = [
  { name: "Website forms", logo: "", note: "Any form" },
  { name: "Enquiry emails", logo: "Enquiry emails", note: "Gmail, Outlook" },
  { name: "Meta lead ads", logo: "Meta lead ads", note: "Facebook, Instagram" },
  { name: "Google Ads", logo: "Google Ads", note: "Lead forms" },
  { name: "Property Finder", logo: "Property Finder", note: "Lead email or API" },
  { name: "Bayut", logo: "Bayut", note: "Lead email or API" },
];

const OUTPUTS = [
  { name: "WhatsApp Business API", logo: "WhatsApp", text: "Reply in seconds, follow-up and reminders" },
  { name: "Google Sheets", logo: "Google Sheets", text: "Every enquiry in one row, with its status" },
  { name: "Team alert", logo: "WhatsApp", text: "Your team gets the lead with a one-tap reply" },
];

const MORE = ["Dubizzle", "99acres", "MagicBricks", "Zoopla"];
const ENGINES = ["n8n", "Zapier", "Make"];

const H = 338;
const HUB = H / 2;
const srcY = SOURCES.map((_, i) => 24 + i * 58);
const outY = [48, HUB, H - 48];
const k = (n: number) => ({ "--k": n }) as CSSProperties;

function Wires({ ys, dir }: { ys: number[]; dir: "in" | "out" }) {
  const d = (y: number) => (dir === "in" ? `M0 ${y} C55 ${y} 45 ${HUB} 100 ${HUB}` : `M0 ${HUB} C55 ${HUB} 45 ${y} 100 ${y}`);
  return (
    <svg viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" className="hidden h-full w-full lg:block" aria-hidden="true">
      {ys.map((y) => (
        <path key={`w${y}`} d={d(y)} className={s.wire} />
      ))}
      {ys.map((y, i) => (
        <path key={`p${y}`} d={d(y)} className={`${s.pulse} ${dir === "out" ? s.out : ""}`} style={k(i)} />
      ))}
    </svg>
  );
}

function Drop() {
  return <div className={`${s.drop} mx-auto h-10 w-2 lg:hidden`} aria-hidden="true" />;
}

export function Integrations() {
  return (
    <div>
      <div className="grid gap-0 lg:h-[338px] lg:grid-cols-[minmax(0,1fr)_minmax(48px,110px)_minmax(0,1.05fr)_minmax(48px,110px)_minmax(0,1fr)]">
        <div className="flex flex-col">
          <h3 className="mb-3 text-label uppercase text-text-3 mono lg:hidden">Where enquiries come from</h3>
          <ul className="grid grid-cols-2 gap-2 lg:flex lg:h-full lg:flex-col lg:justify-between lg:gap-0">
            {SOURCES.map((it) => (
              <li key={it.name} className={`${s.tile} flex h-12 items-center gap-2.5 rounded-m bg-surface px-3 shadow-edge`}>
                {it.logo ? (
                  <BrandLogo name={it.logo} size={22} />
                ) : (
                  <span className="grid size-[22px] flex-none place-items-center rounded-[6px] bg-n-100 text-n-700" aria-hidden="true">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                      <rect x="4" y="4" width="16" height="16" rx="2.5" />
                      <path d="M8 9h8M8 13h8M8 17h4" />
                    </svg>
                  </span>
                )}
                <span className="min-w-0 leading-tight">
                  <span className="block truncate text-[14px] font-[540]">{it.name}</span>
                  <span className="block truncate text-[11.5px] text-n-600 max-sm:hidden">{it.note}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <Wires ys={srcY} dir="in" />
        <Drop />

        <div className="flex items-center">
          <div className={`${s.hub} w-full rounded-[22px] p-6 lg:max-xl:p-5`}>
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-[11px] tracking-[0.06em] text-accent-text uppercase mono">
                <span className={`${s.beat} size-2 rounded-full bg-accent`} />
                Your follow-up engine
              </span>
              <span className="text-[11px] text-n-500 mono">24/7</span>
            </div>
            <ul className="mt-4 grid gap-2 text-[15px] text-n-800">
              {["Replies to every enquiry in seconds", "Follows up if nobody answered", "Reminds before every visit"].map((t) => (
                <li key={t} className="flex items-center gap-2.5">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="flex-none text-accent" aria-hidden="true">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
              <span className="mr-1 text-[12px] text-n-600 lg:max-xl:w-full">Built on</span>
              {ENGINES.map((e) => (
                <span key={e} className="flex items-center gap-1.5 rounded-full bg-surface py-1 pr-2.5 pl-1.5 text-[12.5px] font-[540] shadow-edge">
                  <BrandLogo name={e} size={16} />
                  {e}
                </span>
              ))}
            </div>
            <p className="mt-3 flex items-center gap-2 text-[12.5px] text-n-700">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-none text-n-600" aria-hidden="true">
                <rect x="5" y="11" width="14" height="9" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
              Set up in your own accounts. You keep every login.
            </p>
          </div>
        </div>

        <Wires ys={outY} dir="out" />
        <Drop />

        <div className="flex flex-col">
          <h3 className="mb-3 text-label uppercase text-text-3 mono lg:hidden">Where they land</h3>
          <ul className="grid gap-2 lg:h-full lg:content-between lg:gap-0">
            {OUTPUTS.map((o) => (
              <li key={o.name} className={`${s.tile} flex items-center gap-3 rounded-m bg-surface px-4 shadow-edge lg:h-[96px]`}>
                <BrandLogo name={o.logo} size={28} />
                <span className="py-3 leading-snug">
                  <span className="block text-[14.5px] font-[580]">{o.name}</span>
                  <span className="mt-0.5 block text-[13px] text-n-600 text-pretty">{o.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-5">
        <span className="text-[13px] text-n-600">Also connects</span>
        {MORE.map((m) => (
          <span key={m} className="flex items-center gap-2 text-[13.5px] font-[520] text-n-800">
            <BrandLogo name={m} size={18} />
            {m}
          </span>
        ))}
      </div>
    </div>
  );
}
