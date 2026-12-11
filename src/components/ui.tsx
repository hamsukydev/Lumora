import Link from "next/link";
import clsx from "clsx";
import type { OrderStatus } from "@/db/schema";

export const cn = clsx;

type BtnVariant = "gold" | "outline" | "ghost" | "danger";

const btnBase =
  "inline-flex items-center justify-center gap-2 rounded-full text-sm font-semibold tracking-tight transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60";
const btnVariants: Record<BtnVariant, string> = {
  gold: "bg-gold-gradient text-ink shadow-[0_8px_30px_-8px_rgba(217,183,122,0.55)] hover:shadow-[0_10px_40px_-6px_rgba(217,183,122,0.7)] hover:-translate-y-px",
  outline: "border border-line-strong text-cream hover:border-gold/50 hover:bg-white/[0.03]",
  ghost: "text-muted hover:text-cream hover:bg-white/[0.04]",
  danger: "border border-danger/30 text-danger hover:bg-danger/10",
};
const btnSizes = { sm: "h-9 px-4", md: "h-11 px-6", lg: "h-13 px-8 text-[15px]" };

export function btn(variant: BtnVariant = "gold", size: keyof typeof btnSizes = "md", className?: string) {
  return cn(btnBase, btnVariants[variant], btnSizes[size], className);
}

export function ButtonLink({
  href, variant = "gold", size = "md", className, children,
}: { href: string; variant?: BtnVariant; size?: keyof typeof btnSizes; className?: string; children: React.ReactNode }) {
  return <Link href={href} className={btn(variant, size, className)}>{children}</Link>;
}

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("rounded-3xl border border-line bg-surface/80", className)}>{children}</div>;
}

export function Label({ children, htmlFor }: { children: React.ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
      {children}
    </label>
  );
}

export const inputCls =
  "w-full h-12 rounded-2xl border border-line bg-white/[0.025] px-4 text-[15px] text-cream placeholder:text-faint outline-none transition focus:border-gold/50 focus:bg-white/[0.04] focus:ring-4 focus:ring-gold/10";

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(inputCls, props.className)} />;
}

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold", className)}>
      <span className="h-px w-6 bg-gold/60" />
      {children}
    </span>
  );
}

const statusStyles: Record<OrderStatus, string> = {
  PENDING: "text-muted border-line-strong",
  PROCESSING: "text-info border-info/30 bg-info/5",
  IN_PROGRESS: "text-warn border-warn/30 bg-warn/5",
  COMPLETED: "text-success border-success/30 bg-success/5",
  PARTIAL: "text-gold border-gold/30 bg-gold/5",
  CANCELED: "text-danger border-danger/30 bg-danger/5",
  REFUNDED: "text-muted border-line-strong",
  FAILED: "text-danger border-danger/30 bg-danger/5",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold", statusStyles[status])}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status === "PENDING" ? "Awaiting payment" : status.replace("_", " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase())}
    </span>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-2.5", className)}>
      <span className="relative grid h-8 w-8 place-items-center rounded-full bg-gold-gradient shadow-[0_0_24px_-4px_rgba(217,183,122,0.6)]">
        <span className="h-3 w-3 rounded-full bg-ink" />
        <span className="absolute h-1.5 w-1.5 translate-x-[5px] -translate-y-[5px] rounded-full bg-gold-soft" />
      </span>
      <span className="font-display text-[26px] leading-none tracking-tight">Lumora</span>
    </Link>
  );
}

const platformMarks: Record<string, string> = {
  Instagram: "IG", TikTok: "TT", YouTube: "YT", Facebook: "FB", "X (Twitter)": "X",
  Telegram: "TG", WhatsApp: "WA", Spotify: "SP", Other: "··",
};

export function PlatformMark({ platform, active }: { platform: string; active?: boolean }) {
  return (
    <span
      className={cn(
        "grid h-9 w-9 shrink-0 place-items-center rounded-xl border text-[11px] font-bold tracking-wide",
        active ? "border-gold/50 bg-gold/10 text-gold" : "border-line bg-white/[0.03] text-muted",
      )}
    >
      {platformMarks[platform] ?? platform.slice(0, 2).toUpperCase()}
    </span>
  );
}

export function Empty({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-4 h-12 w-12 rounded-full border border-gold/30 bg-gold/5" />
      <p className="font-display text-2xl">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <Eyebrow className="mb-3">{eyebrow}</Eyebrow>}
        <h1 className="font-display text-4xl leading-tight md:text-5xl">{title}</h1>
      </div>
      {children}
    </div>
  );
}
