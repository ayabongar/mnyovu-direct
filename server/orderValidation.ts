import { z } from "zod";

export const OrderStatusSchema = z.enum([
  "NEW",
  "ACCEPTED",
  "PREPARING",
  "READY",
  "ASSIGNED",
  "COLLECTED",
  "DELIVERED",
  "DELIVERY_FAILED",
  "READY_FOR_COLLECTION",
  "COMPLETED",
  "REJECTED",
  "CANCELLED",
]);

export type OrderStatus = z.infer<typeof OrderStatusSchema>;

export const CreateOrderInputSchema = z.object({
  idempotencyKey: z.string().trim().min(16).max(128),
  customerName: z.string().trim().min(2).max(160),
  customerMobile: z.string().trim().regex(/^0[0-9]{9}$/, "Use a valid South African mobile number"),
  fulfilmentType: z.enum(["delivery", "collection"]),
  address: z.string().trim().max(500).optional(),
  area: z.string().trim().max(160).optional(),
  landmark: z.string().trim().max(160).optional(),
  notes: z.string().trim().max(1000).optional(),
  paymentMethod: z.enum(["cash", "eft", "card"]),
  // Product prices are intentionally absent: the server must load current menu prices.
  items: z.array(z.object({ productId: z.number().int().positive(), quantity: z.number().int().min(1).max(20) })).min(1).max(50),
});

export type CreateOrderInput = z.infer<typeof CreateOrderInputSchema>;

export const TransitionInputSchema = z.object({
  orderId: z.number().int().positive(),
  from: OrderStatusSchema,
  to: OrderStatusSchema,
  reason: z.string().trim().max(1000).optional(),
});

export const AuditEventInputSchema = z.object({
  orderId: z.number().int().positive(),
  eventType: z.string().trim().min(2).max(80),
  oldValue: z.string().max(4000).optional(),
  newValue: z.string().max(4000).optional(),
  reason: z.string().trim().max(1000).optional(),
});

export type PriceRow = { productId: number; priceCents: number; name: string; available: boolean };

export function calculateOrderTotals(
  items: CreateOrderInput["items"],
  catalog: PriceRow[],
  fulfilmentType: CreateOrderInput["fulfilmentType"],
  deliveryFeeCents: number,
) {
  const snapshots = items.map((item) => {
    const product = catalog.find((candidate) => candidate.productId === item.productId);
    if (!product || !product.available) throw new Error(`Product ${item.productId} is unavailable`);
    const lineTotalCents = product.priceCents * item.quantity;
    return { productId: product.productId, productNameSnapshot: product.name, unitPriceCentsSnapshot: product.priceCents, quantity: item.quantity, lineTotalCents };
  });
  const subtotalCents = snapshots.reduce((sum, item) => sum + item.lineTotalCents, 0);
  const resolvedDeliveryFeeCents = fulfilmentType === "delivery" ? deliveryFeeCents : 0;
  return { snapshots, subtotalCents, deliveryFeeCents: resolvedDeliveryFeeCents, totalCents: subtotalCents + resolvedDeliveryFeeCents };
}

export function validateCreateOrderInput(input: CreateOrderInput) {
  if (input.fulfilmentType === "delivery") {
    if (!input.address || !input.area || !input.landmark) throw new Error("Delivery requires address, area, and landmark");
    if (input.area !== "Johannesburg Central") throw new Error("Delivery is limited to the configured Johannesburg Central area");
  }
  if (input.fulfilmentType === "collection" && input.paymentMethod === "card") {
    // Card remains allowed for collection; this branch documents the intentional rule boundary.
  }
  return input;
}

const transitions: Record<OrderStatus, OrderStatus[]> = {
  NEW: ["ACCEPTED", "REJECTED", "CANCELLED"],
  ACCEPTED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY", "CANCELLED"],
  READY: ["ASSIGNED", "READY_FOR_COLLECTION"],
  ASSIGNED: ["COLLECTED", "DELIVERY_FAILED"],
  COLLECTED: ["DELIVERED", "DELIVERY_FAILED"],
  DELIVERED: [],
  DELIVERY_FAILED: [],
  READY_FOR_COLLECTION: ["COMPLETED"],
  COMPLETED: [],
  REJECTED: [],
  CANCELLED: [],
};

export function assertValidTransition(from: OrderStatus, to: OrderStatus, reason?: string) {
  if (!transitions[from].includes(to)) throw new Error(`Invalid order transition: ${from} -> ${to}`);
  if (["REJECTED", "CANCELLED", "DELIVERY_FAILED"].includes(to) && !reason?.trim()) throw new Error(`${to} requires a reason`);
  return true;
}

export function assertRiderAssignmentAllowed(fulfilmentType: "delivery" | "collection", currentStatus: OrderStatus) {
  if (fulfilmentType !== "delivery") throw new Error("Collection orders cannot receive a rider assignment");
  if (currentStatus !== "READY") throw new Error("Only READY delivery orders can be assigned");
}
