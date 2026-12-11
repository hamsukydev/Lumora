import { asc, eq } from "drizzle-orm";
import { db, services } from "@/db";
import { requireUser } from "@/lib/auth";
import { PageHeader } from "@/components/ui";
import { OrderForm } from "./order-form";

export const metadata = { title: "New order" };

export default async function NewOrder({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const [user, { service }] = await Promise.all([requireUser(), searchParams]);
  const list = await db
    .select({
      id: services.id, name: services.name, category: services.category, platform: services.platform,
      price: services.price, min: services.min, max: services.max, refill: services.refill, description: services.description,
    })
    .from(services)
    .where(eq(services.active, true))
    .orderBy(asc(services.category), asc(services.price));

  return (
    <div className="animate-rise">
      <PageHeader eyebrow="Place an order" title="What are we growing today?" />
      <OrderForm services={list} initialServiceId={service ? Number(service) : undefined} />
    </div>
  );
}
