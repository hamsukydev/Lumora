import "server-only";
import { createHmac, timingSafeEqual } from "crypto";

const BASE = "https://api.paystack.co";
const key = () => {
  const k = process.env.PAYSTACK_SECRET_KEY;
  if (!k) throw new Error("PAYSTACK_SECRET_KEY is not set");
  return k;
};

export async function initializePayment(input: { email: string; amount: number; reference: string; callbackUrl: string }) {
  const res = await fetch(`${BASE}/transaction/initialize`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      email: input.email,
      amount: input.amount, // kobo
      reference: input.reference,
      callback_url: input.callbackUrl,
      channels: ["card", "bank", "bank_transfer", "ussd"],
    }),
    cache: "no-store",
  });
  const data = await res.json();
  if (!data.status) throw new Error(data.message || "Could not start payment");
  return data.data as { authorization_url: string; reference: string };
}

export async function verifyPayment(reference: string) {
  const res = await fetch(`${BASE}/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${key()}` },
    cache: "no-store",
  });
  const data = await res.json();
  if (!data.status) return null;
  return data.data as { status: string; amount: number; reference: string; currency: string };
}

/** Refund all or part of a successful payment back to the customer's card/bank. */
export async function refundPayment(reference: string, amount: number) {
  const res = await fetch(`${BASE}/refund`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ transaction: reference, amount }), // kobo
    cache: "no-store",
  });
  const data = await res.json();
  if (!data.status) throw new Error(data.message || "Paystack refund failed");
  return data.data;
}

export function validSignature(rawBody: string, signature: string | null) {
  if (!signature) return false;
  const hash = createHmac("sha512", key()).update(rawBody).digest("hex");
  const a = Buffer.from(hash);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}
