"use client";

import { useState } from "react";

export function TemplateList({ items }: { items: { title: string; text: string; useWhen: string }[] }) {
  const [copied, setCopied] = useState<number | null>(null);
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {items.map((t, i) => (
        <li key={t.title} className="flex flex-col rounded-l bg-surface p-5 shadow-edge">
          <p className="text-label uppercase text-text-3 mono">{t.useWhen}</p>
          <h3 className="mt-2 text-[17px] font-[600]">{t.title}</h3>
          <p className="mt-3 flex-1 whitespace-pre-line rounded-m bg-surface-2 p-3 text-small text-n-800">{t.text}</p>
          <button
            type="button"
            onClick={async () => {
              await navigator.clipboard.writeText(t.text);
              setCopied(i);
              setTimeout(() => setCopied(null), 1800);
            }}
            className="mt-3 inline-flex h-9 items-center self-start rounded-m bg-surface px-3.5 text-small font-[560] shadow-edge hover:shadow-edge-hover"
          >
            {copied === i ? "Copied" : "Copy message"}
          </button>
        </li>
      ))}
    </ul>
  );
}
