import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatPrice } from "../utils/format";
import { isSameLine, useCart } from "./CartContext";
import Checkout from "./Checkout";
import Stepper from "./Stepper";
import useQuote from "./useQuote";

function Cart({ shop, base }) {
  const { lines, setQuantity, remove, clear } = useCart();
  const [zoneID, setZoneID] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const { quote, ready, error, reload } = useQuote(shop.name, { items: lines, zoneID, code });

  // A product that was deleted or hidden since the visitor added it
  const missing = quote?.missing;
  useEffect(() => {
    if (!missing?.length) return;
    setMessage("A product is no longer available, so it was removed from your cart.");
    remove(missing);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [missing]);

  if (!lines.length) {
    return (
      <div className="wrap blank">
        <h1>Your cart is empty</h1>
        {message && <p>{message}</p>}
        <Link className="cta" to={`${base}/products`}>
          See the products
        </Link>
      </div>
    );
  }
  if (!quote) return <p className="wrap blank">{error || "Loading..."}</p>;

  const price = (value) => formatPrice(value, shop.currency);
  return (
    <div className="wrap cart">
      <div>
        <h1>Your cart</h1>
        {message && (
          <p className="left" role="status">
            {message}
          </p>
        )}
        <ul>
          {quote.items
            .filter((item) => lines.some((line) => isSameLine(line, item)))
            .map((item) => {
              const line = lines.find((other) => isSameLine(other, item));
              return (
                <li key={`${item.productID}-${item.options.join("|")}`}>
                  {item.image ? <img src={item.image} alt="" /> : <span className="noimg" />}
                  <div>
                    <Link to={`${base}/product/${item.productID}`}>{item.name}</Link>
                    <small>{[...item.options, price(item.price)].join(" · ")}</small>
                    <Stepper value={line.quantity} label={`Quantity of ${item.name}`} onChange={(quantity) => setQuantity(line, quantity)} />
                    <button type="button" className="text" aria-label={`Remove ${item.name}`} onClick={() => remove([line])}>
                      Remove
                    </button>
                  </div>
                  <strong className="amount">{ready ? price(item.amount - item.discount) : "..."}</strong>
                </li>
              );
            })}
        </ul>
      </div>
      <Checkout {...{ shop, base, quote, ready, reload, zoneID, setZoneID, code, setCode }} items={lines} onOrdered={clear} />
    </div>
  );
}

export default Cart;
