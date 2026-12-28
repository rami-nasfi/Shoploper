import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { FaBagShopping, FaCommentDollar, FaTag, FaUserGroup } from "react-icons/fa6";
import { useStoreID } from "../App";
import { useStore } from "../contexts/StoreContext";
import api, { getErrorMessage } from "../utils/api";
import { formatDate, formatPrice } from "../utils/format";
import DayChart from "./DayChart";

const PERIODS = [7, 30, 90];

function Dashboard() {
  const { storeID } = useContext(useStoreID);
  const { store, currency, can } = useStore();
  const [stats, setStats] = useState(null);
  const [days, setDays] = useState(7);
  const allowed = can("statistics");

  useEffect(() => {
    if (!storeID || !allowed) return;
    let current = true;
    api
      .get(`/dashboard/${storeID}`, { params: { days } })
      .then(({ data }) => current && setStats(data))
      .catch((error) => toast.error(getErrorMessage(error)));
    return () => {
      current = false;
    };
  }, [storeID, days, allowed]);

  if (store && !allowed) {
    return (
      <div className="container">
        <h2>Welcome to {store.name}</h2>
        <p>Choose a page in the menu to start.</p>
      </div>
    );
  }
  if (!store || !stats) return <div className="container">Loading...</div>;

  const { period, topProducts, lastOrders } = stats;
  const cards = [
    { label: "Earnings", value: formatPrice(stats.earnings, currency), Icon: FaCommentDollar },
    { label: "Orders", value: stats.orders, Icon: FaBagShopping },
    { label: "Customers", value: stats.customers, Icon: FaUserGroup },
    { label: "Products", value: stats.products, Icon: FaTag },
  ];
  const conversion = period.conversion === null ? "-" : `${(period.conversion * 100).toFixed(1)}%`;

  return (
    <div className="container">
      <h2>Dashboard</h2>
      <div className="row g-4 mt-3">
        {cards.map(({ label, value, Icon }) => (
          <div className="col-6 col-xl-3" key={label}>
            <div className="shadow rounded p-4 h-100">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h5 className="mb-0">{label}</h5>
                <Icon style={{ fontSize: "1.5em" }} />
              </div>
              <h4 className="mb-0">{value}</h4>
            </div>
          </div>
        ))}
      </div>

      <div className="shadow rounded p-4 mt-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h5 className="mb-0">Shop activity</h5>
          <select className="form-select w-auto" aria-label="Period" value={days} onChange={(e) => setDays(Number(e.target.value))}>
            {PERIODS.map((value) => (
              <option key={value} value={value}>
                Last {value} days
              </option>
            ))}
          </select>
        </div>
        <dl className="row row-cols-2 row-cols-md-4 g-3 mb-4">
          <Figure label="Visitors" value={period.visitors} />
          <Figure label="Orders" value={period.orders} />
          <Figure label="Sales" value={formatPrice(period.sales, currency)} />
          <Figure label="Conversion" value={conversion} />
        </dl>
        <div className="row g-4">
          <div className="col-lg-6">
            <DayChart title="Visitors per day" days={period.days} field="visitors" />
          </div>
          <div className="col-lg-6">
            <DayChart title="Orders per day" days={period.days} field="orders" />
          </div>
        </div>
      </div>

      <div className="row g-4 mt-0">
        <div className="col-lg-8">
          <div className="shadow rounded p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">Last orders</h5>
              {can("orders") && <Link to="/order">See all</Link>}
            </div>
            {!can("orders") && <p className="mb-0">You do not have the right to see the orders.</p>}
            {can("orders") && lastOrders.length === 0 && (
              <p className="mb-0">No orders yet. Share the link of your shop to receive the first one.</p>
            )}
            {lastOrders.length > 0 && (
              <table className="table mb-0">
                <tbody>
                  {lastOrders.map(({ _id, createdAt, customerName, total, currency: orderCurrency, status }) => (
                    <tr key={_id}>
                      <td>{formatDate(createdAt)}</td>
                      <td>{customerName}</td>
                      <td>{formatPrice(total, orderCurrency)}</td>
                      <td>{status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
        <div className="col-lg-4">
          <div className="shadow rounded p-4 h-100">
            <h5 className="mb-3">Best products</h5>
            {topProducts.length === 0 && <p className="mb-0">Nothing sold in this period.</p>}
            <ol className="mb-0 ps-3">
              {topProducts.map(({ _id, name, quantity }) => (
                <li key={_id}>
                  {name} <span className="text-body-secondary">({quantity} sold)</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}

const Figure = ({ label, value }) => (
  <div className="col">
    <dt className="fw-normal text-body-secondary">{label}</dt>
    <dd className="h4 mb-0">{value}</dd>
  </div>
);

export default Dashboard;
