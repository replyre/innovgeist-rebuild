import type { Metadata } from "next";
import { ChristmasGift } from "@/components/christmas/ChristmasGift";

const title = "A Christmas gift for your business | Innovgeist";
const description =
  "Open the gift: a free automation audit, or one small automation built free for your business. Open to the first 10 businesses who claim by 31 December.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "https://innovgeist.com/christmas-gift" },
  openGraph: {
    type: "website",
    url: "https://innovgeist.com/christmas-gift",
    siteName: "Innovgeist",
    title: "We wrapped something for your business",
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: "We wrapped something for your business",
    description,
  },
};

export default function ChristmasGiftPage() {
  return <ChristmasGift />;
}
