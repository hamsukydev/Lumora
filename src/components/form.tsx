"use client";

import { useFormStatus } from "react-dom";
import { Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { btn } from "./ui";

export function Submit({
  children, variant = "gold", size = "md", className,
}: { children: React.ReactNode; variant?: "gold" | "outline" | "ghost" | "danger"; size?: "sm" | "md" | "lg"; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={btn(variant, size, className)}>
      {pending && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export function FormMessage({ state }: { state?: { error?: string; ok?: string } }) {
  if (!state?.error && !state?.ok) return null;
  const ok = !!state.ok;
  return (
    <div
      className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm ${
        ok ? "border-success/25 bg-success/5 text-success" : "border-danger/25 bg-danger/5 text-danger"
      }`}
    >
      {ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
      <span>{state.ok || state.error}</span>
    </div>
  );
}
