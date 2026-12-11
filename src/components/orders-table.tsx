import { naira, dateTime } from "@/lib/format";
import { PlatformMark, StatusBadge } from "./ui";
import type { OrderStatus } from "@/db/schema";

export type OrderRow = {
  id: number;
  link: string;
  quantity: number;
  charge: number;
  status: OrderStatus;
  startCount: number | null;
  remains: number | null;
  createdAt: Date;
  serviceName: string;
  platform: string;
  userEmail?: string;
};

export function OrdersTable({ rows, showUser }: { rows: OrderRow[]; showUser?: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-sm">
        <thead>
          <tr className="border-b border-line text-left text-[11px] uppercase tracking-[0.16em] text-faint">
            <th className="px-6 py-4 font-semibold">Order</th>
            <th className="px-4 py-4 font-semibold">Service</th>
            {showUser && <th className="px-4 py-4 font-semibold">Customer</th>}
            <th className="px-4 py-4 text-right font-semibold">Qty</th>
            <th className="px-4 py-4 text-right font-semibold">Charge</th>
            <th className="px-4 py-4 font-semibold">Status</th>
            <th className="px-6 py-4 text-right font-semibold">Date</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((o) => (
            <tr key={o.id} className="transition hover:bg-white/[0.02]">
              <td className="px-6 py-4 font-mono text-xs text-muted">#{o.id}</td>
              <td className="px-4 py-4">
                <div className="flex items-center gap-3">
                  <PlatformMark platform={o.platform} />
                  <div className="min-w-0">
                    <p className="max-w-[280px] truncate font-medium">{o.serviceName}</p>
                    <a href={o.link} target="_blank" rel="noreferrer" className="block max-w-[280px] truncate text-xs text-faint hover:text-gold">{o.link}</a>
                  </div>
                </div>
              </td>
              {showUser && <td className="px-4 py-4 text-xs text-muted">{o.userEmail}</td>}
              <td className="px-4 py-4 text-right tabular-nums">
                {o.quantity.toLocaleString()}
                {o.remains != null && o.remains > 0 && <p className="text-[11px] text-faint">{o.remains.toLocaleString()} left</p>}
              </td>
              <td className="px-4 py-4 text-right font-semibold tabular-nums">{naira(o.charge)}</td>
              <td className="px-4 py-4"><StatusBadge status={o.status} /></td>
              <td className="px-6 py-4 text-right text-xs text-faint">{dateTime(o.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
