import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaRegTrashCan } from "react-icons/fa6";
import api, { getErrorMessage } from "../../utils/api";
import { formatPrice } from "../../utils/format";
import { useCart } from "./CartContext";
import CheckoutForm from "./CheckoutForm";
import OrderDone from "./OrderDone";
import Quantity from "./Quantity";

// The cart and the order form, on one page
function ShopCart({ shop, base }) {
  const { cart, items, setQuantity, remove, clear } = useCart();
  const [quote, setQuote] = useState(null);
  const [message, setMessage] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [done, setDone] = useState(null);

  // Ask the server for the names, the prices and the total each time the cart changes
  useEffect(() => {
    if (!items.length) return;
    let current = true;
    api
      .post(`/shop/${shop.name}/cart`, { items })
      .then(({ data }) => {
        if (!current) return;
        setQuote(data);
        if (data.missing.length) {
          setMessage("A product is no longer available, so it was removed from your cart.");
          remove(data.missing);
        }
      })
      .catch((error) => current && setMessage(getErrorMessage(error)));
    return () => {
      current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shop.name, cart, refresh]);

  if (done) return <OrderDone shop={shop} base={base} order={done} />;
  if (!items.length) {
    return (
      <div className="text-center py-5">
        <h1 className="h3">Your cart is empty</h1>
        {message && <p>{message}</p>}
        <Link to={base} className="btn btn-primary mt-3">
          See the products
        </Link>
      </div>
    );
  }
  if (!quote) return <p>{message || "Loading..."}</p>;

  // While the server answers, the total on the screen is the old one
  const upToDate =
    quote.items.length === items.length && quote.items.every(({ productID, quantity }) => cart[productID] === quantity);

  const handleDone = (order) => {
    setDone(order);
    clear();
    window.scrollTo(0, 0);
  };
  // The price changed since the visitor opened the page: show him the new one
  const handleChanged = (text) => {
    setMessage(text);
    setRefresh(refresh + 1);
    window.scrollTo(0, 0);
  };

  return (
    <>
      <h1 className="h2 mb-4">Your cart</h1>
      {message && (
        <div className="alert alert-warning" role="alert">
          {message}
        </div>
      )}
      <div className="row g-4 g-lg-5">
        <div className="col-lg-6">
          {quote.items
            .filter(({ productID }) => cart[productID])
            .map(({ productID, name, price, image }) => (
              <div key={productID} className="d-flex align-items-center gap-2 gap-sm-3 border-bottom py-3">
                {image && <img src={image} alt="" className="shop-thumbnail rounded" />}
                <div className="flex-grow-1">
                  <Link to={`${base}/product/${productID}`}>{name}</Link>
                  <div className="text-body-secondary">{formatPrice(price, shop.currency)}</div>
                </div>
                <Quantity value={cart[productID]} label={`Quantity of ${name}`} onChange={(value) => setQuantity(productID, value)} />
                <button type="button" className="btn border-0 px-1" aria-label={`Remove ${name}`} onClick={() => remove([productID])}>
                  <FaRegTrashCan />
                </button>
              </div>
            ))}
          <div className="d-flex justify-content-between h4 mt-4" aria-live="polite">
            <span>Total</span>
            <span>{upToDate ? formatPrice(quote.total, shop.currency) : "..."}</span>
          </div>
        </div>
        <div className="col-lg-6">
          <CheckoutForm shop={shop} items={items} total={quote.total} ready={upToDate} onDone={handleDone} onChanged={handleChanged} />
        </div>
      </div>
    </>
  );
}

export default ShopCart;
