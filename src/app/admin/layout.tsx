import { requireAdmin } from "@/lib/auth";
import { Shell, type NavItem } from "@/components/shell";

// Admin data must always be live, never served from a cache.
export const dynamic = "force-dynamic";

const nav: NavItem[] = [
  { href: "/admin", label: "Overview", icon: "LayoutGrid" },
  { href: "/admin/services", label: "Services", icon: "Boxes" },
  { href: "/admin/orders", label: "Orders", icon: "ListOrdered" },
  { href: "/admin/payments", label: "Payments", icon: "Wallet" },
  { href: "/admin/users", label: "Customers", icon: "Users" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return (
    <Shell area="admin" nav={nav} user={{ name: user.name, email: user.email }} isAdmin>
      {children}
    </Shell>
  );
}
