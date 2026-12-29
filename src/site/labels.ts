export const MARKET_LABEL: Record<string, string> = { ae: "UAE", in: "India", uk: "UK", ca: "Canada", us: "USA" };

export const fmtValue = (v: number | string) => (typeof v === "number" ? new Intl.NumberFormat("en").format(v) : v);
