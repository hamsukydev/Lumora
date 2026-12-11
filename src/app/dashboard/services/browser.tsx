"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, RefreshCw } from "lucide-react";
import { naira } from "@/lib/format";
import { Card, Empty, PlatformMark, cn, inputCls } from "@/components/ui";

type Svc = { id: number; name: string; category: string; platform: string; price: number; min: number; max: number; refill: boolean };

export function ServiceBrowser({ services }: { services: Svc[] }) {
  const [q, setQ] = useState("");
  const [platform, setPlatform] = useState("All");
  const platforms = useMemo(() => ["All", ...new Set(services.map((s) => s.platform))], [services]);

  const grouped = useMemo(() => {
    const term = q.trim().toLowerCase();
    const filtered = services.filter(
      (s) => (platform === "All" || s.platform === platform) && (!term || `${s.name} ${s.category} ${s.id}`.toLowerCase().includes(term)),
    );
    const map = new Map<string, Svc[]>();
    for (const s of filtered) map.set(s.category, [...(map.get(s.category) ?? []), s]);
    return [...map.entries()];
  }, [services, q, platform]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search services or ID" className={cn(inputCls, "pl-11")} />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {platforms.map((p) => (
            <button
              key={p}
              onClick={() => setPlatform(p)}
              className={cn(
                "whitespace-nowrap rounded-full border px-4 py-2 text-sm transition",
                p === platform ? "border-gold/50 bg-gold/10 text-gold" : "border-line text-muted hover:text-cream",
              )}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {grouped.length === 0 && <Card><Empty title="No services found" text="Try a different search or platform." /></Card>}

      {grouped.map(([category, items]) => (
        <Card key={category} className="overflow-hidden">
          <div className="flex items-center gap-3 border-b border-line bg-white/[0.015] px-6 py-4">
            <PlatformMark platform={items[0].platform} active />
            <h2 className="font-semibold">{category}</h2>
            <span className="ml-auto text-xs text-faint">{items.length} services</span>
          </div>
          <ul className="divide-y divide-line">
            {items.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 px-6 py-4 transition hover:bg-white/[0.02]">
                <span className="w-12 font-mono text-xs text-faint">#{s.id}</span>
                <p className="min-w-[200px] flex-1 text-sm">
                  {s.name}
                  {s.refill && <RefreshCw className="ml-2 inline h-3 w-3 text-success" />}
                </p>
                <span className="text-xs text-faint">{s.min.toLocaleString()} – {s.max.toLocaleString()}</span>
                <span className="w-28 text-right font-semibold tabular-nums">{naira(s.price)}<span className="text-xs font-normal text-faint"> /1k</span></span>
                <Link href={`/dashboard/new-order?service=${s.id}`} className="rounded-full border border-line px-4 py-1.5 text-xs font-semibold text-gold transition hover:border-gold/50">
                  Order
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}
