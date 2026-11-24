import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import storeConfig from "../config/storeConfig";

const STORAGE_KEY = "luxe-store-cart";
export const MAX_QUANTITY = 10;

const CartContext = createContext(null);

// The same piece in a different length, colour or texture is a separate line
const makeKey = (item) =>
  [item.productId, item.length || "", item.colour || "", item.texture || ""].join("|");

// Reads the saved cart from the customer's phone. Never crashes if it is missing or damaged.
const loadCart = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && item.key && Number(item.price) >= 0 && Number(item.quantity) > 0);
  } catch {
    return [];
  }
};

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage can be full or blocked (private mode). The cart still works until the page closes.
    }
  }, [items]);

  const addItem = useCallback((item, quantity = 1) => {
    const key = makeKey(item);
    setItems((current) => {
      const existing = current.find((line) => line.key === key);
      if (existing) {
        return current.map((line) =>
          line.key === key
            ? { ...line, quantity: Math.min(MAX_QUANTITY, line.quantity + quantity) }
            : line
        );
      }
      return [...current, { ...item, key, quantity: Math.min(MAX_QUANTITY, quantity) }];
    });
  }, []);

  const updateQuantity = useCallback((key, quantity) => {
    setItems((current) =>
      current.map((line) =>
        line.key === key
          ? { ...line, quantity: Math.max(1, Math.min(MAX_QUANTITY, quantity)) }
          : line
      )
    );
  }, []);

  const removeItem = useCallback((key) => {
    setItems((current) => current.filter((line) => line.key !== key));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const itemCount = items.reduce((sum, line) => sum + line.quantity, 0);
    const subtotal = items.reduce((sum, line) => sum + line.price * line.quantity, 0);
    const deliveryFee = items.length > 0 ? storeConfig.deliveryFee : 0;

    return {
      items,
      itemCount,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    };
  }, [items, addItem, updateQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
