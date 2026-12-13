import { PageOpening, Section } from "@/components/blocks";
import { LeadForm } from "@/components/lead/LeadForm";
import { JsonLd, breadcrumbLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/metadata";
import { site } from "@/seo/site";

export const metadata = pageMetadata({
  path: "/contact",
  seoTitle: "Contact Innovgeist",
  description: "Message Innovgeist on WhatsApp, email hello@innovgeist.com or send the form. We reply within one working day, from Lucknow, India, to clients in the UAE, India, UK, Canada and US.",
});

export default function ContactPage() {
  const wa = `https://wa.me/${site.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent("Hi Innovgeist, I'd like to talk about automation for my business.")}`;
  return (
    <main id="main">
      <PageOpening
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/contact", label: "Contact" },
        ]}
        title="Talk to us"
        answer="The fastest way to reach Innovgeist is WhatsApp. You can also email hello@innovgeist.com or send the form below. We reply within one working day, from Lucknow, India, to businesses in the UAE, India, the UK, Canada and the US."
        audit={null}
      />
      <Section>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_520px]">
          <dl className="grid content-start gap-6">
            <div>
              <dt className="text-label uppercase text-text-3 mono">WhatsApp</dt>
              <dd className="mt-1.5">
                <a href={wa} className="text-h4 font-[600] text-accent-text hover:underline">
                  {site.whatsapp.replace(/^\+91(\d{5})(\d{5})$/, "+91 $1 $2")}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-label uppercase text-text-3 mono">Email</dt>
              <dd className="mt-1.5">
                <a href={`mailto:${site.email}`} className="text-h4 font-[600] text-accent-text hover:underline">
                  {site.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-label uppercase text-text-3 mono">Office</dt>
              <dd className="mt-1.5 text-body text-text-2">{site.address.locality}, {site.address.region}, India</dd>
            </div>
          </dl>
          <div className="rounded-xl bg-surface p-7 shadow-edge md:p-9">
            <h2 className="mb-6 text-h4 font-[620]">Send a message</h2>
            <LeadForm whatsapp={site.whatsapp} form="contact" submitLabel="Send message" />
          </div>
        </div>
      </Section>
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
