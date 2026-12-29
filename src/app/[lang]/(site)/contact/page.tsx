import { Breadcrumbs, Container } from "@/components/blocks";
import { StepIcon } from "@/components/icons";
import { LeadForm } from "@/components/lead/LeadForm";
import { JsonLd, breadcrumbLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/metadata";
import { site } from "@/seo/site";

export const metadata = pageMetadata({
  path: "/contact",
  seoTitle: "Contact Innovgeist",
  description: "Message Innovgeist on WhatsApp, email hello@innovgeist.com or send the form. We reply within one working day, from Lucknow, India, to clients in the UAE, India, UK, Canada and US.",
});

const NEXT = [
  "We reply within one working day, on WhatsApp or email.",
  "A short call about how enquiries reach you today and where they slip.",
  "You get the three fixes worth doing first, whether or not you hire us.",
];

export default function ContactPage() {
  const wa = `https://wa.me/${site.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent("Hi Innovgeist, I'd like to talk about automation for my business.")}`;
  const phone = site.whatsapp.replace(/^\+91(\d{5})(\d{5})$/, "+91 $1 $2");
  const ways = [
    { icon: "message", label: "WhatsApp", value: phone, href: wa, note: "The quickest way to reach us." },
    { icon: "mail", label: "Email", value: site.email, href: `mailto:${site.email}`, note: "For details, documents or a longer brief." },
    { icon: "pin", label: "Office", value: `${site.address.locality}, ${site.address.region}, India`, note: "Working with clients in the UAE, India, UK, Canada and the US." },
  ];
  return (
    <main id="main">
      <Container className="pt-10 md:pt-14">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/contact", label: "Contact" },
          ]}
        />
        <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:gap-16">
          <div>
            <h1 className="text-h1 font-[640] [font-stretch:85%] text-balance">Talk to us</h1>
            <p className="mt-5 max-w-[52ch] border-s-[3px] border-accent ps-4 text-lead text-n-800 text-pretty">
              Tell us how enquiries reach your business today. We&apos;ll show you where they slip and what to automate first.
            </p>

            <ul className="mt-9 grid gap-3">
              {ways.map((w) => {
                const body = (
                  <>
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-a-100 text-accent-text">
                      <StepIcon name={w.icon} size={20} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-label uppercase text-text-3 mono">{w.label}</span>
                      <span className="mt-1 block text-[18px] font-[600] text-text">{w.value}</span>
                      <span className="mt-0.5 block text-small text-text-2">{w.note}</span>
                    </span>
                  </>
                );
                return (
                  <li key={w.label}>
                    {w.href ? (
                      <a href={w.href} className="flex items-start gap-4 rounded-l bg-surface p-5 shadow-edge transition-shadow hover:shadow-edge-hover">
                        {body}
                      </a>
                    ) : (
                      <div className="flex items-start gap-4 rounded-l bg-surface p-5 shadow-edge">{body}</div>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className="mt-10">
              <h2 className="text-label uppercase text-text-3 mono">What happens next</h2>
              <ol className="mt-4 grid gap-0">
                {NEXT.map((n, i) => (
                  <li key={n} className="grid grid-cols-[40px_1fr] gap-3 border-t border-line py-4 last:border-b">
                    <span className="text-[12px] text-accent-text mono">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-body text-text-2">{n}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="rounded-xl bg-surface p-7 shadow-edge md:p-9">
            <h2 className="text-h3 font-[620] [font-stretch:90%]">Send a message</h2>
            <p className="mt-1.5 mb-6 text-small text-text-2">Takes a minute. We reply on WhatsApp.</p>
            <LeadForm whatsapp={site.whatsapp} form="contact" submitLabel="Send message" />
          </div>
        </div>
      </Container>
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Contact", path: "/contact" },
          ]),
        ]}
      />
    </main>
  );
}
