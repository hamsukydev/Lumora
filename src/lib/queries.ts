import "server-only";
import { and, desc, eq, type SQL } from "drizzle-orm";
import { db, orders, services, users } from "@/db";

export async function orderRows(where?: SQL, limit = 50, offset = 0) {
  return db
    .select({
      id: orders.id,
      link: orders.link,
      quantity: orders.quantity,
      charge: orders.charge,
      status: orders.status,
      startCount: orders.startCount,
      remains: orders.remains,
      createdAt: orders.createdAt,
      serviceName: services.name,
      platform: services.platform,
      userEmail: users.email,
    })
    .from(orders)
    .innerJoin(services, eq(orders.serviceId, services.id))
    .innerJoin(users, eq(orders.userId, users.id))
    .where(where ?? and())
    .orderBy(desc(orders.createdAt))
    .limit(limit)
    .offset(offset);
}
