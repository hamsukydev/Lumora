import { and, asc, count, eq, ilike, or } from "drizzle-orm";
import { Lock } from "lucide-react";
import { db, services } from "@/db";
import { naira } from "@/lib/format";
import { ButtonLink, Card, Empty, PageHeader, PlatformMark, inputCls } from "@/components/ui";
import { ActionButton, PriceForm, ServiceToggle } from "../controls";

export const metadata = { title: "Services · Admin" };
const PER = 50;

export default async function AdminServices({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const sp = await searchParams;
  const q = sp.q?.trim();
  const page = Math.max(1, Number(sp.page) || 1);
  const where = q ? or(ilike(services.name, `%${q}%`), ilike(services.category, `%${q}%`)) : undefined;
  const [rows, [{ n }]] = await Promise.all([
    db.select().from(services).where(where).orderBy(asc(services.platform), asc(services.category), asc(services.price)).limit(PER).offset((page - 1) * PER),
    db.select({ n: count() }).from(services).where(where ?? and()),
  ]);
  const pages = Math.max(1, Math.ceil(n / PER));
  const qs = (p: number) => `?${new URLSearchParams({ ...(q && { q }), page: String(p) })}`;

  return (
    <div className="animate-rise">
      <PageHeader eyebrow="Catalogue" title="Services">
        <div className="w-56"><ActionButton kind="services">Sync from supplier</ActionButton></div>
      </PageHeader>
      <form className="mb-5">
        <input name="q" defaultValue={q} placeholder="Search name or category…" className={inputCls} />
      </form>
      <Card>
        {rows.length === 0 ? (
          <Empty title="No services yet" text="Add your supplier key in .env, then sync to import the catalogue." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-[11px] uppercase tracking-[0.16em] text-faint">
                  <th className="px-6 py-4">Service</th>
                  <th className="px-4 py-4 text-right">Supplier rate</th>
                  <th className="px-4 py-4 text-right">Min / Max</th>
                  <th className="px-4 py-4 text-right">Sell / 1k (₦)</th>
                  <th className="px-6 py-4 text-right">Live</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((s) => (
                  <tr key={s.id} className="hover:bg-white/[0.02]">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <PlatformMark platform={s.platform} />
                        <div className="min-w-0">
                          <p className="max-w-[380px] truncate font-medium">{s.name}</p>
                          <p className="max-w-[380px] truncate text-xs text-faint">#{s.id} · supplier {s.providerServiceId} · {s.category}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-muted">${s.providerRate.toFixed(4)}</td>
                    <td className="px-4 py-3 text-right text-xs text-muted">{s.min.toLocaleString()} / {s.max.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        {s.priceLocked && <span title="Custom price"><Lock className="h-3.5 w-3.5 text-gold" /></span>}
                        <PriceForm id={s.id} price={s.price} />
                      </div>
                      <p className="mt-1 text-right text-[11px] text-faint">{naira(s.price)}</p>
                    </td>
                    <td className="px-6 py-3 text-right"><ServiceToggle id={s.id} active={s.active} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <div className="mt-6 flex items-center justify-between text-sm text-muted">
        <span>{n.toLocaleString()} services · page {page} of {pages}</span>
        <div className="flex gap-2">
          {page > 1 && <ButtonLink href={qs(page - 1)} variant="outline" size="sm">Previous</ButtonLink>}
          {page < pages && <ButtonLink href={qs(page + 1)} variant="outline" size="sm">Next</ButtonLink>}
        </div>
      </div>
    </div>
  );
}
