import { ArrowRight } from "@/components/icons";
import { fmtValue } from "@/site/labels";

type R = { metric: string; before: number | string; after: number | string; unit: string; measuredHow: string };

const V = ({ v, unit, strong }: { v: number | string; unit: string; strong?: boolean }) => (
  <span className={strong ? "text-text" : "text-text-3"}>
    <span className="mono">{fmtValue(v)}</span>
    {unit ? <span className="ms-0.5 text-[0.7em]">{unit}</span> : null}
  </span>
);

export function ResultsCard({ results, label }: { results: R[]; label: string }) {
  if (!results.length) return null;
  return (
    <figure className="rounded-xl bg-surface p-5 shadow-lift md:p-6" aria-label={label}>
      <figcaption className="text-label uppercase text-text-3 mono">{label}</figcaption>
      <dl className="mt-4 grid gap-4">
        {results.slice(0, 4).map((r) => (
          <div key={r.metric} className="border-t border-line pt-4 first:border-0 first:pt-0">
            <dt className="text-small text-text-2">{r.metric}</dt>
            <dd className="mt-1 flex items-center gap-3 text-[28px] leading-none font-[500] tracking-[-0.02em]">
              <V v={r.before} unit={r.unit} />
              <ArrowRight className="text-accent" />
              <V v={r.after} unit={r.unit} strong />
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}

export function ResultsTable({ results }: { results: R[] }) {
  if (!results.length) return null;
  return (
    <div className="overflow-x-auto rounded-l bg-surface shadow-edge">
      <table className="w-full min-w-[640px] text-start text-body">
        <thead>
          <tr className="text-label uppercase text-text-3 mono">
            <th scope="col" className="p-4 text-start font-normal">Measure</th>
            <th scope="col" className="p-4 text-start font-normal">Before</th>
            <th scope="col" className="p-4 text-start font-normal">After</th>
            <th scope="col" className="p-4 text-start font-normal">How we measured it</th>
          </tr>
        </thead>
        <tbody>
          {results.map((r) => (
            <tr key={r.metric} className="border-t border-line align-top">
              <th scope="row" className="p-4 text-start font-[560]">{r.metric}</th>
              <td className="p-4"><V v={r.before} unit={r.unit} /></td>
              <td className="p-4"><V v={r.after} unit={r.unit} strong /></td>
              <td className="p-4 text-small text-text-2">{r.measuredHow}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
