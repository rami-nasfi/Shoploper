import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext();

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || {};
  } catch (error) {
    return {};
  }
};

// The cart keeps only the quantity of each product: { productID: 2 }.
// The names and the prices always come from the server.
export const CartProvider = ({ shopName, children }) => {
  const key = `cart-${shopName}`;
  const [cart, setCart] = useState(() => read(key));

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(cart));
    } catch (error) {
      // Private mode: the cart works until the page is closed
    }
  }, [key, cart]);

  const setQuantity = (id, quantity) =>
    setCart((old) => {
      const { [id]: removed, ...rest } = old;
      return quantity > 0 ? { ...old, [id]: Math.min(quantity, 999) } : rest;
    });
  const add = (id, quantity = 1) => setCart((old) => ({ ...old, [id]: Math.min((old[id] || 0) + quantity, 999) }));
  const remove = (ids) => setCart((old) => Object.fromEntries(Object.entries(old).filter(([id]) => !ids.includes(id))));
  const clear = () => setCart({});

  const items = Object.entries(cart).map(([productID, quantity]) => ({ productID, quantity }));
  const count = items.reduce((sum, { quantity }) => sum + quantity, 0);

  return <CartContext.Provider value={{ cart, items, count, add, setQuantity, remove, clear }}>{children}</CartContext.Provider>;
};

export const useCart = () => useContext(CartContext);
