import React from "react";
import useList from "../../hooks/useList";
import Loading from "../../ui/Loading";
import PageHead from "../../ui/PageHead";
import Pages from "../../ui/Pages";
import { formatDate, formatPrice, plural } from "../../utils/format";

function AllStores() {
  const list = useList("admin/store", "stores");

  return (
    <>
      <PageHead title="Stores" text={list.total !== undefined && plural(list.total, "store")} />
      <div className="find">
        <input type="search" aria-label="Store name" placeholder="Store name" value={list.filter} onChange={(e) => list.setFilter(e.target.value)} />
      </div>
      {!list.items && <Loading error={list.error} />}
      {list.items && (
        <div className="card tablewrap">
          <table>
            <thead>
              <tr>
                <th>Store</th>
                <th>Owner</th>
                <th>Status</th>
                <th className="num">Visitors now</th>
                <th className="num">Products</th>
                <th className="num">Orders, 30 days</th>
                <th className="num">Sales, 30 days</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {list.items.map((store) => (
                <tr key={store._id}>
                  <td>
                    <a href={`/store/${store.name}`} target="_blank" rel="noreferrer">
                      {store.name}
                    </a>
                  </td>
                  <td>{store.owner || "–"}</td>
                  <td>
                    {store.suspended ? (
                      <span className="tag bad">Suspended</span>
                    ) : (
                      <span className={`tag ${store.isOpen ? "good" : ""}`}>{store.isOpen ? "Open" : "Closed"}</span>
                    )}
                  </td>
                  <td className="num">{store.visitorsNow}</td>
                  <td className="num">{store.products}</td>
                  <td className="num">{store.orders}</td>
                  <td className="num">{formatPrice(store.sales, store.currency)}</td>
                  <td>{formatDate(store.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pages page={list.page} totalPages={list.totalPages} onChange={list.setPage} />
    </>
  );
}

export default AllStores;
