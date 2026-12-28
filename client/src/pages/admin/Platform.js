import React from "react";
import { Link } from "react-router-dom";
import useLoad from "../../hooks/useLoad";
import Loading from "../../ui/Loading";
import PageHead from "../../ui/PageHead";
import { formatDate, plural } from "../../utils/format";

function Platform() {
  const { data, error } = useLoad("/admin");
  if (!data) return <Loading error={error} />;

  const figures = [
    ["Users", data.users, `${data.newUsers} new in 7 days`],
    ["Stores", data.stores, `${data.openStores} open`],
    ["Store visitors now", data.visitorsNow, "in the last 5 minutes"],
    ["Orders, 30 days", data.orders, `in ${plural(data.storesWithOrders, "store")}`],
    ["Suspended", data.suspended, "accounts"],
  ];

  return (
    <>
      <PageHead title="Overview" text="Everyone using your platform." />
      <div className="stack">
        <dl className="figures six">
          {figures.map(([label, value, text]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                {value}
                <small>{text}</small>
              </dd>
            </div>
          ))}
        </dl>
        <section className="card">
          <h2>Newest users</h2>
          <ul className="list">
            {data.newestUsers.map(({ _id, name, email, role, platformAdmin, suspended, createdAt }) => (
              <li key={_id}>
                <div>
                  <strong>{name}</strong>
                  <p className="hint">
                    {email} · {formatDate(createdAt)}
                  </p>
                </div>
                <UserTag role={role} platformAdmin={platformAdmin} suspended={suspended} />
              </li>
            ))}
          </ul>
          <Link to="/admin/users">All users</Link>
        </section>
      </div>
    </>
  );
}

export const UserTag = ({ role, platformAdmin, suspended }) => {
  if (suspended) return <span className="tag bad">Suspended</span>;
  if (platformAdmin) return <span className="tag warn">Admin</span>;
  return <span className="tag">{role === "staff" ? "Staff" : "Merchant"}</span>;
};

export default Platform;
