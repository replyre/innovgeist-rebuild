import { Faq, PageOpening, Section } from "@/components/blocks";
import { LeadForm } from "@/components/lead/LeadForm";
import { pageMetadata } from "@/seo/metadata";
import { site } from "@/seo/site";
import { JsonLd, breadcrumbLd } from "@/seo/jsonld";

export const metadata = pageMetadata({
  path: "/audit",
  seoTitle: "Free lead-leak audit for your business",
  description: "We send test enquiries to your business and measure if, and how fast, you reply on WhatsApp, forms and calls. You get the report and the three fixes worth doing first.",
});

const COVERS = [
  { title: "How fast you reply", text: "We send real test enquiries on WhatsApp, your website form and lead portals, at different times of day, and time the first reply." },
  { title: "Whether anyone follows up", text: "We check what happens after the first reply: a second message, a booking offer, or nothing." },
  { title: "Where enquiries get lost", text: "Missed calls, unanswered forms, leads that never reach your CRM or sheet." },
  { title: "The three fixes worth doing first", text: "Ranked by how many enquiries each one saves. Yours to keep, whether or not you work with us." },
];

const FAQS = [
  { q: "Is the audit really free?", a: "Yes. There is no charge and no obligation. You keep the report whether or not you work with us." },
  { q: "How long does it take?", a: "About three days from your request: we send test enquiries over a few days, then share the report with you on WhatsApp." },
  { q: "Do you need access to my accounts?", a: "No. We test from the outside, the way a customer would. Access is only needed if you later ask us to build the fixes." },
];

export default function AuditPage() {
  return (
    <main id="main">
      <PageOpening
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/audit", label: "Free audit" },
        ]}
        kicker="Free · about 3 days"
        title="Free lead-leak audit"
        answer="We send test enquiries to your business and measure if, and how fast, you reply on WhatsApp, forms and calls. You get a short report on WhatsApp with the three fixes worth doing first, and you keep it whether or not you work with us."
        audit={null}
      />
      <Section>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_520px]">
          <div>
            <h2 className="text-h3 font-[620] [font-stretch:90%]">What the audit covers</h2>
            <ol className="mt-5">
              {COVERS.map((c, i) => (
                <li key={c.title} className="grid grid-cols-[40px_1fr] gap-3 border-t border-line py-5 last:border-b">
                  <span className="text-[12px] text-accent-text mono">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="text-[17px] font-[600]">{c.title}</h3>
                    <p className="mt-1 text-[15.5px] text-text-2">{c.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div id="form" className="rounded-xl bg-surface p-7 shadow-edge md:p-9">
            <h2 className="mb-6 text-h4 font-[620]">Request your free audit</h2>
            <LeadForm whatsapp={site.whatsapp} />
          </div>
        </div>
      </Section>
      <Section title="Questions">
        <Faq items={FAQS} />
      </Section>
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Free audit", path: "/audit" },
          ]),
        ]}
      />
    </main>
  );
}
