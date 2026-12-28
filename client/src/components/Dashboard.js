import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { FaBagShopping, FaCommentDollar, FaTag, FaUserGroup } from "react-icons/fa6";
import { useStoreID } from "../App";
import api, { getErrorMessage } from "../utils/api";
import { formatDate, formatPrice } from "../utils/format";

function Dashboard() {
  const { storeID } = useContext(useStoreID);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (!storeID) return;
    api
      .get(`/dashboard/${storeID}`)
      .then(({ data }) => setStats(data))
      .catch((error) => toast.error(getErrorMessage(error)));
  }, [storeID]);

  if (!stats) return <div className="container">Loading...</div>;

  const cards = [
    { label: "Earnings", value: formatPrice(stats.earnings), Icon: FaCommentDollar },
    { label: "Orders", value: stats.orders, Icon: FaBagShopping },
    { label: "Customers", value: stats.customers, Icon: FaUserGroup },
    { label: "Products", value: stats.products, Icon: FaTag },
  ];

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
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="mb-0">Last orders</h5>
          <Link to="/order">See all</Link>
        </div>
        {stats.lastOrders.length === 0 ? (
          <p className="mb-0">
            No orders yet. <Link to="/add-order">Create the first one</Link>
          </p>
        ) : (
          <table className="table mb-0">
            <tbody>
              {stats.lastOrders.map(({ _id, createdAt, customerName, total, status }) => (
                <tr key={_id}>
                  <td>{formatDate(createdAt)}</td>
                  <td>{customerName}</td>
                  <td>{formatPrice(total)}</td>
                  <td>{status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
