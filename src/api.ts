import { Order, PlacedOrder, Product } from "./types";

/** Get all products (nginx forwards /products to product-service). */
export async function fetchProducts(): Promise<Product[]> {
  const response = await fetch("/products");
  if (!response.ok)
    throw new Error(`Failed to load products (${response.status})`);
  return response.json();
}

/** Send an order (nginx forwards /order to order-service) and return the saved order. */
export async function submitOrder(order: Order): Promise<PlacedOrder> {
  const response = await fetch("/order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(order),
  });
  if (!response.ok) throw new Error(`Order failed (${response.status})`);
  return response.json();
}

/** Get the latest status of one order (pending -> processing -> fulfilled). */
export async function fetchOrder(id: string): Promise<PlacedOrder> {
  const response = await fetch(`/order/${id}`);
  if (!response.ok)
    throw new Error(`Failed to load order (${response.status})`);
  return response.json();
}

/** Format a number as Canadian dollars, e.g. $1,299.99 */
export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
  }).format(amount);
}
