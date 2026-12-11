import { asc, eq, sql } from "drizzle-orm";
import {
  ArrowRight, ArrowUpRight, Zap, Wallet, RotateCcw, Activity, ShieldCheck, MessageCircle, Plus, Link2, ListChecks, Sparkles,
} from "lucide-react";
import { db, services } from "@/db";
import { getUser } from "@/lib/auth";
import { naira } from "@/lib/format";
import { ButtonLink, Eyebrow, Logo, PlatformMark } from "@/components/ui";

export const dynamic = "force-dynamic";

async function startingPrices() {
  try {
    return await db
      .select({ platform: services.platform, from: sql<number>`min(${services.price})`.mapWith(Number) })
      .from(services)
      .where(eq(services.active, true))
      .groupBy(services.platform)
      .orderBy(asc(services.platform));
  } catch {
    return [];
  }
}

const platforms = ["TikTok", "Instagram", "YouTube", "Facebook", "X (Twitter)", "Telegram", "WhatsApp", "Spotify"];

const features = [
  { icon: Zap, title: "Starts in minutes", text: "Orders go to delivery the moment you pay. No waiting on a human to press a button." },
  { icon: Wallet, title: "Pay per order", text: "No wallet to top up. Pay for each order in naira by card, bank transfer or USSD through Paystack." },
  { icon: RotateCcw, title: "Automatic refunds", text: "If an order is canceled or only partly delivered, the difference is refunded to your card or bank automatically." },
  { icon: Activity, title: "Live tracking", text: "Watch every order move from processing to complete, with start counts and remaining amounts." },
  { icon: ShieldCheck, title: "No password needed", text: "We only ever ask for a public link. Your login details never leave your hands." },
  { icon: MessageCircle, title: "Real support", text: "Talk to a person on WhatsApp when something looks off. We answer, and we fix it." },
];

const steps = [
  { icon: Link2, title: "Paste your link", text: "Choose a service, paste the post or profile link and set the quantity." },
  { icon: Plus, title: "Pay with Paystack", text: "Pay for that order by card, bank transfer or USSD. Orders start from ₦500." },
  { icon: ListChecks, title: "Watch it grow", text: "Delivery starts automatically. Track progress from your dashboard." },
];

const faqs = [
  { q: "Do you need my password?", a: "Never. Every service works from a public link to your post or profile. Keep your account public while the order runs." },
  { q: "How fast does delivery start?", a: "Most services begin within minutes. Each service shows its own speed and limits before you order." },
  { q: "What happens if an order fails?", a: "If the order can't start, is canceled, or only partly completes, we refund the undelivered part to your card or bank automatically through Paystack." },
  { q: "How do refunds reach me?", a: "Refunds go back to the card or bank account you paid with. Paystack usually completes them within a few working days." },
  { q: "Are there risks I should know about?", a: "Social platforms set their own rules about paid engagement and can remove counts or limit reach. Read each platform's terms and use services at your own discretion." },
];

