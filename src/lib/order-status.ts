export type OrderStatus =
	| "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED"
	| "CANCELLED" | "REJECTED" | "RETURN_REQUESTED"
	| "RETURNED" | "RETURN_REJECTED";

export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
	PENDING: ["CONFIRMED", "REJECTED", "CANCELLED"],
	CONFIRMED: ["SHIPPED", "REJECTED", "CANCELLED"],
	SHIPPED: ["DELIVERED"],
	DELIVERED: ["RETURN_REQUESTED"],
	CANCELLED: [],
	REJECTED: [],
	RETURN_REQUESTED: ["RETURNED", "RETURN_REJECTED"],
	RETURNED: [],
	RETURN_REJECTED: [],
};

export function canTransition(from: OrderStatus, to: OrderStatus) {
	return ORDER_TRANSITIONS[from]?.includes(to) ?? false;
}
