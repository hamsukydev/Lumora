"use server";

import { revalidatePath } from "next/cache";
import { eq, sql } from "drizzle-orm";
import { db, services, settings, users, transactions } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { syncServices, syncOrders, repriceAll } from "@/lib/ledger";
import { reference } from "@/lib/id";
import type { FormState } from "./auth";

export async function adminSyncServices(): Promise<FormState> {
  await requireAdmin();
  try {
    const n = await syncServices();
    revalidatePath("/admin/services");
    return { ok: `Synced ${n} services from supplier.` };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function adminSyncOrders(): Promise<FormState> {
  await requireAdmin();
  try {
    const r = await syncOrders();
    revalidatePath("/admin/orders");
    return { ok: `Checked ${r.checked} open orders, updated ${r.updated}.` };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function saveSettings(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const fx = Number(form.get("fx_rate"));
  const markup = Number(form.get("markup_percent"));
  if (!(fx > 0) || !(markup >= 0)) return { error: "Enter valid numbers." };
  for (const [key, value] of [["fx_rate", String(fx)], ["markup_percent", String(markup)]]) {
    await db.insert(settings).values({ key, value }).onConflictDoUpdate({ target: settings.key, set: { value } });
  }
  await repriceAll();
  revalidatePath("/admin");
  return { ok: "Pricing updated and all services re-priced." };
}

export async function toggleService(id: number, active: boolean) {
  await requireAdmin();
  await db.update(services).set({ active }).where(eq(services.id, id));
  revalidatePath("/admin/services");
}

export async function setServicePrice(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = Number(form.get("id"));
  const naira = Number(form.get("price"));
  if (!(naira > 0)) return { error: "Enter a valid price." };
  await db.update(services).set({ price: Math.round(naira * 100), priceLocked: true }).where(eq(services.id, id));
  revalidatePath("/admin/services");
  return { ok: "Price saved." };
}
