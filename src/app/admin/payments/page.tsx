import { desc, eq } from "drizzle-orm";
import { db, transactions, users } from "@/db";
import { naira, dateTime } from "@/lib/format";
import { ButtonLink, Card, Empty, PageHeader } from "@/components/ui";

export const metadata = { title: "Payments · Admin" };
export const dynamic = "force-dynamic";

const types = ["DEBIT", "REFUND", "CREDIT"] as const;
const typeLabel: Record<string, string> = { DEBIT: "Order payment", REFUND: "Refund", CREDIT: "Credit" };
const statusCls: Record<string, string> = {
  SUCCESS: "border-emerald-400/30 text-emerald-300",
  PENDING: "border-gold/30 text-gold",
  FAILED: "border-red-400/30 text-red-300",
};

export default async function AdminPayments({ searchParams }: { searchParams: Promise<{ type?: string; page?: string }> }) {
  const sp = await searchParams;
  const type = types.find((t) => t === sp.type);
  const page = Math.max(1, Number(sp.page) || 1);

  const rows = await db
    .select({
      id: transactions.id,
      type: transactions.type,
      status: transactions.status,
      amount: transactions.amount,
      reference: transactions.reference,
      description: transactions.description,
      createdAt: transactions.createdAt,
      name: users.name,
      email: users.email,
    })
    .from(transactions)
    .innerJoin(users, eq(transactions.userId, users.id))
    .where(type ? eq(transactions.type, type) : undefined)
    .orderBy(desc(transactions.createdAt))
    .limit(50)
    .offset((page - 1) * 50);

  const qs = (p: number) => `?${new URLSearchParams({ ...(type && { type }), page: String(p) })}`;

  return (
    <div className="animate-rise">
      <PageHeader eyebrow="Money" title="Payments" />
      <div className="mb-5 flex flex-wrap gap-2">
        <ButtonLink href="?" variant={!type ? "gold" : "outline"} size="sm">All</ButtonLink>
        {types.map((t) => (
          <ButtonLink key={t} href={`?type=${t}`} variant={type === t ? "gold" : "outline"} size="sm">
            {typeLabel[t]}s
          </ButtonLink>
        ))}
      </div>
      <Card>
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-[11px] uppercase tracking-[0.16em] text-faint">
                  <th className="px-6 py-4 font-semibold">Customer</th>
                  <th className="px-4 py-4 font-semibold">Type</th>
                  <th className="px-4 py-4 font-semibold">Details</th>
                  <th className="px-4 py-4 text-right font-semibold">Amount</th>
                  <th className="px-4 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 text-right font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((t) => (
                  <tr key={t.id} className="transition hover:bg-white/[0.02]">
                    <td className="px-6 py-4">
                      <p className="font-medium">{t.name}</p>
                      <p className="text-xs text-faint">{t.email}</p>
                    </td>
                    <td className="px-4 py-4 text-muted">{typeLabel[t.type] ?? t.type}</td>
                    <td className="max-w-[260px] px-4 py-4">
                      <p className="truncate text-muted">{t.description}</p>
                      <p className="truncate font-mono text-[11px] text-faint">{t.reference}</p>
                    </td>
                    <td className={`px-4 py-4 text-right font-semibold ${t.type === "REFUND" ? "text-red-300" : ""}`}>
                      {t.type === "REFUND" ? "−" : ""}{naira(t.amount)}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`rounded-full border px-2.5 py-1 text-xs ${statusCls[t.status] ?? "border-line text-muted"}`}>
                        {t.status.toLowerCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-xs text-faint">{dateTime(t.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title="No payments" text="Payments appear here as soon as a customer pays for an order." />
        )}
      </Card>
      <div className="mt-6 flex justify-end gap-2">
        {page > 1 && <ButtonLink href={qs(page - 1)} variant="outline" size="sm">Previous</ButtonLink>}
        {rows.length === 50 && <ButtonLink href={qs(page + 1)} variant="outline" size="sm">Next</ButtonLink>}
      </div>
    </div>
  );
}