export default async function Home() {
  const [user, prices] = await Promise.all([getUser(), startingPrices()]);

  return (
    <div className="relative overflow-x-clip">
      {/* ambient light */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[720px] w-[1100px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(217,183,122,0.16),transparent)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[900px] bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_70%)]" />

      {/* Nav */}
      <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <Logo />
        <nav className="hidden items-center gap-9 text-sm text-muted md:flex">
          <a href="#how" className="transition hover:text-cream">How it works</a>
          <a href="#features" className="transition hover:text-cream">Why Lumora</a>
          <a href="#pricing" className="transition hover:text-cream">Pricing</a>
          <a href="#faq" className="transition hover:text-cream">FAQ</a>
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <ButtonLink href="/dashboard" size="sm">Dashboard <ArrowRight className="h-4 w-4" /></ButtonLink>
          ) : (
            <>
              <ButtonLink href="/login" variant="ghost" size="sm">Sign in</ButtonLink>
              <ButtonLink href="/register" size="sm">Get started</ButtonLink>
            </>
          )}
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto grid max-w-7xl items-center gap-16 px-6 pb-24 pt-12 lg:grid-cols-[1.1fr_0.9fr] lg:pt-20">
        <div className="animate-rise">
          <Eyebrow>Social growth, delivered</Eyebrow>
          <h1 className="mt-6 font-display text-[56px] leading-[0.98] tracking-tight sm:text-[76px] lg:text-[88px]">
            Momentum for <br className="hidden sm:block" />
            every <em className="text-gold-gradient pr-2">post</em> you publish.
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted">
            Views, likes and followers for TikTok, Instagram, YouTube and more. Fund in naira,
            paste a link, and watch delivery begin in minutes.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <ButtonLink href={user ? "/dashboard/new-order" : "/register"} size="lg">
              Start growing <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href="#pricing" variant="outline" size="lg">View pricing</ButtonLink>
          </div>
          <div className="mt-10 flex items-center gap-6 text-xs text-faint">
            <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-gold" /> No password required</span>
            <span className="flex items-center gap-2"><Wallet className="h-4 w-4 text-gold" /> Secured by Paystack</span>
          </div>
        </div>

        {/* Hero visual: illustrative order card */}
        <div className="relative animate-rise [animation-delay:150ms]">
          <div className="absolute -inset-6 rounded-[40px] bg-[radial-gradient(closest-side,rgba(217,183,122,0.18),transparent)] blur-2xl" />
          <div className="glass hairline-top relative rounded-[32px] p-7 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">New order</span>
              <span className="rounded-full border border-success/30 bg-success/5 px-2.5 py-1 text-[11px] font-semibold text-success">● Live</span>
            </div>
            <div className="mt-6 flex items-center gap-3">
              <PlatformMark platform="TikTok" active />
              <div>
                <p className="font-semibold">TikTok Views</p>
                <p className="text-xs text-muted">tiktok.com/@yourbrand/video/…</p>
              </div>
            </div>
            <div className="mt-7 rounded-2xl border border-line bg-black/20 p-5">
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-muted">Delivery</span>
                <span className="font-display text-3xl">10,000</span>
              </div>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/5">
                <div className="h-full animate-fill rounded-full bg-gold-gradient" />
              </div>
              <div className="mt-3 flex justify-between text-[11px] text-faint">
                <span>Started</span><span>In progress</span><span>Complete</span>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3 text-center">
              {[["Start", "< 5 min"], ["Speed", "Fast"], ["Refill", "30 days"]].map(([k, v]) => (
                <div key={k} className="rounded-2xl border border-line bg-white/[0.02] py-3">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-faint">{k}</p>
                  <p className="mt-1 text-sm font-semibold">{v}</p>
                </div>
              ))}
            </div>
            <p className="mt-5 text-center text-[11px] text-faint">Illustration</p>
          </div>
          <div className="glass absolute -bottom-6 -left-6 hidden items-center gap-3 rounded-2xl px-4 py-3 shadow-xl sm:flex">
            <Sparkles className="h-4 w-4 text-gold" />
            <span className="text-sm">Refunds are automatic</span>
          </div>
        </div>
      </section>

      {/* Platforms marquee */}
      <section className="relative border-y border-line bg-surface/40 py-6">
        <div className="flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_15%,black_85%,transparent)]">
          <div className="flex shrink-0 animate-marquee items-center gap-14 pr-14">
            {[...platforms, ...platforms].map((p, i) => (
              <span key={i} className="flex items-center gap-3 whitespace-nowrap font-display text-2xl text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-gold/70" /> {p}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-7xl px-6 py-28">
        <div className="max-w-2xl">
          <Eyebrow>How it works</Eyebrow>
          <h2 className="mt-5 font-display text-5xl leading-tight md:text-6xl">Three steps. <span className="text-muted">No guesswork.</span></h2>
        </div>
        <div className="mt-16 grid gap-5 md:grid-cols-3">
          {steps.map((s, i) => (
            <div key={s.title} className="group relative rounded-3xl border border-line bg-surface/60 p-8 transition hover:border-gold/30">
              <span className="font-display text-7xl text-white/[0.06] transition group-hover:text-gold/20">0{i + 1}</span>
              <s.icon className="mt-6 h-6 w-6 text-gold" />
              <h3 className="mt-4 text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative border-t border-line bg-surface/30 py-28">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <Eyebrow>Why Lumora</Eyebrow>
              <h2 className="mt-5 font-display text-5xl leading-tight md:text-6xl">Built like a bank. <br /><em className="text-gold-gradient">Feels</em> like magic.</h2>
              <p className="mt-6 max-w-md text-muted">Every naira is tracked on a ledger, every order is reconciled with our suppliers, and every shortfall is refunded without you asking.</p>
            </div>
            <div className="grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2">
              {features.map((f) => (
                <div key={f.title} className="bg-ink p-8 transition hover:bg-surface">
                  <f.icon className="h-5 w-5 text-gold" />
                  <h3 className="mt-5 font-semibold">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{f.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-7xl px-6 py-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <Eyebrow>Pricing</Eyebrow>
            <h2 className="mt-5 font-display text-5xl leading-tight md:text-6xl">Pay per thousand. <span className="text-muted">Nothing hidden.</span></h2>
          </div>
          <ButtonLink href={user ? "/dashboard/services" : "/register"} variant="outline">See every service <ArrowUpRight className="h-4 w-4" /></ButtonLink>
        </div>
        {prices.length > 0 ? (
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {prices.map((p) => (
              <div key={p.platform} className="rounded-3xl border border-line bg-surface/60 p-6 transition hover:-translate-y-1 hover:border-gold/30">
                <PlatformMark platform={p.platform} />
                <p className="mt-6 text-sm text-muted">{p.platform}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.18em] text-faint">from</p>
                <p className="font-display text-4xl">{naira(p.from)}</p>
                <p className="text-xs text-faint">per 1,000</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-10 text-muted">Live prices appear here once services are synced from the admin panel.</p>
        )}
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-line bg-surface/30 py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <Eyebrow>Questions</Eyebrow>
            <h2 className="mt-5 font-display text-5xl leading-tight md:text-6xl">Good to know.</h2>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {faqs.map((f) => (
              <details key={f.q} className="group py-6">
                <summary className="flex cursor-pointer items-center justify-between gap-6 text-lg font-medium">
                  {f.q}
                  <Plus className="faq-icon h-5 w-5 shrink-0 text-gold transition-transform" />
                </summary>
                <p className="mt-3 max-w-2xl leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-6 py-28">
        <div className="grain relative overflow-hidden rounded-[40px] border border-gold/20 bg-[radial-gradient(ellipse_at_top_right,rgba(217,183,122,0.22),transparent_60%),#101015] px-8 py-20 text-center md:px-16">
          <h2 className="font-display text-5xl leading-tight md:text-7xl">Your next post <em className="text-gold-gradient">deserves</em> an audience.</h2>
          <p className="mx-auto mt-6 max-w-xl text-muted">Create a free account in under a minute. Fund only when you're ready to order.</p>
          <div className="mt-10 flex justify-center">
            <ButtonLink href={user ? "/dashboard/new-order" : "/register"} size="lg">Create your account <ArrowRight className="h-4 w-4" /></ButtonLink>
          </div>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-6 py-10 text-sm text-faint">
          <Logo />
          <p>© {new Date().getFullYear()} Lumora. Not affiliated with any social media platform.</p>
        </div>
      </footer>
    </div>
  );
}
