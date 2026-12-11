import { and, desc, ilike, inArray, or, count, eq, sum } from "drizzle-orm";
import { db, users, orders } from "@/db";
import { naira, dateTime } from "@/lib/format";
import { Card, Empty, PageHeader, inputCls } from "@/components/ui";

export const metadata = { title: "Customers · Admin" };

export default async function AdminUsers({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const term = q?.trim();
  const rows = await db
    .select({
      id: users.id, name: users.name, email: users.email, role: users.role, createdAt: users.createdAt,
      orders: count(orders.id), spent: sum(orders.charge),
    })
    .from(users)
    .leftJoin(orders, and(eq(orders.userId, users.id), inArray(orders.status, ["PROCESSING", "IN_PROGRESS", "COMPLETED", "PARTIAL"])))
    .where(term ? or(ilike(users.email, `%${term}%`), ilike(users.name, `%${term}%`)) : undefined)
    .groupBy(users.id)
    .orderBy(desc(users.createdAt))
    .limit(100);

  return (
    <div className="animate-rise">
      <PageHeader eyebrow="People" title="Customers" />
      <form className="mb-5"><input name="q" defaultValue={term} placeholder="Search name or email…" className={inputCls} /></form>
      <Card>
        {rows.length === 0 ? (
          <Empty title="No customers" text="Nobody matches that search." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-[11px] uppercase tracking-[0.16em] text-faint">
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-4 py-4 text-right">Orders</th>
                  <th className="px-6 py-4 text-right">Spent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((u) => (
                  <tr key={u.id} className="hover:bg-white/[0.02]">
                    <td className="px-6 py-4">
                      <p className="font-medium">{u.name} {u.role === "ADMIN" && <span className="ml-1 text-[10px] font-bold uppercase tracking-widest text-gold">admin</span>}</p>
                      <p className="text-xs text-faint">{u.email} · joined {dateTime(u.createdAt)}</p>
                    </td>
                    <td className="px-4 py-4 text-right tabular-nums">{u.orders}</td>
                    <td className="px-6 py-4 text-right tabular-nums">{naira(Number(u.spent ?? 0))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
