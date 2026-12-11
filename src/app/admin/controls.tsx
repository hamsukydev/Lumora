"use client";

import { useActionState, useTransition } from "react";
import { adminSyncOrders, adminSyncServices, saveSettings, setServicePrice, toggleService } from "@/app/actions/admin";
import { Input, Label, cn } from "@/components/ui";
import { FormMessage, Submit } from "@/components/form";

export function SettingsForm({ fx, markup }: { fx: number; markup: number }) {
  const [state, action] = useActionState(saveSettings, undefined);
  return (
    <form action={action} className="mt-6 space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="fx_rate">₦ per supplier $1</Label>
          <Input id="fx_rate" name="fx_rate" type="number" step="0.01" defaultValue={fx} />
        </div>
        <div>
          <Label htmlFor="markup_percent">Markup %</Label>
          <Input id="markup_percent" name="markup_percent" type="number" step="1" defaultValue={markup} />
        </div>
      </div>
      <FormMessage state={state} />
      <Submit>Save & re-price</Submit>
    </form>
  );
}

export function ActionButton({ kind, variant = "gold", children }: { kind: "services" | "orders"; variant?: "gold" | "outline"; children: React.ReactNode }) {
  const [state, action] = useActionState(kind === "services" ? adminSyncServices : adminSyncOrders, undefined);
  return (
    <form action={action} className="space-y-3">
      <Submit variant={variant} className="w-full">{children}</Submit>
      <FormMessage state={state} />
    </form>
  );
}

export function ServiceToggle({ id, active }: { id: number; active: boolean }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => start(() => toggleService(id, !active))}
      className={cn("relative h-6 w-11 rounded-full border transition", active ? "border-gold/50 bg-gold/30" : "border-line bg-white/5", pending && "opacity-50")}
      aria-label={active ? "Disable service" : "Enable service"}
    >
      <span className={cn("absolute top-0.5 h-4.5 w-4.5 rounded-full transition-all", active ? "left-[22px] bg-gold" : "left-0.5 bg-faint")} />
    </button>
  );
}

export function PriceForm({ id, price }: { id: number; price: number }) {
  const [state, action] = useActionState(setServicePrice, undefined);
  return (
    <form action={action} className="flex items-center justify-end gap-2">
      <input type="hidden" name="id" value={id} />
      <input
        name="price" type="number" step="0.01" defaultValue={(price / 100).toFixed(2)}
        className={cn(
          "h-9 w-28 rounded-xl border bg-white/[0.02] px-3 text-right text-sm tabular-nums outline-none focus:border-gold/50",
          state?.error ? "border-danger/50" : state?.ok ? "border-success/40" : "border-line",
        )}
      />
      <Submit size="sm" variant="outline">Save</Submit>
    </form>
  );
}
