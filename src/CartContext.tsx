import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { CartItem, Product } from "./types";

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  total: number;
  addToCart: (product: Product, quantity: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "bestbuy-cart";

/** Read the saved cart from localStorage (empty cart if missing or broken). */
function loadCart(): CartItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as CartItem[]) : [];
  } catch {
    return [];
  }
}

/** Shares the shopping cart with every page. */
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart);

  // Save the cart whenever it changes so a page refresh keeps it
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage can be unavailable (e.g. private mode); the cart still works in memory
    }
  }, [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      total: items.reduce(
        (sum, item) => sum + item.quantity * item.product.price,
        0,
      ),

      addToCart: (product, quantity) =>
        setItems((current) => {
          const existing = current.find(
            (item) => item.product.id === product.id,
          );
          if (existing) {
            return current.map((item) =>
              item.product.id === product.id
                ? { ...item, quantity: item.quantity + quantity }
                : item,
            );
          }
          return [...current, { product, quantity }];
        }),

      updateQuantity: (productId, quantity) =>
        setItems((current) =>
          current.map((item) =>
            item.product.id === productId ? { ...item, quantity } : item,
          ),
        ),

      removeFromCart: (productId) =>
        setItems((current) =>
          current.filter((item) => item.product.id !== productId),
        ),

      clearCart: () => setItems([]),
    }),
    [items],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

/** Use the cart in any component inside CartProvider. */
export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
