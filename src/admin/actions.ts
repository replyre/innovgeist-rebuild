"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { LEAD_STATUSES, type LeadStatus } from "@/leads/server/db";
import { requireAdmin, signIn, signOut, type LoginResult } from "./auth";
import { addNote, setStatus } from "./leads";

export async function loginAction(_prev: LoginResult, fd: FormData): Promise<LoginResult> {
  const res = await signIn(String(fd.get("password") ?? ""));
  if (res.error) return res;
  redirect("/admin");
}

export async function logoutAction() {
  await signOut();
  redirect("/admin/login");
}

export async function statusAction(fd: FormData) {
  await requireAdmin();
  const ref = String(fd.get("ref") ?? "");
  const status = String(fd.get("status") ?? "");
  if (!/^IG-[A-Z0-9]{6}$/.test(ref) || !(LEAD_STATUSES as readonly string[]).includes(status)) return;
  await setStatus(ref, status as LeadStatus);
  revalidatePath(`/admin/leads/${ref}`);
}

export async function noteAction(fd: FormData) {
  await requireAdmin();
  const ref = String(fd.get("ref") ?? "");
  const text = String(fd.get("note") ?? "").trim().slice(0, 2000);
  if (!/^IG-[A-Z0-9]{6}$/.test(ref) || !text) return;
  await addNote(ref, text);
  revalidatePath(`/admin/leads/${ref}`);
}
