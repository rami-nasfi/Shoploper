import React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import useLoad from "../../hooks/useLoad";
import { useStore } from "../../layout/StoreLayout";
import ActionButton from "../../ui/ActionButton";
import Loading from "../../ui/Loading";
import PageHead from "../../ui/PageHead";
import api from "../../utils/api";
import { formatDateTime, formatPrice, whatsappLink } from "../../utils/format";
import { ORDER_STATUS } from "../../utils/options";

function Order() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { store, base, can, reload } = useStore();
  const { data: order, setData, error } = useLoad(`/order/${id}`);
  if (!order) return <Loading error={error} />;

  const price = (value) => formatPrice(value, order.currency);
  const { label, tag } = ORDER_STATUS[order.status];

  const change = async (body) => {
    const { data } = await api.put(`/order/${id}`, body);
    setData(data);
    toast.success("Order updated");
    // The number of orders to confirm is in the menu
    reload();
  };
  const remove = async () => {
    await api.delete(`/order/${id}`);
    toast.success("Order deleted");
    reload();
    navigate(`${base}/orders`);
  };

  const items = order.items.map(({ name, options, quantity }) => `${quantity} × ${[name, ...options].join(", ")}`).join(", ");
  const question = `Hello ${order.customerName}, this is ${store.name}. We received your order #${order.number} (${items}), total ${price(order.total)}.`;
  const message = order.status === "Pending" ? `${question} Do you confirm the delivery${order.zone ? ` to ${order.zone}` : ""}?` : question;

  return (
    <>
      <PageHead title={`Order #${order.number}`} text={formatDateTime(order.createdAt)}>
        <span className={`tag ${tag}`}>{label}</span>
        <Link className="btn quiet" to={`${base}/orders`}>
          All orders
        </Link>
      </PageHead>
      <div className="cols">
        <div className="stack">
          <section className="card tablewrap">
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th className="num">Total</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item, index) => (
                  <tr key={index}>
                    <td>
                      {[item.name, ...item.options].join(", ")}
                      <br />
                      <span className="hint">
                        {item.quantity} × {price(item.price)}
                        {item.discount > 0 && `, offer −${price(item.discount)}`}
                      </span>
                    </td>
                    <td className="num">{price(item.price * item.quantity - item.discount)}</td>
                  </tr>
                ))}
                {order.codeDiscount > 0 && (
                  <tr>
                    <td>Code {order.code}</td>
                    <td className="num">−{price(order.codeDiscount)}</td>
                  </tr>
                )}
                {order.zone && (
                  <tr>
                    <td>Delivery</td>
                    <td className="num">{order.deliveryFee ? price(order.deliveryFee) : "Free"}</td>
                  </tr>
                )}
                <tr>
                  <td>
                    <strong>Total</strong>
                  </td>
                  <td className="num">
                    <strong>{price(order.total)}</strong>
                  </td>
                </tr>
              </tbody>
            </table>
          </section>
          <section className="card">
            <h2>Next step</h2>
            <div className="row">
              {order.nextStatus.map((status, index) => {
                const { action, danger } = ORDER_STATUS[status];
                return (
                  <ActionButton
                    key={status}
                    className={`btn ${danger ? "danger" : index === 0 ? "primary" : "quiet"}`}
                    confirm={danger && "The products go back to your stock. The order cannot be opened again."}
                    onClick={() => change({ status })}
                  >
                    {action}
                  </ActionButton>
                );
              })}
              <ActionButton onClick={() => change({ paid: !order.paid })}>{order.paid ? "Mark as not paid" : "Mark as paid"}</ActionButton>
              {can("owner") && (
                <ActionButton className="btn danger" confirm="The order will be deleted forever." onClick={remove}>
                  Delete order
                </ActionButton>
              )}
            </div>
          </section>
        </div>
        <aside className="stack">
          <section className="card stack">
            <h2>Customer</h2>
            <dl className="kv">
              <dt>Name</dt>
              <dd>{order.customerName}</dd>
              <dt>Phone</dt>
              <dd>{order.phone || "–"}</dd>
              <dt>City</dt>
              <dd>{order.zone || "–"}</dd>
              <dt>Address</dt>
              <dd>{order.address || "–"}</dd>
              <dt>Note</dt>
              <dd>{order.note || "–"}</dd>
            </dl>
            {order.phone && (
              <div className="row">
                <a className="btn primary" target="_blank" rel="noreferrer" href={whatsappLink(order.phone, message)}>
                  {order.status === "Pending" ? "Confirm on WhatsApp" : "Write on WhatsApp"}
                </a>
                <a className="btn quiet" href={`tel:${order.phone}`}>
                  Call
                </a>
              </div>
            )}
          </section>
          <section className="card">
            <h2>Payment</h2>
            <dl className="kv">
              <dt>Method</dt>
              <dd>{order.paymentOperator || (order.paymentMethod === "cash" ? "Cash on delivery" : "–")}</dd>
              {order.paymentReference && (
                <>
                  <dt>Reference</dt>
                  <dd>{order.paymentReference}</dd>
                </>
              )}
              <dt>State</dt>
              <dd>{order.paid ? "Paid" : "Not paid"}</dd>
              <dt>Came from</dt>
              <dd>{order.source || (order.fromShop ? "Direct or unknown" : "Written by the team")}</dd>
            </dl>
          </section>
        </aside>
      </div>
    </>
  );
}

export default Order;
