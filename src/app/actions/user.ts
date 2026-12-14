"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { initializePayment, verifyPayment } from "@/lib/paystack";
import { createPendingOrder, cancelPendingOrder, confirmOrderPayment, OrderError } from "@/lib/ledger";
import type { FormState } from "./auth";
import { normalizeLink } from "@/lib/links";

const orderSchema = z.object({
  serviceId: z.coerce.number().int().positive("Choose a service"),
  link: z.string().trim().url("Paste a full link, starting with https://").transform(normalizeLink),
  quantity: z.coerce.number().int().positive("Enter a quantity"),
});

/** Creates the order, then sends the customer to Paystack to pay for it (card, bank transfer or USSD). */
export async function createOrder(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = orderSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  let url: string;
  try {
    const { order, reference } = await createPendingOrder(user.id, parsed.data.serviceId, parsed.data.link, parsed.data.quantity);
    try {
      const res = await initializePayment({
        email: user.email, amount: order.charge, reference,
        callbackUrl: `${process.env.APP_URL}/dashboard/orders/callback`,
      });
      url = res.authorization_url;
    } catch (e) {
      await cancelPendingOrder(reference);
      console.error(e);
      return { error: "We couldn't open the payment page. Please try again." };
    }
  } catch (e) {
    if (e instanceof OrderError) return { error: e.message };
    console.error(e);
    return { error: "Something went wrong. Please try again." };
  }
  redirect(url);
}

/** Called on the Paystack callback page, in case the webhook is slow. */
export async function verifyOrderPayment(ref: string) {
  await requireUser();
  const data = await verifyPayment(ref);
  if (data?.status === "success" && data.currency === "NGN") {
    return confirmOrderPayment(ref, data.amount);
  }
  return false;
}
