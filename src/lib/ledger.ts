import "server-only";
import { and, eq, sql, inArray, isNull, like, lt } from "drizzle-orm";
import { db, users, orders, transactions, services, settings } from "@/db";
import { provider, mapStatus } from "./provider";
import { chargeFor, detectPlatform } from "./format";
import { reference } from "./id";
import { refundPayment } from "./paystack";
import { isLowQualityService } from "./links";

/* ---------------- Settings ---------------- */

export async function getSettings() {
  const rows = await db.select().from(settings);
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return {
    fxRate: Number(map.fx_rate ?? 1600),
    markupPercent: Number(map.markup_percent ?? 150),
  };
}

export function sellPrice(providerRate: number, fxRate: number, markupPercent: number) {
  // providerRate is per 1000 in supplier currency (usually USD) -> kobo
  return Math.ceil(providerRate * fxRate * (1 + markupPercent / 100) * 100);
}

/* ---------------- Orders (pay per order via Paystack) ---------------- */

export class OrderError extends Error {}

/** Smallest order we accept, in kobo. Keeps Paystack fees from eating tiny orders. */
export const MIN_ORDER_KOBO = 500_00;

/** Payment references embed the order id: pay_<orderId>_<time>_<random>. */
const paymentRef = (orderId: number) => reference(`pay_${orderId}`);
const orderIdFromRef = (ref: string) => {
  const m = /^pay_(\d+)_/.exec(ref);
  return m ? Number(m[1]) : null;
};

/** Creates an unpaid order plus a pending payment record. The customer then pays on Paystack. */
export async function createPendingOrder(userId: string, serviceId: number, link: string, quantity: number) {
  const service = await db.query.services.findFirst({ where: and(eq(services.id, serviceId), eq(services.active, true)) });
  if (!service) throw new OrderError("This service is not available.");
  if (quantity < service.min || quantity > service.max) {
    throw new OrderError(`Quantity must be between ${service.min.toLocaleString()} and ${service.max.toLocaleString()}.`);
  }
  const charge = chargeFor(service.price, quantity);
  if (charge < MIN_ORDER_KOBO) throw new OrderError(`Minimum order is ₦${MIN_ORDER_KOBO / 100}. Increase the quantity.`);

  return db.transaction(async (tx) => {
    const [order] = await tx.insert(orders).values({ userId, serviceId, link, quantity, charge }).returning();
    const ref = paymentRef(order.id);
    await tx.insert(transactions).values({
      userId, type: "DEBIT", status: "PENDING", amount: charge, reference: ref,
      description: `Order #${order.id} · ${service.name} · Paystack`,
    });
    return { order, reference: ref };
  });
}

/** Marks an order's payment as failed, e.g. if Paystack checkout could not start. */
export async function cancelPendingOrder(ref: string) {
  const orderId = orderIdFromRef(ref);
  await db.update(transactions).set({ status: "FAILED" }).where(and(eq(transactions.reference, ref), eq(transactions.status, "PENDING")));
  if (orderId) await db.update(orders).set({ status: "FAILED", updatedAt: new Date() }).where(and(eq(orders.id, orderId), eq(orders.status, "PENDING")));
}

/**
 * Idempotent: called by the webhook and the callback page. Marks the payment paid exactly once,
 * then sends the order to the supplier. Returns true if the payment is (or already was) confirmed.
 */
export async function confirmOrderPayment(ref: string, paidKobo: number) {
  const orderId = orderIdFromRef(ref);
  if (!orderId) return false;
  const result = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(transactions)
      .set({ status: "SUCCESS" })
      .where(and(eq(transactions.reference, ref), eq(transactions.status, "PENDING")))
      .returning();
    if (!row) {
      const existing = await tx.query.transactions.findFirst({ where: eq(transactions.reference, ref) });
      return existing?.status === "SUCCESS" ? "already" : "unknown";
    }
    if (paidKobo < row.amount) {
      await tx.update(transactions).set({ status: "FAILED", description: `${row.description} · amount mismatch` }).where(eq(transactions.id, row.id));
      await tx.update(orders).set({ status: "FAILED", updatedAt: new Date() }).where(eq(orders.id, orderId));
      return "mismatch";
    }
    return "paid";
  });
  if (result === "paid") await submitOrder(orderId);
  return result === "paid" || result === "already";
}

/** Sends a paid order to the supplier exactly once. Refunds the customer if the supplier rejects it. */
export async function submitOrder(orderId: number) {
  const [order] = await db
    .update(orders)
    .set({ status: "PROCESSING", updatedAt: new Date() })
    .where(and(eq(orders.id, orderId), eq(orders.status, "PENDING"), isNull(orders.providerOrderId)))
    .returning();
  if (!order) return; // already submitted
  const service = await db.query.services.findFirst({ where: eq(services.id, order.serviceId) });
  try {
    if (!service) throw new Error("Service missing");
    const res = await provider.addOrder(service.providerServiceId, order.link, order.quantity);
    await db.update(orders).set({ providerOrderId: res.order, updatedAt: new Date() }).where(eq(orders.id, order.id));
  } catch (e) {
    console.error(`Supplier rejected order #${order.id}:`, e);
    await db.update(orders).set({ status: "FAILED", updatedAt: new Date() }).where(eq(orders.id, order.id));
    await refundOrder(order.id, order.charge, "Supplier rejected the order");
  }
}

