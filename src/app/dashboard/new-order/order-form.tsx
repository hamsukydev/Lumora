"use client";

import { useActionState, useMemo, useState, useEffect } from "react";
import { RefreshCw, Info, ShieldCheck } from "lucide-react";
import { createOrder } from "@/app/actions/user";
import { chargeFor, naira } from "@/lib/format";
import { Card, Input, Label, PlatformMark, cn, inputCls } from "@/components/ui";
import { FormMessage, Submit } from "@/components/form";

type Svc = {
  id: number; name: string; category: string; platform: string; price: number;
  min: number; max: number; refill: boolean; description: string | null;
};

const MIN_ORDER_KOBO = 500_00;

export function OrderForm({ services, initialServiceId }: { services: Svc[]; initialServiceId?: number }) {
  const initial = services.find((s) => s.id === initialServiceId);
  const platforms = useMemo(() => Array.from(new Set(services.map((s) => s.platform))), [services]);
  const [platform, setPlatform] = useState(initial?.platform ?? platforms[0] ?? "");
  const categories = useMemo(
    () => Array.from(new Set(services.filter((s) => s.platform === platform).map((s) => s.category))),
    [services, platform],
  );
  const [category, setCategory] = useState(initial?.category ?? categories[0] ?? "");
  const inCategory = useMemo(() => services.filter((s) => s.category === category), [services, category]);
  const [serviceId, setServiceId] = useState<number | undefined>(initial?.id ?? inCategory[0]?.id);
  const service = services.find((s) => s.id === serviceId);
  const [quantity, setQuantity] = useState<number>(initial?.min ?? 1000);
  const [state, action] = useActionState(createOrder, undefined);

  useEffect(() => {
    if (!categories.includes(category)) setCategory(categories[0] ?? "");
  }, [categories, category]);
  useEffect(() => {
    if (!inCategory.some((s) => s.id === serviceId)) setServiceId(inCategory[0]?.id);
  }, [inCategory, serviceId]);
  useEffect(() => {
    if (service) {
      // start at the smallest quantity that meets the minimum order value
      const minForValue = Math.ceil(((MIN_ORDER_KOBO * 1000) / service.price) / service.min) * service.min;
      setQuantity((q) => Math.min(Math.max(q, service.min, minForValue), service.max));
    }
  }, [service]);

  const charge = service && quantity ? chargeFor(service.price, quantity) : 0;
  const belowMin = charge > 0 && charge < MIN_ORDER_KOBO;

  if (!services.length) {
    return (
      <Card className="p-10 text-center text-muted">
        No services are live yet. An admin needs to sync services from the supplier first.
      </Card>
    );
  }

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-6">
        {/* Platform picker */}
        <Card className="p-6">
          <Label>Platform</Label>
          <div className="mt-1 flex flex-wrap gap-2">
            {platforms.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPlatform(p)}
                className={cn(
                  "flex items-center gap-2.5 rounded-2xl border py-2 pl-2 pr-4 text-sm font-medium transition",
                  p === platform ? "border-gold/50 bg-gold/[0.07] text-cream" : "border-line text-muted hover:border-line-strong hover:text-cream",
                )}
              >
                <PlatformMark platform={p} active={p === platform} /> {p}
              </button>
            ))}
          </div>
        </Card>

        <Card className="space-y-5 p-6">
          <div>
            <Label htmlFor="category">Category</Label>
            <select id="category" value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <Label htmlFor="serviceId">Service</Label>
            <select id="serviceId" name="serviceId" value={serviceId ?? ""} onChange={(e) => setServiceId(Number(e.target.value))} className={inputCls}>
              {inCategory.map((s) => (
                <option key={s.id} value={s.id}>{s.name} — {naira(s.price)} / 1k</option>
              ))}
            </select>
          </div>

          {service && (
            <div className="grid grid-cols-3 gap-3">
              {[["Minimum", service.min.toLocaleString()], ["Maximum", service.max.toLocaleString()], ["Per 1,000", naira(service.price)]].map(([k, v]) => (
                <div key={k} className="rounded-2xl border border-line bg-white/[0.02] px-4 py-3">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-faint">{k}</p>
                  <p className="mt-1 text-sm font-semibold">{v}</p>
                </div>
              ))}
            </div>
          )}
          {service?.description && (
            <div className="flex gap-3 rounded-2xl border border-line bg-white/[0.02] p-4 text-sm text-muted">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <p className="whitespace-pre-line">{service.description}</p>
            </div>
          )}

          <div>
            <Label htmlFor="link">Link</Label>
            <Input id="link" name="link" type="url" inputMode="url" placeholder="https://www.tiktok.com/@you/video/…" required />
            <p className="mt-2 text-xs text-faint">Make sure the account is public. We never need your password.</p>
          </div>
          <div>
            <Label htmlFor="quantity">Quantity</Label>
            <Input
              id="quantity" name="quantity" type="number" inputMode="numeric"
              min={service?.min} max={service?.max} value={quantity || ""}
              onChange={(e) => setQuantity(Number(e.target.value))} required
            />
            {service && (
              <input
                type="range" min={service.min} max={Math.min(service.max, service.min * 100)} step={service.min}
                value={quantity} onChange={(e) => setQuantity(Number(e.target.value))}
                className="mt-4 w-full accent-[#d9b77a]"
              />
            )}
          </div>
        </Card>
      </div>

      {/* Summary */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="hairline-top glass overflow-hidden rounded-[28px] p-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">Summary</p>
          <p className="mt-4 line-clamp-2 font-medium">{service?.name ?? "Choose a service"}</p>
          {service?.refill && (
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-success/30 px-2.5 py-1 text-[11px] text-success">
              <RefreshCw className="h-3 w-3" /> Refill supported
            </span>
          )}
          <dl className="mt-6 space-y-3 border-t border-line pt-5 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Quantity</dt><dd className="tabular-nums">{(quantity || 0).toLocaleString()}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Rate</dt><dd className="tabular-nums">{service ? naira(service.price) : "—"} / 1k</dd></div>
          </dl>
          <div className="mt-5 flex items-end justify-between border-t border-line pt-5">
            <span className="text-sm text-muted">Total</span>
            <span className="font-display text-5xl tabular-nums">{naira(charge)}</span>
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-2xl border border-line bg-black/20 px-4 py-3 text-xs text-muted">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-gold" /> Pay by card, bank transfer or USSD, secured by Paystack
          </div>
          <div className="mt-5 space-y-3">
            <FormMessage state={state} />
            {belowMin ? (
              <p className="rounded-2xl border border-line px-4 py-3 text-center text-sm text-muted">
                Minimum order is {naira(MIN_ORDER_KOBO)}. Increase the quantity.
              </p>
            ) : (
              <Submit className="w-full" size="lg">Pay {naira(charge)}</Submit>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
