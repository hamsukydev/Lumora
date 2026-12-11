import { CheckCircle2, Clock } from "lucide-react";
import { verifyOrderPayment } from "@/app/actions/user";
import { ButtonLink, Card } from "@/components/ui";

export const metadata = { title: "Payment" };

export default async function Callback({ searchParams }: { searchParams: Promise<{ reference?: string; trxref?: string }> }) {
  const sp = await searchParams;
  const ref = sp.reference || sp.trxref;
  const ok = ref ? await verifyOrderPayment(ref).catch((e) => { console.error("Payment check failed:", e); return false; }) : false;

  return (
    <div className="mx-auto max-w-md animate-rise pt-10">
      <Card className="p-10 text-center">
        {ok ? (
          <>
            <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
            <h1 className="mt-5 font-display text-4xl">Payment received</h1>
            <p className="mt-2 text-muted">Your order is on its way. Delivery usually starts within minutes.</p>
          </>
        ) : (
          <>
            <Clock className="mx-auto h-12 w-12 text-gold" />
            <h1 className="mt-5 font-display text-4xl">Confirming payment</h1>
            <p className="mt-2 text-muted">If you paid by bank transfer, it can take a few minutes to confirm. Your order starts as soon as it does.</p>
          </>
        )}
        <div className="mt-8 flex justify-center gap-3">
          <ButtonLink href="/dashboard/orders">View orders</ButtonLink>
          <ButtonLink href="/dashboard/new-order" variant="outline">New order</ButtonLink>
        </div>
      </Card>
    </div>
  );
}
