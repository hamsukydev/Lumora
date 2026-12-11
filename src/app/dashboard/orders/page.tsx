import Link from "next/link";
import { and, eq } from "drizzle-orm";
import { orders, type OrderStatus } from "@/db";
import { requireUser } from "@/lib/auth";
import { orderRows } from "@/lib/queries";
import { ButtonLink, Card, Empty, PageHeader, cn } from "@/components/ui";
import { OrdersTable } from "@/components/orders-table";

export const metadata = { title: "Orders" };

const filters: { label: string; value?: OrderStatus }[] = [
  { label: "All" },
  { label: "Processing", value: "PROCESSING" },
  { label: "In progress", value: "IN_PROGRESS" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Partial", value: "PARTIAL" },
  { label: "Canceled", value: "CANCELED" },
];

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const status = filters.find((f) => f.value === sp.status)?.value;
  const page = Math.max(1, Number(sp.page) || 1);
  const rows = await orderRows(
    and(eq(orders.userId, user.id), status ? eq(orders.status, status) : undefined),
    25,
    (page - 1) * 25,
  );

  return (
    <div className="animate-rise">
      <PageHeader eyebrow="History" title="Your orders">
        <ButtonLink href="/dashboard/new-order">New order</ButtonLink>
      </PageHeader>
      <div className="mb-5 flex flex-wrap gap-2">
        {filters.map((f) => (
          <Link
            key={f.label}
            href={f.value ? `?status=${f.value}` : "?"}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm transition",
              status === f.value ? "border-gold/50 bg-gold/10 text-gold" : "border-line text-muted hover:text-cream",
            )}
          >
            {f.label}
          </Link>
        ))}
      </div>
      <Card>
        {rows.length ? <OrdersTable rows={rows} /> : <Empty title="Nothing here" text="No orders match this filter yet." />}
      </Card>
      <div className="mt-6 flex justify-between">
        {page > 1 ? <ButtonLink href={`?${new URLSearchParams({ ...(status && { status }), page: String(page - 1) })}`} variant="outline" size="sm">Previous</ButtonLink> : <span />}
        {rows.length === 25 && <ButtonLink href={`?${new URLSearchParams({ ...(status && { status }), page: String(page + 1) })}`} variant="outline" size="sm">Next</ButtonLink>}
      </div>
    </div>
  );
}
