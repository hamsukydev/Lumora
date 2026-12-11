import { and, count, eq, inArray, notInArray, sum } from "drizzle-orm";
import { ArrowRight, ArrowUpRight, Activity, CheckCircle2, Receipt } from "lucide-react";
import { db, orders } from "@/db";
import { requireUser } from "@/lib/auth";
import { naira } from "@/lib/format";
import { orderRows } from "@/lib/queries";
import { ButtonLink, Card, Empty, Eyebrow } from "@/components/ui";
import { OrdersTable } from "@/components/orders-table";

export const metadata = { title: "Overview" };

export default async function Overview() {
  const user = await requireUser();
  const [[totals], [active], [done], recent] = await Promise.all([
    db.select({ n: count(), spent: sum(orders.charge) }).from(orders).where(and(eq(orders.userId, user.id), notInArray(orders.status, ["PENDING", "FAILED", "CANCELED"]))),
    db.select({ n: count() }).from(orders).where(and(eq(orders.userId, user.id), inArray(orders.status, ["PROCESSING", "IN_PROGRESS"]))),
    db.select({ n: count() }).from(orders).where(and(eq(orders.userId, user.id), eq(orders.status, "COMPLETED"))),
    orderRows(eq(orders.userId, user.id), 6),
  ]);

  const stats = [
    { label: "Total orders", value: totals.n.toLocaleString(), icon: Receipt },
    { label: "In progress", value: active.n.toLocaleString(), icon: Activity },
    { label: "Completed", value: done.n.toLocaleString(), icon: CheckCircle2 },
  ];

  return (
    <div className="animate-rise space-y-8">
      <div>
        <Eyebrow>Overview</Eyebrow>
        <h1 className="mt-3 font-display text-5xl">Good to see you, {user.name.split(" ")[0]}.</h1>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
        {/* Spend card */}
        <div className="grain relative overflow-hidden rounded-[32px] border border-gold/25 bg-[radial-gradient(ellipse_at_top_right,rgba(217,183,122,0.28),transparent_60%),linear-gradient(160deg,#17161b,#0e0e12)] p-8">
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-gold/15" />
          <div className="absolute -right-4 -top-4 h-32 w-32 rounded-full border border-gold/10" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">Total spent</p>
          <p className="mt-4 font-display text-6xl tracking-tight md:text-7xl">{naira(Number(totals.spent ?? 0))}</p>
          <p className="mt-2 text-sm text-muted">Pay per order by card, bank transfer or USSD.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/dashboard/new-order">New order <ArrowUpRight className="h-4 w-4" /></ButtonLink>
            <ButtonLink href="/dashboard/orders" variant="outline">My orders</ButtonLink>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-3 lg:grid-cols-1">
          {stats.map((s) => (
            <Card key={s.label} className="flex items-center justify-between p-6">
              <div>
                <p className="text-xs text-muted">{s.label}</p>
                <p className="mt-1 font-display text-4xl">{s.value}</p>
              </div>
              <span className="grid h-11 w-11 place-items-center rounded-2xl border border-line bg-white/[0.02]">
                <s.icon className="h-5 w-5 text-gold" />
              </span>
            </Card>
          ))}
        </div>
      </div>

      <Card>
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 className="font-display text-2xl">Recent orders</h2>
          <ButtonLink href="/dashboard/orders" variant="ghost" size="sm">View all <ArrowRight className="h-4 w-4" /></ButtonLink>
        </div>
        {recent.length ? (
          <OrdersTable rows={recent} />
        ) : (
          <Empty title="No orders yet" text="Your first order is one link away." action={<ButtonLink href="/dashboard/new-order">Place an order</ButtonLink>} />
        )}
      </Card>
    </div>
  );
}
