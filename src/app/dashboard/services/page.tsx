import { asc, eq } from "drizzle-orm";
import { db, services } from "@/db";
import { PageHeader } from "@/components/ui";
import { ServiceBrowser } from "./browser";

export const metadata = { title: "Services" };

export default async function ServicesPage() {
  const list = await db
    .select({
      id: services.id, name: services.name, category: services.category, platform: services.platform,
      price: services.price, min: services.min, max: services.max, refill: services.refill,
    })
    .from(services)
    .where(eq(services.active, true))
    .orderBy(asc(services.platform), asc(services.category), asc(services.price));

  return (
    <div className="animate-rise">
      <PageHeader eyebrow="Price list" title="Every service, one page" />
      <ServiceBrowser services={list} />
    </div>
  );
}