/** Refunds once per order (guarded by the `refunded` flag), back to the customer through Paystack. */
export async function refundOrder(orderId: number, amount: number, reason: string) {
  if (amount <= 0) return;
  const [o] = await db
    .update(orders)
    .set({ refunded: true })
    .where(and(eq(orders.id, orderId), eq(orders.refunded, false)))
    .returning();
  if (!o) return;
  const payment = await db.query.transactions.findFirst({
    where: and(like(transactions.reference, `pay\\_${orderId}\\_%`), eq(transactions.status, "SUCCESS")),
  });
  if (!payment) {
    await db.update(orders).set({ refunded: false }).where(eq(orders.id, orderId));
    console.error(`Refund for order #${orderId}: no successful payment found`);
    return;
  }
  try {
    await refundPayment(payment.reference, Math.min(amount, payment.amount));
  } catch (e) {
    // Leave it unrefunded so the next sync retries; the admin can also refund from the Paystack dashboard.
    await db.update(orders).set({ refunded: false }).where(eq(orders.id, orderId));
    console.error(`Paystack refund for order #${orderId} failed:`, e);
    return;
  }
  await db.insert(transactions).values({
    userId: o.userId, type: "REFUND", amount, reference: reference("rfd"),
    description: `Refund to card/bank · Order #${o.id} · ${reason}`,
  });
}

/** Pull latest statuses from the supplier. Call from cron. */
export async function syncOrders() {
  // Retry: paid orders that never reached the supplier, and refunds Paystack didn't accept yet.
  const paidJoin = and(like(transactions.reference, sql`'pay\\_' || ${orders.id} || '\\_%'`), eq(transactions.status, "SUCCESS"));
  const stuck = await db
    .select({ id: orders.id })
    .from(orders)
    .innerJoin(transactions, paidJoin)
    .where(and(eq(orders.status, "PENDING"), lt(orders.createdAt, new Date(Date.now() - 2 * 60_000))))
    .limit(50);
  for (const o of stuck) await submitOrder(o.id);

  const owed = await db
    .select({ id: orders.id, status: orders.status, charge: orders.charge, quantity: orders.quantity, remains: orders.remains })
    .from(orders)
    .innerJoin(transactions, paidJoin)
    .where(and(eq(orders.refunded, false), inArray(orders.status, ["FAILED", "CANCELED", "PARTIAL"])))
    .limit(50);
  for (const o of owed) {
    const amount = o.status === "PARTIAL" ? Math.floor((o.charge * (o.remains ?? 0)) / o.quantity) : o.charge;
    await refundOrder(o.id, amount, o.status === "PARTIAL" ? `${o.remains} undelivered` : "Order not delivered");
  }

  const open = await db
    .select()
    .from(orders)
    .where(inArray(orders.status, ["PROCESSING", "IN_PROGRESS"]))
    .limit(500);
  let updated = 0;
  const tracked = open.filter((o) => o.providerOrderId);

  for (let i = 0; i < tracked.length; i += 100) {
    const batch = tracked.slice(i, i + 100);
    if (!batch.length) continue;
    const res = await provider.statuses(batch.map((o) => o.providerOrderId!));

    for (const o of batch) {
      const s = res[String(o.providerOrderId)];
      const status = mapStatus(s?.status);
      if (!s || !status) continue;
      const remains = s.remains != null ? Number(s.remains) : null;
      const startCount = s.start_count != null ? Number(s.start_count) : null;

      await db.update(orders).set({ status, remains, startCount, updatedAt: new Date() }).where(eq(orders.id, o.id));
      updated++;

      if (status === "CANCELED") await refundOrder(o.id, o.charge, "Canceled by supplier");
      if (status === "PARTIAL" && remains && remains > 0) {
        await refundOrder(o.id, Math.floor((o.charge * remains) / o.quantity), `${remains} undelivered`);
      }
    }
  }
  return { checked: open.length, updated };
}

/* ---------------- Services sync ---------------- */

export async function syncServices() {
  const list = await provider.services();
  const { fxRate, markupPercent } = await getSettings();
  const INT_MAX = 2147483647;
  let count = 0;
  for (const s of list) {
    const rate = Number(s.rate);
    // price/min/max are int4 columns; skip the few very expensive or huge-limit services that would overflow
    const sell = sellPrice(rate, fxRate, markupPercent);
    if (sell > INT_MAX || Number(s.min) > INT_MAX || Number(s.max) > INT_MAX || Number(s.service) > INT_MAX) continue;
    const values = {
      providerServiceId: Number(s.service),
      name: s.name,
      category: s.category,
      platform: detectPlatform(` ${s.category} ${s.name} `),
      type: s.type || "Default",
      providerRate: rate,
      price: sell,
      min: Number(s.min),
      max: Number(s.max),
      refill: !!s.refill,
      cancel: !!s.cancel,
      description: s.description ?? null,
    };
    const insertValues = { ...values, active: !isLowQualityService(values.platform, values.name) };
    await db
      .insert(services)
      .values(insertValues)
      .onConflictDoUpdate({
        target: services.providerServiceId,
        set: {
          // name/category are not overwritten so admin renames survive re-syncs
          providerRate: rate, min: values.min, max: values.max,
          refill: values.refill, cancel: values.cancel, updatedAt: new Date(),
          // keep admin's custom price if locked
          price: sql`CASE WHEN ${services.priceLocked} THEN ${services.price} ELSE ${values.price} END`,
        },
      });
    count++;
  }
  return count;
}

/** Re-price all unlocked services after fx or markup changes. */
export async function repriceAll() {
  const { fxRate, markupPercent } = await getSettings();
  const factor = fxRate * (1 + markupPercent / 100) * 100;
  await db
    .update(services)
    .set({ price: sql`CEIL(${services.providerRate} * ${factor})::int` })
    .where(eq(services.priceLocked, false));
}
