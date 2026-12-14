import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { ENABLED_LOCALES, LOCALE_META, isLocale } from "@/i18n/config";
import { martianMono, monaSans } from "@/lib/fonts";
import { rootMetadata } from "@/seo/metadata";
import { JsonLd, organizationLd, websiteLd } from "@/seo/jsonld";
import "../globals.css";
import { Analytics } from "@/components/analytics/Analytics";
import { ConsentBanner } from "@/components/analytics/ConsentBanner";
import { gaId, privacyHref } from "@/site/analytics";

export const metadata: Metadata = {
  ...rootMetadata,
  alternates: { types: { "application/rss+xml": "/rss.xml" } },
};

export const viewport: Viewport = { themeColor: "#FDFCFA", colorScheme: "light" };

export const dynamicParams = false;
export function generateStaticParams() {
  return ENABLED_LOCALES.map((lang) => ({ lang }));
}

const CUR_SCRIPT = `try{var m=document.cookie.match(/(?:^|; )ig_cur=(ae|in|uk|ca|us)/);if(m)document.documentElement.dataset.cur=m[1]}catch(e){}`;

export default async function LangLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang) || !ENABLED_LOCALES.includes(lang)) notFound();
  const meta = LOCALE_META[lang];
  return (
    <html lang={meta.htmlLang} dir={meta.dir} data-cur="us" className={`${monaSans.variable} ${martianMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: CUR_SCRIPT }} />
      </head>
      <body>
        <a href="#main" className="fixed start-3 top-[-60px] z-50 rounded-m bg-n-900 px-3 py-2 text-small text-n-0 focus:top-3">
          Skip to content
        </a>
        {children}
        <JsonLd data={[organizationLd(), websiteLd()]} />
        {gaId() ? (
          <>
            <Analytics gaId={gaId()} />
            <ConsentBanner privacyHref={privacyHref()} />
          </>
        ) : null}
      </body>
    </html>
  );
}
