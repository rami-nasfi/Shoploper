import React from "react";
import { Link } from "react-router-dom";
import { FaCircleCheck, FaWhatsapp } from "react-icons/fa6";
import { formatPrice, whatsappLink } from "../../utils/format";

function OrderDone({ shop, base, order }) {
  const total = formatPrice(order.total, order.currency);
  const lines = order.items.map(({ name, quantity }) => `${quantity} × ${name}`);
  const message = [`Hello ${shop.name}, this is my order ${order.reference}:`, ...lines, `Total: ${total}`, `${order.name}, ${order.address}`].join("\n");

  return (
    <div className="shop-done mx-auto text-center py-4">
      <FaCircleCheck className="display-4 text-success mb-3" aria-hidden="true" />
      <h1 className="h2">Thank you, your order is received</h1>
      <p>
        Your order number is <strong>{order.reference}</strong>. The shop will contact you for the delivery.
      </p>
      <ul className="list-unstyled border rounded p-3 text-start">
        {lines.map((line, index) => (
          <li key={index}>{line}</li>
        ))}
        <li className="border-top mt-2 pt-2 fw-bold">
          Total: {total} {order.paymentMethod === "cash" && "(pay when you receive it)"}
        </li>
      </ul>
      <div className="d-flex flex-wrap justify-content-center gap-2">
        {shop.whatsapp && (
          <a href={whatsappLink(shop.whatsapp, message)} target="_blank" rel="noreferrer" className="btn btn-success">
            <FaWhatsapp className="me-2" />
            Send it on WhatsApp
          </a>
        )}
        <Link to={base} className="btn btn-outline-secondary">
          Back to the shop
        </Link>
      </div>
    </div>
  );
}

export default OrderDone;
