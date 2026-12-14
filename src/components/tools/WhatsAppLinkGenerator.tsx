"use client";

import { useEffect, useId, useState } from "react";
import { track } from "@/lib/analytics";

const CODES = ["+971", "+91", "+44", "+1", "+966", "+974", "+968", "+973", "+965"];
const field =
  "h-11 w-full rounded-m bg-surface px-3 text-[16px] shadow-[inset_0_0_0_1px_var(--color-line-strong)] focus:outline-none focus:shadow-[inset_0_0_0_1px_var(--color-accent),0_0_0_3px_var(--color-a-100)]";

export function WhatsAppLinkGenerator() {
  const id = useId();
  const [code, setCode] = useState("+971");
  const [num, setNum] = useState("");
  const [msg, setMsg] = useState("Hi, I'd like to know more about your services.");
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState(false);

  const digits = num.replace(/\D/g, "").replace(/^0+/, "");
  const valid = digits.length >= 6 && digits.length <= 13;
  const link = valid ? `https://wa.me/${code.slice(1)}${digits}${msg.trim() ? `?text=${encodeURIComponent(msg.trim())}` : ""}` : "";

  useEffect(() => {
    if (!link) return;
    let cancelled = false;
    import("qrcode").then((q) =>
      q.toDataURL(link, { width: 320, margin: 1, color: { dark: "#1B1812", light: "#FFFFFF" } }).then((d) => !cancelled && setQr(d)),
    );
    return () => {
      cancelled = true;
    };
  }, [link]);

  const copy = async () => {
    await navigator.clipboard.writeText(link);
    track("tool_use", { tool: "whatsapp-link-generator", action: "copy" });
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="grid gap-6 rounded-xl bg-surface p-6 shadow-edge md:grid-cols-[minmax(0,1fr)_240px] md:p-8">
      <div className="grid gap-4">
        <div>
          <label htmlFor={`${id}-n`} className="mb-1.5 block text-small font-[560]">
            WhatsApp number
          </label>
          <div className="grid grid-cols-[96px_1fr] gap-2">
            <select aria-label="Country code" value={code} onChange={(e) => setCode(e.target.value)} className={field}>
              {CODES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <input id={`${id}-n`} inputMode="tel" autoComplete="tel-national" value={num} onChange={(e) => setNum(e.target.value)} placeholder="50 123 4567" className={field} />
          </div>
        </div>
        <div>
          <label htmlFor={`${id}-m`} className="mb-1.5 block text-small font-[560]">
            Pre-filled message <span className="font-normal text-text-3">(optional)</span>
          </label>
          <textarea id={`${id}-m`} rows={3} value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={500} className={`${field} h-auto py-2.5`} />
        </div>
        <div>
          <p className="mb-1.5 text-small font-[560]">Your link</p>
          <output aria-live="polite" className="block min-h-11 break-all rounded-m bg-surface-2 px-3 py-2.5 text-small mono">
            {link || <span className="text-text-3">Enter a number to create the link</span>}
          </output>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!link}
              onClick={copy}
              className="inline-flex h-10 items-center rounded-m bg-accent px-4 text-small font-[560] text-white hover:bg-accent-hover disabled:opacity-50"
            >
              {copied ? "Copied" : "Copy link"}
            </button>
            <a
              href={link || undefined}
              aria-disabled={!link}
              data-analytics="tool"
              onClick={() => track("tool_use", { tool: "whatsapp-link-generator", action: "test" })}
              target="_blank"
              rel="noopener"
              className="inline-flex h-10 items-center rounded-m bg-surface px-4 text-small font-[560] shadow-edge aria-disabled:pointer-events-none aria-disabled:opacity-50"
            >
              Test it
            </a>
          </div>
        </div>
      </div>
      <div className="grid content-start justify-items-center gap-3">
        <div className="grid aspect-square w-full max-w-[240px] place-items-center rounded-l bg-white shadow-[inset_0_0_0_1px_var(--color-line)]">
          {link && qr ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qr} alt="QR code for your WhatsApp link" className="h-full w-full rounded-l p-2" />
          ) : (
            <span className="px-6 text-center text-caption text-text-3">Your QR code appears here</span>
          )}
        </div>
        {link && qr ? (
          <a href={qr} download="whatsapp-qr.png" onClick={() => track("tool_use", { tool: "whatsapp-link-generator", action: "download_qr" })} className="text-small font-[560] text-accent-text hover:underline">
            Download QR (PNG)
          </a>
        ) : null}
      </div>
    </div>
  );
}
