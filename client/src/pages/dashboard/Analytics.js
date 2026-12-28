import React, { useState } from "react";
import { toast } from "react-toastify";
import useLoad from "../../hooks/useLoad";
import { useStore } from "../../layout/StoreLayout";
import BarChart from "../../ui/BarChart";
import Loading from "../../ui/Loading";
import PageHead from "../../ui/PageHead";
import VisitorsNow from "../../ui/VisitorsNow";
import { formatPercent, formatPrice } from "../../utils/format";

const PERIODS = [
  [1, "Today"],
  [7, "7 days"],
  [30, "30 days"],
  [90, "90 days"],
];
const NETWORKS = ["Facebook", "Instagram", "TikTok", "WhatsApp"];

function Analytics() {
  const { store } = useStore();
  const [days, setDays] = useState(7);
  const { data, error } = useLoad(`/analytics/${store._id}`, { days });
  if (!data) return <Loading error={error} />;

  const { totals, before, sources, products, devices, visits } = data;
  const price = (value) => formatPrice(value, store.currency);

  const copyLink = async (network) => {
    const link = `${window.location.origin}/store/${store.name}?utm_source=${network.toLowerCase()}&utm_campaign=my-ad`;
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Link copied!");
    } catch (err) {
      toast.info(link, { autoClose: false });
    }
  };

  return (
    <>
      <PageHead title="Analytics" text="Who visits your store, where they come from and what they do.">
        <VisitorsNow count={store.visitorsNow} />
        <div className="tabs" role="group" aria-label="Period">
          {PERIODS.map(([value, label]) => (
            <button key={value} type="button" aria-pressed={days === value} onClick={() => setDays(value)}>
              {label}
            </button>
          ))}
        </div>
      </PageHead>
      <div className="stack">
        <dl className="figures">
          <Figure label="Visitors" now={totals.visitors} before={before.visitors} />
          <Figure label="Orders, without cancelled" now={totals.orders} before={before.orders} />
          <Figure label="Sales" now={totals.sales} before={before.sales} format={price} />
          <div>
            <dt>Visitors who order</dt>
            <dd>
              {formatPercent(totals.ordered, totals.visitors)}
              <small>
                {totals.ordered} of {totals.visitors}
              </small>
            </dd>
          </div>
        </dl>
        <div className="cols">
          <section className="card">
            <h2>Visitors per day</h2>
            <BarChart
              days={data.days}
              columns={[
                { key: "visitors", label: "Visitors" },
                { key: "ordered", label: "Who ordered" },
              ]}
            />
            {totals.visitors > 0 && <p className="hint">{(totals.views / totals.visitors).toFixed(1)} pages per visitor</p>}
          </section>
          <Shares
            title="From visit to order"
            total={totals.visitors}
            rows={[
              ["Visited the store", totals.visitors],
              ["Looked at a product", totals.looked],
              ["Started an order", totals.checkout],
              ["Ordered", totals.ordered],
            ]}
          />
        </div>

        <section className="card">
          <h2>Where visitors come from</h2>
          {sources.length === 0 && <p className="hint">No visitor yet.</p>}
          {sources.length > 0 && (
            <div className="tablewrap">
              <table className="sources">
                <thead>
                  <tr>
                    <th>Source</th>
                    <th className="num">Visitors</th>
                    <th className="num">Rate</th>
                    <th className="num">Orders</th>
                    <th className="num">Sales</th>
                  </tr>
                </thead>
                <tbody>
                  {sources.map(({ source, visitors, ordered, orders, sales }) => (
                    <tr key={source}>
                      <td>
                        {source || "Direct or unknown"}
                        <i style={{ width: `${(visitors / sources[0].visitors) * 100}%` }} />
                      </td>
                      <td className="num">{visitors}</td>
                      <td className="num">{formatPercent(ordered, visitors)}</td>
                      <td className="num">{orders}</td>
                      <td className="num">{price(sales)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card">
          <h2>Products</h2>
          {products.length === 0 && <p className="hint">No product viewed yet.</p>}
          {products.length > 0 && (
            <div className="tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th className="num">Visitors</th>
                    <th className="num">Pieces ordered</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(({ name, visitors, quantity }, index) => (
                    <tr key={index}>
                      <td>{name}</td>
                      <td className="num">{visitors}</td>
                      <td className="num">{quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="trio">
          <Shares
            title="Devices"
            total={totals.visitors}
            rows={[
              ["Phone", devices.phone],
              ["Computer", devices.computer],
            ]}
          />
          <Shares
            title="New or returning"
            total={totals.visitors}
            rows={[
              ["First visit", visits.first],
              ["Came back", visits.back],
            ]}
          />
        </div>

        <section className="card stack">
          <h2>Know which ad works</h2>
          <p className="hint">
            Use these links in your ads and messages. Replace “my-ad” with a name for each ad, and it shows in the table of the sources.
          </p>
          <div className="row">
            {NETWORKS.map((network) => (
              <button key={network} type="button" className="btn quiet" onClick={() => copyLink(network)}>
                Copy {network} link
              </button>
            ))}
          </div>
        </section>
        <details className="hint">
          <summary>How we count</summary>
          <p>
            A visitor is one browser on one day: the same person on two days counts twice. Sales and orders leave out cancelled and returned
            orders. Some apps hide where people come from. We keep no name, phone number or IP address with visits.
          </p>
        </details>
      </div>
    </>
  );
}

// A number, compared with the same number of days before
function Figure({ label, now, before, format = String }) {
  const change = before ? Math.round(((now - before) / before) * 100) : null;
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        {format(now)}
        <small>
          {change !== null && change !== 0 && (
            <b className={change > 0 ? "up" : "down"}>
              {change > 0 ? "▲ +" : "▼ −"}
              {Math.abs(change)} %{" "}
            </b>
          )}
          before: {format(before)}
        </small>
      </dd>
    </div>
  );
}

const Shares = ({ title, rows, total }) => (
  <section className="card">
    <h2>{title}</h2>
    <ul className="shares">
      {rows.map(([label, value]) => (
        <li key={label}>
          <div>
            <span>{label}</span>
            <span>
              <b>{value}</b> <small>{formatPercent(value, total)}</small>
            </span>
          </div>
          <i style={{ width: `${total ? (value / total) * 100 : 0}%` }} />
        </li>
      ))}
    </ul>
  </section>
);

export default Analytics;
