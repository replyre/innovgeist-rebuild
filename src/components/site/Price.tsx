import { getData } from "@/content/data";

type Market = "ae" | "in" | "uk" | "ca" | "us";
const LOCALE: Record<Market, string> = { ae: "en-AE", in: "en-IN", uk: "en-GB", ca: "en-CA", us: "en-US" };

export function Price({ amounts, suffix, empty = "Price on request" }: { amounts: Partial<Record<Market, number | null>>; suffix?: string; empty?: string }) {
  const { currencies } = getData("pricing");
  const markets = Object.keys(currencies) as Market[];
  if (!markets.some((m) => typeof amounts[m] === "number")) return <span>{empty}</span>;
  return (
    <>
      {markets.map((m) => {
        const v = amounts[m];
        const text =
          typeof v === "number"
            ? `${currencies[m].symbol}${currencies[m].symbol.length > 1 ? " " : ""}${new Intl.NumberFormat(LOCALE[m], { maximumFractionDigits: 0 }).format(v)}${suffix ?? ""}`
            : empty;
        return (
          <span key={m} data-c={m}>
            {text}
          </span>
        );
      })}
    </>
  );
}
