import React from "react";
import { Link } from "react-router-dom";
import useLoad from "../../hooks/useLoad";
import { useStore } from "../../layout/StoreLayout";
import ActionButton from "../../ui/ActionButton";
import BarChart from "../../ui/BarChart";
import Loading from "../../ui/Loading";
import PageHead from "../../ui/PageHead";
import VisitorsNow from "../../ui/VisitorsNow";
import api from "../../utils/api";
import { formatPercent, formatPrice, plural } from "../../utils/format";
import { ORDER_STATUS } from "../../utils/options";

function Overview() {
  const { store, base, can, reload } = useStore();
  const { data, error } = useLoad(`/analytics/${store._id}/overview`);
  if (!data) return <Loading error={error} />;

  const { hasProduct, month, visitors, days, lastOrders } = data;
  const price = (value) => formatPrice(value, store.currency);
  const steps = [
    { done: hasProduct, text: "Add your first product", to: "products/new", right: "products" },
    { done: store.zones.length > 0, text: "Set delivery zones and fees", to: "settings#zones", right: "settings" },
    { done: Boolean(store.whatsapp), text: "Add your WhatsApp number", to: "settings", right: "settings" },
  ].filter(({ right }) => can(right));

  const toggle = async () => {
    await api.put(`/store/${store._id}/open`, { isOpen: !store.isOpen });
    await reload();
  };

  return (
    <>
      <PageHead title={store.name} text={store.isOpen ? "The store is open and taking orders." : "The store is closed. Visitors cannot order."}>
        {store.visitorsNow !== null && <VisitorsNow count={store.visitorsNow} />}
        {can("settings") && (
          <ActionButton className={store.isOpen ? "btn quiet" : "btn primary"} onClick={toggle}>
            {store.isOpen ? "Close store" : "Open store"}
          </ActionButton>
        )}
      </PageHead>

      <div className="stack">
        {steps.some(({ done }) => !done) && (
          <section className="card">
            <h2>Get ready to sell</h2>
            <ul className="steps">
              {steps.map(({ done, text, to }) => (
                <li key={text} className={done ? "done" : ""}>
                  <span className="dot" aria-hidden="true">
                    {done && "✓"}
                  </span>
                  <Link to={`${base}/${to}`}>{text}</Link>
                  {done && <span className="sr">(done)</span>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {month && (
          <dl className="figures">
            <Figure label="Delivered sales" value={price(month.deliveredSales)} text="last 30 days" />
            <Figure label="Still open" value={price(month.openSales)} text={plural(month.open, "order")} />
            <Figure label="Delivery success" value={formatPercent(month.delivered, month.finished)} text={`of ${plural(month.finished, "finished order")}`} />
            <Figure
              label="Visitors who order"
              value={formatPercent(visitors.ordered, visitors.count)}
              text={
                <>
                  {plural(visitors.count, "visitor")} · <Link to={`${base}/analytics`}>Details</Link>
                </>
              }
            />
          </dl>
        )}

        <div className={days && lastOrders ? "cols" : "stack"}>
          {days && (
            <section className="card">
              <h2>Orders per day</h2>
              <BarChart
                days={days}
                columns={[
                  { key: "orders", label: "Orders" },
                  { key: "sales", label: "Amount", format: price },
                ]}
              />
            </section>
          )}
          {lastOrders && (
            <section className="card">
              <h2>Latest orders</h2>
              {lastOrders.length === 0 && <p className="hint">No orders yet. Share the link of your store to receive the first one.</p>}
              <ul className="list">
                {lastOrders.map(({ _id, number, customerName, zone, total, currency, status }) => (
                  <li key={_id}>
                    <div>
                      <Link to={`${base}/orders/${_id}`}>
                        <strong>#{number}</strong>
                      </Link>{" "}
                      {customerName}
                      <p className="hint">{[zone, formatPrice(total, currency)].filter(Boolean).join(" · ")}</p>
                    </div>
                    <span className={`tag ${ORDER_STATUS[status].tag}`}>{ORDER_STATUS[status].label}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {!days && !lastOrders && <p>Choose a page in the menu to start.</p>}
        </div>
      </div>
    </>
  );
}

const Figure = ({ label, value, text }) => (
  <div>
    <dt>{label}</dt>
    <dd>
      {value}
      <small>{text}</small>
    </dd>
  </div>
);

export default Overview;
