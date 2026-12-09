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

// ---------- Clickstream events ----------

function randomId(): string {
  return Math.random().toString(36).slice(2, 10);
}

/** Read an id from browser storage, creating and saving it the first time. */
function storedId(
  storage: () => Storage,
  key: string,
  create: () => string,
): string {
  try {
    let id = storage().getItem(key);
    if (!id) {
      id = create();
      storage().setItem(key, id);
    }
    return id;
  } catch {
    return create();
  }
}

/** One id per browser (localStorage), shared with orders. */
export function getCustomerId(): string {
  return storedId(
    () => localStorage,
    "customerId",
    () => Math.floor(Math.random() * 10_000_000_000).toString(),
  );
}

/** One id per visit (sessionStorage), cleared when the tab is closed. */
export function getSessionId(): string {
  return storedId(
    () => sessionStorage,
    "sessionId",
    () => `s-${randomId()}`,
  );
}

export type TrackedEvent =
  | "page_view"
  | "product_view"
  | "add_to_cart"
  | "checkout";

interface EventDetails {
  productId?: number;
  productName?: string;
  orderId?: string;
}

/** Send a clickstream event (nginx forwards /events to event-service). Never throws. */
export function trackEvent(
  eventType: TrackedEvent,
  details: EventDetails = {},
): void {
  try {
    fetch("/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventType,
        sessionId: getSessionId(),
        customerId: getCustomerId(),
        path: window.location.pathname,
        ...details,
      }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Tracking must never break the store
  }
}
