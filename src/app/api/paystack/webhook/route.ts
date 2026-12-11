import { NextResponse } from "next/server";
import { validSignature } from "@/lib/paystack";
import { confirmOrderPayment } from "@/lib/ledger";

export async function POST(req: Request) {
  const raw = await req.text();
  if (!validSignature(raw, req.headers.get("x-paystack-signature"))) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const event = JSON.parse(raw);
  if (event.event === "charge.success" && event.data?.status === "success" && event.data?.currency === "NGN") {
    await confirmOrderPayment(event.data.reference, Number(event.data.amount));
  }
  return NextResponse.json({ ok: true });
}
