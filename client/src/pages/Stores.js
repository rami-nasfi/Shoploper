import React from "react";
import { Link } from "react-router-dom";
import useLoad from "../hooks/useLoad";
import Loading from "../ui/Loading";
import PageHead from "../ui/PageHead";
import VisitorsNow from "../ui/VisitorsNow";
import { plural } from "../utils/format";
import { getSession } from "../utils/session";

function Stores() {
  const { data: stores, error } = useLoad("/store");
  const isAdmin = getSession().role === "admin";

  return (
    <>
      <PageHead title="Your stores">
        {isAdmin && (
          <Link className="btn primary" to="/dashboard/new">
            New store
          </Link>
        )}
      </PageHead>
      {!stores && <Loading error={error} />}
      {stores?.length === 0 && (
        <div className="card empty">
          <h2>No store yet</h2>
          <p>It takes a minute: a name, a country, and you can add your first product.</p>
        </div>
      )}
      {stores?.length > 0 && (
        <ul className="card list">
          {stores.map(({ _id, name, currency, isOpen, visitorsNow, pendingOrders }) => (
            <li key={_id}>
              <div>
                <h3>{name}</h3>
                <p className="hint">
                  {currency} · {isOpen ? "Open" : "Closed"}
                </p>
                <div className="row">
                  {visitorsNow !== null && <VisitorsNow count={visitorsNow} />}
                  {pendingOrders > 0 && (
                    <Link className="tag warn" to={`/dashboard/${_id}/orders?status=Pending`}>
                      {plural(pendingOrders, "order")} to confirm
                    </Link>
                  )}
                </div>
              </div>
              <Link className="btn quiet" to={`/dashboard/${_id}`} aria-label={`Manage ${name}`}>
                Manage
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default Stores;
