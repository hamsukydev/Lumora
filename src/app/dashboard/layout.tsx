import { requireUser } from "@/lib/auth";
import { Shell, type NavItem } from "@/components/shell";

const nav: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: "LayoutGrid" },
  { href: "/dashboard/new-order", label: "New order", icon: "PlusCircle" },
  { href: "/dashboard/orders", label: "Orders", icon: "ListOrdered" },
  { href: "/dashboard/services", label: "Services", icon: "Tags" },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <Shell area="user" nav={nav} user={{ name: user.name, email: user.email }} isAdmin={user.role === "ADMIN"}>
      {children}
    </Shell>
  );
}
