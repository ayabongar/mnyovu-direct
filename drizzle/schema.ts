import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const businessSettings = mysqlTable("business_settings", {
  id: int("id").autoincrement().primaryKey(),
  businessName: varchar("businessName", { length: 160 }).notNull(),
  address: text("address").notNull(),
  phone: varchar("phone", { length: 32 }),
  logoUrl: text("logoUrl"),
  openingHours: text("openingHours"),
  acceptingOrders: int("acceptingOrders").default(1).notNull(),
  currency: varchar("currency", { length: 3 }).default("ZAR").notNull(),
  serviceAreaConfig: text("serviceAreaConfig"),
  deliveryFeeRules: text("deliveryFeeRules"),
  minimumOrderCents: int("minimumOrderCents").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const menuCategories = mysqlTable("menu_categories", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  displayOrder: int("displayOrder").default(0).notNull(),
  active: int("active").default(1).notNull(),
});

export const menuProducts = mysqlTable("menu_products", {
  id: int("id").autoincrement().primaryKey(),
  categoryId: int("categoryId").notNull(),
  name: varchar("name", { length: 160 }).notNull(),
  description: text("description"),
  priceCents: int("priceCents").notNull(),
  imageUrl: text("imageUrl"),
  active: int("active").default(1).notNull(),
  available: int("available").default(1).notNull(),
  displayOrder: int("displayOrder").default(0).notNull(),
  dietaryMetadata: text("dietaryMetadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const customers = mysqlTable("customers", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  mobile: varchar("mobile", { length: 32 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const orders = mysqlTable("orders", {
  id: int("id").autoincrement().primaryKey(),
  publicReference: varchar("publicReference", { length: 40 }).notNull().unique(),
  capabilityTokenHash: varchar("capabilityTokenHash", { length: 128 }).notNull(),
  customerId: int("customerId"),
  customerName: varchar("customerName", { length: 160 }).notNull(),
  customerMobile: varchar("customerMobile", { length: 32 }).notNull(),
  fulfilmentType: mysqlEnum("fulfilmentType", ["delivery", "collection"]).notNull(),
  address: text("address"),
  area: varchar("area", { length: 160 }),
  landmark: varchar("landmark", { length: 160 }),
  notes: text("notes"),
  subtotalCents: int("subtotalCents").notNull(),
  deliveryFeeCents: int("deliveryFeeCents").notNull(),
  totalCents: int("totalCents").notNull(),
  orderStatus: mysqlEnum("orderStatus", ["NEW", "ACCEPTED", "PREPARING", "READY", "ASSIGNED", "COLLECTED", "DELIVERED", "COMPLETED", "REJECTED", "CANCELLED", "DELIVERY_FAILED", "READY_FOR_COLLECTION"]).default("NEW").notNull(),
  paymentStatus: mysqlEnum("paymentStatus", ["NOT_REQUIRED", "PENDING", "AWAITING_VERIFICATION", "PAID", "FAILED", "REFUNDED", "CASH_DUE", "CASH_RECEIVED"]).default("PENDING").notNull(),
  idempotencyKey: varchar("idempotencyKey", { length: 128 }).notNull().unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  acceptedAt: timestamp("acceptedAt"),
  preparingAt: timestamp("preparingAt"),
  readyAt: timestamp("readyAt"),
  collectedAt: timestamp("collectedAt"),
  deliveredAt: timestamp("deliveredAt"),
  rejectedAt: timestamp("rejectedAt"),
});

export const orderItems = mysqlTable("order_items", {
  id: int("id").autoincrement().primaryKey(),
  orderId: int("orderId").notNull(),
  productId: int("productId"),
  productNameSnapshot: varchar("productNameSnapshot", { length: 160 }).notNull(),
  unitPriceCentsSnapshot: int("unitPriceCentsSnapshot").notNull(),
  quantity: int("quantity").notNull(),
  lineTotalCents: int("lineTotalCents").notNull(),
  selectedOptionsSnapshot: text("selectedOptionsSnapshot"),
});

export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  orderId: int("orderId").notNull(),
  method: mysqlEnum("method", ["cash", "eft", "card"]).notNull(),
  provider: varchar("provider", { length: 80 }),
  providerReference: varchar("providerReference", { length: 160 }),
  amountCents: int("amountCents").notNull(),
  status: mysqlEnum("status", ["PENDING", "AWAITING_VERIFICATION", "PAID", "FAILED", "REFUNDED", "CASH_DUE", "CASH_RECEIVED"]).notNull(),
  verifiedBy: int("verifiedBy"),
  verifiedAt: timestamp("verifiedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const riders = mysqlTable("riders", {
  id: int("id").autoincrement().primaryKey(),
  displayName: varchar("displayName", { length: 100 }).notNull(),
  authUserId: int("authUserId"),
  active: int("active").default(1).notNull(),
});

export const deliveryAssignments = mysqlTable("delivery_assignments", {
  id: int("id").autoincrement().primaryKey(),
  // One current assignment row per order; reassignment updates this row in a transaction.
  orderId: int("orderId").notNull().unique(),
  riderId: int("riderId").notNull(),
  assignedBy: int("assignedBy").notNull(),
  assignedAt: timestamp("assignedAt").defaultNow().notNull(),
  collectedAt: timestamp("collectedAt"),
  deliveredAt: timestamp("deliveredAt"),
  failureReason: text("failureReason"),
  status: mysqlEnum("status", ["ASSIGNED", "COLLECTED", "DELIVERED", "DELIVERY_FAILED"]).default("ASSIGNED").notNull(),
});

export const deliveryAreas = mysqlTable("delivery_areas", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 140 }).notNull(),
  active: int("active").default(1).notNull(),
  boundaryConfig: text("boundaryConfig"),
  feeCents: int("feeCents").notNull(),
  estimatedMinutes: int("estimatedMinutes"),
  sortOrder: int("sortOrder").default(0).notNull(),
});

export const orderEvents = mysqlTable("order_events", {
  id: int("id").autoincrement().primaryKey(),
  orderId: int("orderId").notNull(),
  actorUserId: int("actorUserId"),
  eventType: varchar("eventType", { length: 80 }).notNull(),
  oldValue: text("oldValue"),
  newValue: text("newValue"),
  reason: text("reason"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type MenuProduct = typeof menuProducts.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type Payment = typeof payments.$inferSelect;
