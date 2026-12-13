import { redirect } from "next/navigation";
import { LogoMark } from "@/components/brand/Logo";
import { adminConfigured, isAdmin } from "@/admin/auth";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLogin() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main id="main" className="mx-auto max-w-[380px] px-6 pt-[18vh]">
      <LogoMark className="h-8 w-auto text-n-900" />
      <h1 className="mt-6 text-h3 font-[640]">Innovgeist admin</h1>
      {adminConfigured() ? (
        <LoginForm />
      ) : (
        <p className="mt-6 text-small text-text-2">
          Admin login isn&apos;t configured. Run <code className="mono">npm run admin:password</code> and set the two ADMIN_ variables.
        </p>
      )}
    </main>
  );
}
