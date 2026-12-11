import {
  pgTable, pgEnum, text, integer, serial, boolean, timestamp, doublePrecision, index, uniqueIndex,
} from "drizzle-orm/pg-core";
import { createId } from "@/lib/id";

// All money is stored in KOBO (integer) to avoid float errors.

export const roleEnum = pgEnum("role", ["USER", "ADMIN"]);
export const orderStatusEnum = pgEnum("order_status", [
  "PENDING", "PROCESSING", "IN_PROGRESS", "COMPLETED", "PARTIAL", "CANCELED", "REFUNDED", "FAILED",
]);
export const txTypeEnum = pgEnum("tx_type", ["CREDIT", "DEBIT", "REFUND"]);
export const txStatusEnum = pgEnum("tx_status", ["PENDING", "SUCCESS", "FAILED"]);

export const users = pgTable("users", {
  id: text("id").primaryKey().$defaultFn(createId),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull().default("USER"),
  balance: integer("balance").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const services = pgTable(
  "services",
  {
    id: serial("id").primaryKey(),
    providerServiceId: integer("provider_service_id").notNull(),
    name: text("name").notNull(),
    category: text("category").notNull(),
    platform: text("platform").notNull(),
    type: text("type").notNull().default("Default"),
    providerRate: doublePrecision("provider_rate").notNull(), // supplier price / 1000
    price: integer("price").notNull(), // our price / 1000, kobo
    min: integer("min").notNull(),
    max: integer("max").notNull(),
    refill: boolean("refill").notNull().default(false),
    cancel: boolean("cancel").notNull().default(false),
    active: boolean("active").notNull().default(true),
    priceLocked: boolean("price_locked").notNull().default(false), // admin set a custom price
    description: text("description"),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("services_provider_idx").on(t.providerServiceId), index("services_platform_idx").on(t.platform, t.active)],
);

export const orders = pgTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id),
    serviceId: integer("service_id").notNull().references(() => services.id),
    link: text("link").notNull(),
    quantity: integer("quantity").notNull(),
    charge: integer("charge").notNull(),
    providerOrderId: integer("provider_order_id"),
    status: orderStatusEnum("status").notNull().default("PENDING"),
    startCount: integer("start_count"),
    remains: integer("remains"),
    refunded: boolean("refunded").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("orders_user_idx").on(t.userId, t.createdAt), index("orders_status_idx").on(t.status)],
);

export const transactions = pgTable(
  "transactions",
  {
    id: text("id").primaryKey().$defaultFn(createId),
    userId: text("user_id").notNull().references(() => users.id),
    type: txTypeEnum("type").notNull(),
    status: txStatusEnum("status").notNull().default("SUCCESS"),
    amount: integer("amount").notNull(),
    reference: text("reference").notNull().unique(),
    description: text("description").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("tx_user_idx").on(t.userId, t.createdAt)],
);

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export type User = typeof users.$inferSelect;
export type Service = typeof services.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
export type OrderStatus = (typeof orderStatusEnum.enumValues)[number];
