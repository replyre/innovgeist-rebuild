import { cn } from "@/lib/cn";

type P = { className?: string; size?: number };
const base = (size: number) => ({ width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true });

export function ArrowRight({ className, size = 16 }: P) {
  return (
    <svg {...base(size)} className={cn("inline-block shrink-0 rtl:-scale-x-100", className)}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function ArrowLeft({ className, size = 16 }: P) {
  return (
    <svg {...base(size)} className={cn("inline-block shrink-0 rtl:-scale-x-100", className)}>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </svg>
  );
}

export function ArrowUpRight({ className, size = 16 }: P) {
  return (
    <svg {...base(size)} className={cn("inline-block shrink-0 rtl:-scale-x-100", className)}>
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

export const PATHS: Record<string, string> = {
  message: "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z",
  pin: "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21ZM12 12.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  mail: "M3.5 5.5h17a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1ZM3 6.5l9 6.5 9-6.5",
  calendar: "M4 6h16v14H4zM4 10h16M9 3v4M15 3v4",
  bell: "M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16ZM10 20.5a2 2 0 0 0 4 0",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2",
  table: "M4 5h16v14H4zM4 10h16M4 15h16M10 5v14",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z",
  file: "M14 3H6v18h12V7l-4-4ZM14 3v4h4M9 13h6M9 17h6",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  card: "M3 6h18v12H3zM3 10h18M7 15h4",
  star: "m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9L12 3Z",
  bolt: "M13 2 4 14h7l-1 8 9-12h-7l1-8Z",
  check: "M5 12.5 10 17 19 7",
  flow: "M3.5 4.5h6v6h-6zM14.5 13.5h6v6h-6zM6.5 10.5v3a3 3 0 0 0 3 3h5",
  sparkle: "M10 3.5c.7 4.4 2.4 6.1 6.8 6.8-4.4.7-6.1 2.4-6.8 6.8-.7-4.4-2.4-6.1-6.8-6.8 4.4-.7 6.1-2.4 6.8-6.8ZM18.5 14.5c.3 1.9 1 2.6 2.9 2.9-1.9.3-2.6 1-2.9 2.9-.3-1.9-1-2.6-2.9-2.9 1.9-.3 2.6-1 2.9-2.9Z",
};

export function StepIcon({ name, className, size = 16 }: P & { name: string }) {
  return (
    <svg {...base(size)} className={cn("shrink-0", className)}>
      <path d={PATHS[name] ?? PATHS.bolt} />
    </svg>
  );
}

const RULES: [RegExp, string][] = [
  [/\b(review|rating|feedback)/i, "star"],
  [/\b(pay|invoice|fee|due|refund)/i, "card"],
  [/\b(call|missed)/i, "phone"],
  [/\b(remind|day-?\d|follow|wait|later|tomorrow|after)/i, "clock"],
  [/\b(book|viewing|appointment|slot|calendar|schedul)/i, "calendar"],
  [/\b(alert|notif|assign|agent|team|owner|staff)/i, "bell"],
  [/\b(crm|sheet|record|row|log|zoho|hubspot|database)/i, "table"],
  [/\b(report|dashboard|measure)/i, "chart"],
  [/\b(document|pdf|brochure|floor plan|quote|form)/i, "file"],
  [/\b(qualif|lead|enquir|inquir|customer|patient|student|buyer)/i, "user"],
  [/\b(whatsapp|reply|message|sms|chat|text)/i, "message"],
];

export const iconFor = (text: string) => RULES.find(([r]) => r.test(text))?.[1] ?? "bolt";
