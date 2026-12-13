import Link from "next/link";
import { btnPrimary, btnSecondary } from "@/components/blocks";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto max-w-site px-5 sm:px-8 xl:px-12 py-24">
      <p className="text-label uppercase text-text-3 mono">404</p>
      <h1 className="mt-3 text-h1 font-[640] [font-stretch:85%]">This page doesn’t exist</h1>
      <p className="mt-4 max-w-[34em] text-lead text-text-2">The link may be old or mistyped. These will get you back on track:</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className={btnPrimary}>
          Go to the home page
        </Link>
        <Link href="/contact" className={btnSecondary}>
          Contact us
        </Link>
      </div>
    </main>
  );
}
