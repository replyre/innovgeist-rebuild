import { ProductPage, productEntry } from "@/components/product/ProductPage";
import { entryMetadata, slugParams } from "@/site/entry";

export const dynamicParams = false;
export const generateStaticParams = slugParams("software");

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const e = productEntry("software", (await params).slug);
  return e ? entryMetadata(e) : {};
}

export default async function Page({ params }: Props) {
  return <ProductPage e={productEntry("software", (await params).slug)} kicker="Software" />;
}
