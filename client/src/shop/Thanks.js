import React from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { formatPrice, whatsappLink } from "../utils/format";

function Thanks({ shop, base }) {
  const { state } = useLocation();
  // Somebody opened the address without an order
  if (!state?.order) return <Navigate to={base} replace />;

  const { order, name, address } = state;
  const price = (value) => formatPrice(value, order.currency);
  const lines = order.items.map((item) => `${item.quantity} × ${[item.name, ...item.options].join(", ")}`);
  const message = [
    `Hello ${shop.name}, this is my order #${order.number}:`,
    ...lines,
    `Total: ${price(order.total)}`,
    [name, order.zone, address].filter(Boolean).join(", "),
  ].join("\n");

  return (
    <div className="wrap thanks">
      <h1>Thank you {name}, your order is received</h1>
      <p className="lead">
        Your order number is <strong>#{order.number}</strong>. {order.paymentMethod === "cash" ? "We call you to confirm before the delivery." : "We check your payment, then we call you."}
      </p>
      <div className="receipt">
        <dl className="sum">
          {order.items.map((item, index) => (
            <div key={index}>
              <dt>{lines[index]}</dt>
              <dd>{price(item.price * item.quantity - item.discount)}</dd>
            </div>
          ))}
          {order.codeDiscount > 0 && (
            <div className="minus">
              <dt>Discount code</dt>
              <dd>−{price(order.codeDiscount)}</dd>
            </div>
          )}
          <div>
            <dt>Delivery {order.zone}</dt>
            <dd>{order.deliveryFee ? price(order.deliveryFee) : "Free"}</dd>
          </div>
          <div className="tot">
            <dt>Total</dt>
            <dd>{price(order.total)}</dd>
          </div>
        </dl>
        <p className="fine">Keep this number: you can write a review with it when you have received your order.</p>
      </div>
      {shop.whatsapp && (
        <a className="cta" target="_blank" rel="noreferrer" href={whatsappLink(shop.whatsapp, message)}>
          Send the order on WhatsApp
        </a>
      )}
      <Link to={base}>Back to the store</Link>
    </div>
  );
}

export default Thanks;
