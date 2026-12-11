import { Logo } from "@/components/ui";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden border-r border-line bg-surface lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(217,183,122,0.22),transparent_55%)]" />
        <div className="grain absolute inset-0" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Logo />
          <div>
            <p className="font-display text-6xl leading-[1.02]">
              Quiet tools for <br /><em className="text-gold-gradient">loud</em> results.
            </p>
            <p className="mt-6 max-w-sm text-muted">Pay in naira per order, instant delivery and automatic refunds — everything you need to grow, nothing you don't.</p>
          </div>
          <p className="text-xs text-faint">Payments secured by Paystack</p>
        </div>
      </div>
      <div className="flex flex-col px-6 py-8">
        <div className="lg:hidden"><Logo /></div>
        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-sm animate-rise">{children}</div>
        </div>
      </div>
    </div>
  );
}
