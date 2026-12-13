"use client";

import { useActionState } from "react";
import { loginAction } from "@/admin/actions";
import { btnPrimary, input } from "@/admin/ui";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, {});
  return (
    <form action={action} className="mt-8 grid gap-3">
      <label htmlFor="pw" className="text-small font-[560]">
        Password
      </label>
      <input id="pw" name="password" type="password" autoComplete="current-password" required autoFocus className={`${input} h-11 text-[16px]`} />
      <p aria-live="polite" className="min-h-5 text-small text-bad">
        {state.error ?? ""}
      </p>
      <button type="submit" disabled={pending} className={`${btnPrimary} h-11 justify-center disabled:opacity-60`}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
