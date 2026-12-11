import { eq } from "drizzle-orm";
import { orders, type OrderStatus } from "@/db";
import { orderRows } from "@/lib/queries";
import { ButtonLink, Card, Empty, PageHeader } from "@/components/ui";
import { OrdersTable } from "@/components/orders-table";
import { ActionButton } from "../controls";

export const metadata = { title: "Orders · Admin" };
const statuses: OrderStatus[] = ["PENDING", "PROCESSING", "IN_PROGRESS", "COMPLETED", "PARTIAL", "CANCELED", "FAILED"];

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  const sp = await searchParams;
  const status = statuses.find((s) => s === sp.status);
  const page = Math.max(1, Number(sp.page) || 1);
  const rows = await orderRows(status ? eq(orders.status, status) : undefined, 50, (page - 1) * 50);
  const qs = (p: number) => `?${new URLSearchParams({ ...(status && { status }), page: String(p) })}`;

  return (
    <div className="animate-rise">
      <PageHeader eyebrow="Fulfilment" title="All orders">
        <div className="w-56"><ActionButton kind="orders">Sync statuses</ActionButton></div>
      </PageHeader>
      <div className="mb-5 flex flex-wrap gap-2">
        <ButtonLink href="?" variant={!status ? "gold" : "outline"} size="sm">All</ButtonLink>
        {statuses.map((s) => (
          <ButtonLink key={s} href={`?status=${s}`} variant={status === s ? "gold" : "outline"} size="sm">
            {s.replace("_", " ").toLowerCase()}
          </ButtonLink>
        ))}
      </div>
      <Card>{rows.length ? <OrdersTable rows={rows} showUser /> : <Empty title="No orders" text="Nothing matches this filter." />}</Card>
      <div className="mt-6 flex justify-end gap-2">
        {page > 1 && <ButtonLink href={qs(page - 1)} variant="outline" size="sm">Previous</ButtonLink>}
        {rows.length === 50 && <ButtonLink href={qs(page + 1)} variant="outline" size="sm">Next</ButtonLink>}
      </div>
    </div>
  );
}
