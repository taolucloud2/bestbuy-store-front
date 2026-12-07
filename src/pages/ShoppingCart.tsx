import { useState } from "react";
import { Link } from "react-router-dom";
import { fetchOrder, formatPrice, submitOrder } from "../api";
import { useCart } from "../CartContext";
import ProductImage from "../components/ProductImage";
import QuantityInput from "../components/QuantityInput";
import { PlacedOrder } from "../types";

type Status = "idle" | "submitting" | "success" | "error";

/** Returns this browser's customer id, creating and saving one on the first order. */
function getCustomerId(): string {
  const key = "customerId";
  try {
    let id = localStorage.getItem(key);
    if (!id) {
      id = Math.floor(Math.random() * 10_000_000_000).toString();
      localStorage.setItem(key, id);
    }
    return id;
  } catch {
    // Storage can be blocked (for example in private browsing): fall back to a random id
    return Math.floor(Math.random() * 10_000_000_000).toString();
  }
}

export default function ShoppingCart() {
  const { items, total, updateQuantity, removeFromCart, clearCart } = useCart();
  const [status, setStatus] = useState<Status>("idle");
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);

  async function handleCheckout() {
    setStatus("submitting");
    try {
      // Like the original store-front, plus the product name for store-admin
      const order = await submitOrder({
        customerId: getCustomerId(),
        items: items.map((item) => ({
          productId: item.product.id,
          name: item.product.name,
          price: item.product.price,
          quantity: item.quantity,
        })),
      });
      setPlacedOrder(order);
      clearCart();
      setStatus("success");
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  }

  // Ask order-service for the latest status (pending -> processing -> fulfilled)
  async function refreshStatus() {
    if (!placedOrder) return;
    try {
      setPlacedOrder(await fetchOrder(placedOrder.id));
    } catch (err) {
      console.error(err);
    }
  }

  if (status === "success" && placedOrder) {
    return (
      <div className="status">
        <h2>Thank you! Your order has been placed.</h2>
        <p>
          Order number: <strong>{placedOrder.id}</strong>
        </p>
        <p>
          Total: <strong>{formatPrice(placedOrder.total)}</strong>
        </p>
        <p aria-live="polite">
          Status: <strong>{placedOrder.status}</strong>
        </p>
        <button className="btn btn-secondary" onClick={refreshStatus}>
          Refresh status
        </button>{" "}
        <Link to="/" className="btn btn-secondary">
          Continue shopping
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="status">
        <h2>Your cart is empty</h2>
        <Link to="/" className="btn btn-secondary">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="cart">
      <h1 className="page-title">Your Cart</h1>
      <table className="cart-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Price</th>
            <th>Quantity</th>
            <th>Total</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.product.id}>
              <td>
                <div className="cart-product">
                  <ProductImage
                    src={item.product.image}
                    alt={item.product.name}
                  />
                  <Link to={`/product/${item.product.id}`}>
                    {item.product.name}
                  </Link>
                </div>
              </td>
              <td>{formatPrice(item.product.price)}</td>
              <td>
                <QuantityInput
                  value={item.quantity}
                  onChange={(quantity) =>
                    updateQuantity(item.product.id, quantity)
                  }
                  label={`Quantity for ${item.product.name}`}
                />
              </td>
              <td>{formatPrice(item.product.price * item.quantity)}</td>
              <td>
                <button
                  className="btn btn-link"
                  onClick={() => removeFromCart(item.product.id)}
                >
                  Remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="cart-summary">
        <p className="cart-total">
          Subtotal: <strong>{formatPrice(total)}</strong>
        </p>
        {status === "error" && (
          <p className="status-error">
            Sorry, the order could not be placed. Please try again.
          </p>
        )}
        <button
          className="btn btn-primary btn-large"
          onClick={handleCheckout}
          disabled={status === "submitting"}
        >
          {status === "submitting" ? "Placing order..." : "Checkout"}
        </button>
      </div>
    </div>
  );
}
