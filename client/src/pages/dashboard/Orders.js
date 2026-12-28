import React, { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import useList from "../../hooks/useList";
import { useStore } from "../../layout/StoreLayout";
import ActionButton from "../../ui/ActionButton";
import Loading from "../../ui/Loading";
import PageHead from "../../ui/PageHead";
import Pages from "../../ui/Pages";
import api from "../../utils/api";
import { formatDateTime, formatPrice } from "../../utils/format";
import { ORDER_STATUS } from "../../utils/options";

function Orders() {
  const { store, base, can } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const list = useList("order", "orders", store._id);
  const { items: orders, changeStatus } = list;

  // The status is in the address, so other pages can link to "?status=Pending"
  const status = searchParams.get("status") || "";
  useEffect(() => {
    changeStatus(status);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const download = async () => {
    const { data } = await api.get("/order/export", { params: { storeID: store._id }, responseType: "blob" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(data);
    link.download = `orders-${store.name}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <>
      <PageHead title="Orders" text="Call or message each new customer to confirm before you ship.">
        {can("export") && <ActionButton onClick={download}>Export CSV</ActionButton>}
        {can("customers") && (
          <Link className="btn quiet" to={`${base}/orders/new`}>
            Add order
          </Link>
        )}
      </PageHead>
      <div className="stack">
        <div className="row between">
          <div className="tabs" role="group" aria-label="Status">
            {[["", { label: "All" }], ...Object.entries(ORDER_STATUS)].map(([name, { label }]) => (
              <button key={name} type="button" aria-pressed={status === name} onClick={() => setSearchParams(name ? { status: name } : {})}>
                {label}
              </button>
            ))}
          </div>
          <div>
            <input
              type="search"
              aria-label="Search orders"
              placeholder="Name, phone or number"
              value={list.filter}
              onChange={(e) => list.setFilter(e.target.value)}
            />
          </div>
        </div>
        {!orders && <Loading error={list.error} />}
        {orders?.length === 0 && (
          <div className="card empty">
            <h2>No orders here</h2>
            <p>New orders from your store appear on this page.</p>
          </div>
        )}
        {orders?.length > 0 && (
          <div className="card tablewrap">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>City</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th className="num">Total</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td>
                      <Link to={`${base}/orders/${order._id}`}>#{order.number}</Link>
                      <br />
                      <span className="hint">{formatDateTime(order.createdAt)}</span>
                    </td>
                    <td>
                      {order.customerName}
                      <br />
                      <span className="hint">{order.phone}</span>
                    </td>
                    <td>{order.zone || "–"}</td>
                    <td>
                      {order.paymentOperator || (order.paymentMethod === "cash" ? "On delivery" : "–")}
                      <br />
                      <span className={`tag ${order.paid ? "good" : ""}`}>{order.paid ? "Paid" : "Not paid"}</span>
                    </td>
                    <td>
                      <span className={`tag ${ORDER_STATUS[order.status].tag}`}>{ORDER_STATUS[order.status].label}</span>
                    </td>
                    <td className="num">{formatPrice(order.total, order.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pages page={list.page} totalPages={list.totalPages} onChange={list.setPage} />
      </div>
    </>
  );
}

export default Orders;
