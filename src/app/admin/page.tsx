import { and, count, eq, gte, inArray, sql, sum } from "drizzle-orm";
import { db, orders, users, transactions, services } from "@/db";
import { getSettings } from "@/lib/ledger";
import { provider } from "@/lib/provider";
import { naira } from "@/lib/format";
import { Card, PageHeader } from "@/components/ui";
import { ActionButton, SettingsForm } from "./controls";

export const metadata = { title: "Admin" };

export default async function AdminHome() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [[rev], [revToday], [deposits], [userCount], [open], [svcCount], cfg, supplier] = await Promise.all([
    db.select({ v: sum(orders.charge) }).from(orders).where(inArray(orders.status, ["PROCESSING", "IN_PROGRESS", "COMPLETED", "PARTIAL"])),
    db.select({ v: sum(orders.charge) }).from(orders).where(and(gte(orders.createdAt, today), inArray(orders.status, ["PROCESSING", "IN_PROGRESS", "COMPLETED", "PARTIAL"]))),
    db.select({ v: sum(transactions.amount) }).from(transactions).where(and(eq(transactions.type, "DEBIT"), eq(transactions.status, "SUCCESS"))),
    db.select({ n: count() }).from(users),
    db.select({ n: count() }).from(orders).where(inArray(orders.status, ["PROCESSING", "IN_PROGRESS"])),
    db.select({ n: count() }).from(services).where(eq(services.active, true)),
    getSettings(),
    provider.balance().catch(() => null),
  ]);
  const [{ refunds }] = await db.select({ refunds: sql<number>`coalesce(sum(${transactions.amount}),0)`.mapWith(Number) }).from(transactions).where(eq(transactions.type, "REFUND"));

  const stats = [
    { label: "Order revenue", value: naira(Number(rev.v ?? 0), { decimals: false }) },
    { label: "Today", value: naira(Number(revToday.v ?? 0), { decimals: false }) },
    { label: "Payments received", value: naira(Number(deposits.v ?? 0), { decimals: false }) },
    { label: "Refunded", value: naira(refunds, { decimals: false }) },
    { label: "Customers", value: userCount.n.toLocaleString() },
    { label: "Open orders", value: open.n.toLocaleString() },
    { label: "Live services", value: svcCount.n.toLocaleString() },
    { label: "Supplier balance", value: supplier ? `${supplier.currency} ${Number(supplier.balance).toLocaleString()}` : "—" },
  ];

  return (
    <div className="animate-rise space-y-8">
      <PageHeader eyebrow="Console" title="Business at a glance" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="p-6">
            <p className="text-xs text-muted">{s.label}</p>
            <p className="mt-2 font-display text-3xl">{s.value}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-7">
          <h2 className="font-display text-3xl">Pricing</h2>
          <p className="mt-1 text-sm text-muted">Sell price = supplier rate × exchange rate × (1 + markup). Saving re-prices every service without a custom price.</p>
          <SettingsForm fx={cfg.fxRate} markup={cfg.markupPercent} />
        </Card>
        <Card className="p-7">
          <h2 className="font-display text-3xl">Supplier sync</h2>
          <p className="mt-1 text-sm text-muted">Services pull the latest catalogue. Orders pull status updates and refund canceled or partial orders to the customer through Paystack. Order sync also runs automatically every 5 minutes on Vercel Cron.</p>
          <div className="mt-6 space-y-3">
            <ActionButton kind="services">Sync services</ActionButton>
            <ActionButton kind="orders" variant="outline">Sync order statuses</ActionButton>
          </div>
        </Card>
      </div>
    </div>
  );
}
