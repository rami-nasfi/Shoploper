import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext();
const MAX = 999;

const read = (key) => {
  try {
    const lines = JSON.parse(localStorage.getItem(key));
    return Array.isArray(lines) ? lines : [];
  } catch (error) {
    return [];
  }
};

// The same product in two colors is two lines
export const isSameLine = (a, b) => a.productID === b.productID && a.options.join("|") === b.options.join("|");

// The cart keeps only [{ productID, options, quantity }].
// The names and the prices always come from the server.
export const CartProvider = ({ shopName, children }) => {
  const key = `cart-${shopName}`;
  const [lines, setLines] = useState(() => read(key));

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(lines));
    } catch (error) {
      // Private mode: the cart works until the page is closed
    }
  }, [key, lines]);

  const add = (line) =>
    setLines((old) => {
      const same = old.find((item) => isSameLine(item, line));
      if (!same) return [...old, line];
      return old.map((item) => (item === same ? { ...item, quantity: Math.min(item.quantity + line.quantity, MAX) } : item));
    });
  const setQuantity = (line, quantity) => setLines((old) => old.map((item) => (isSameLine(item, line) ? { ...item, quantity } : item)));
  const remove = (removed) => setLines((old) => old.filter((item) => !removed.some((line) => isSameLine(item, line))));
  const clear = () => setLines([]);
  const count = lines.reduce((sum, { quantity }) => sum + quantity, 0);

  return <CartContext.Provider value={{ lines, count, add, setQuantity, remove, clear }}>{children}</CartContext.Provider>;
};

export const useCart = () => useContext(CartContext);
