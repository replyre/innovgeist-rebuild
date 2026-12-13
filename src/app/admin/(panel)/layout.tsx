import { LogoMark } from "@/components/brand/Logo";
import { logoutAction } from "@/admin/actions";
import { requireAdmin } from "@/admin/auth";
import { Nav } from "./Nav";

export const dynamic = "force-dynamic";

export default async function Panel({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="grid min-h-dvh md:grid-cols-[220px_1fr]">
      <aside className="border-b border-line bg-surface-2 p-4 md:border-r md:border-b-0">
        <div className="mb-6 flex items-center gap-2 px-3 pt-1">
          <LogoMark className="h-5 w-auto text-n-900" />
          <span className="text-small font-[640]">Admin</span>
        </div>
        <Nav />
        <form action={logoutAction} className="mt-6 px-3">
          <button type="submit" className="text-small text-text-3 hover:text-text">
            Sign out
          </button>
        </form>
      </aside>
      <main id="main" className="min-w-0 p-6 md:p-10">
        {children}
      </main>
    </div>
  );
}
