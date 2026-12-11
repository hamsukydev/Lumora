"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid, PlusCircle, ListOrdered, Wallet, Tags, Shield, LogOut, Users, Boxes, Settings2,
} from "lucide-react";
import { cn, Logo } from "./ui";
import { logout } from "@/app/actions/auth";

const icons = { LayoutGrid, PlusCircle, ListOrdered, Wallet, Tags, Shield, Users, Boxes, Settings2 };
export type NavItem = { href: string; label: string; icon: keyof typeof icons };

export function Shell({
  nav, user, children, isAdmin, area,
}: {
  nav: NavItem[];
  user: { name: string; email: string };
  isAdmin?: boolean;
  area: "user" | "admin";
  children: React.ReactNode;
}) {
  const path = usePathname();
  const isActive = (href: string) => (href === "/dashboard" || href === "/admin" ? path === href : path.startsWith(href));

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[272px_1fr]">
      {/* Sidebar */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-surface/50 px-5 py-7 lg:flex">
        <Logo className="px-2" />
        {area === "admin" && (
          <span className="mx-2 mt-4 w-fit rounded-full border border-gold/30 bg-gold/5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-gold">Admin</span>
        )}
        <nav className="mt-10 flex flex-col gap-1">
          {nav.map((n) => {
            const Icon = icons[n.icon];
            const active = isActive(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "group relative flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition",
                  active ? "bg-white/[0.05] text-cream" : "text-muted hover:bg-white/[0.03] hover:text-cream",
                )}
              >
                {active && <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-gold" />}
                <Icon className={cn("h-[18px] w-[18px]", active ? "text-gold" : "text-faint group-hover:text-muted")} />
                {n.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-3">
          {isAdmin && (
            <Link
              href={area === "admin" ? "/dashboard" : "/admin"}
              className="flex items-center gap-3 rounded-2xl border border-line px-4 py-3 text-sm text-muted transition hover:border-gold/30 hover:text-cream"
            >
              <Shield className="h-4 w-4 text-gold" /> {area === "admin" ? "User dashboard" : "Admin panel"}
            </Link>
          )}
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-ink/40 p-3">
            <div className="grid h-10 w-10 place-items-center rounded-full bg-gold-gradient font-display text-lg text-ink">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-xs text-faint">{user.email}</p>
            </div>
            <form action={logout}>
              <button className="rounded-full p-2 text-faint transition hover:bg-white/5 hover:text-cream" title="Sign out">
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-ink/75 px-5 py-4 backdrop-blur-xl lg:px-10">
          <div className="lg:hidden"><Logo /></div>
          <div className="hidden text-sm text-faint lg:block">
            {area === "admin" ? "Admin console" : `Welcome back, ${user.name.split(" ")[0]}`}
          </div>
          <div className="flex items-center gap-2">
            <form action={logout} className="lg:hidden">
              <button className="rounded-full p-2 text-faint hover:text-cream" title="Sign out"><LogOut className="h-4 w-4" /></button>
            </form>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-5 pb-32 pt-10 lg:px-10 lg:pb-16">{children}</main>

        {/* Mobile bottom nav */}
        <nav className="fixed inset-x-3 bottom-3 z-40 flex justify-around rounded-3xl border border-line bg-surface/90 p-2 backdrop-blur-xl lg:hidden">
          {nav.slice(0, 5).map((n) => {
            const Icon = icons[n.icon];
            const active = isActive(n.href);
            return (
              <Link key={n.href} href={n.href} className={cn("flex flex-1 flex-col items-center gap-1 rounded-2xl py-2 text-[10px] font-medium", active ? "text-gold" : "text-faint")}>
                <Icon className="h-5 w-5" />
                {n.label.split(" ")[0]}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
