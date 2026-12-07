/** A product returned by product-service. */
export interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
  image: string;
}

/** One line in the shopping cart. */
export interface CartItem {
  product: Product;
  quantity: number;
}

/** One item in an order. The product name is saved at the time of purchase. */
export interface OrderItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
}

/** What store-front sends to order-service. */
export interface Order {
  customerId: string;
  items: OrderItem[];
}

/** What order-service returns after the order is saved. */
export interface PlacedOrder extends Order {
  id: string;
  total: number;
  status: string;
  createdAt: string;
}
