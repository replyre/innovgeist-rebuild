import Link from "next/link";
import { arrowIcon, linkArrow } from "@/components/blocks";
import { ArrowRight } from "@/components/icons";
import { getData } from "@/content/data";
import { codedLive } from "@/site/nav";
import { CurrencySwitch } from "./CurrencySwitch";
import { Price } from "./Price";

export function hasPrices() {
  return getData("pricing").plans.some((p) => !p.free && Object.values(p.setup).some((v) => typeof v === "number"));
}

export function PricingTeaser() {
  if (!hasPrices()) return null;
  const plans = getData("pricing").plans;
  return (
    <div>
      <div className="mb-4 flex justify-end">
        <CurrencySwitch />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((p) => (
          <div key={p.id} className="rounded-l bg-surface p-6 shadow-edge">
            <p className="text-label uppercase text-text-3 mono">{p.name}</p>
            <p className="mt-2 text-h3 font-[620]">{p.free ? "Free" : <Price amounts={p.setup} />}</p>
            {p.monthly ? (
              <p className="mt-1 text-small text-text-2">
                then <Price amounts={p.monthly} suffix="/month" />
              </p>
            ) : null}
            <p className="mt-3 text-small text-text-2">{p.summary}</p>
          </div>
        ))}
      </div>
      {codedLive("/pricing") ? (
        <Link href="/pricing" className={`${linkArrow} mt-5`}>
          Full pricing <ArrowRight className={arrowIcon} />
        </Link>
      ) : null}
    </div>
  );
}
