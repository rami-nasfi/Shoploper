import React from "react";
import { Link } from "react-router-dom";
import useList from "../../hooks/useList";
import { useStore } from "../../layout/StoreLayout";
import ActionButton from "../../ui/ActionButton";
import Loading from "../../ui/Loading";
import PageHead from "../../ui/PageHead";
import Pages from "../../ui/Pages";
import api from "../../utils/api";
import { formatPrice } from "../../utils/format";
import ProductTabs from "./ProductTabs";

function Products() {
  const { store, base } = useStore();
  const list = useList("product", "products", store._id);
  const { items: products } = list;

  const toggle = async ({ _id, status }) => {
    await api.put(`/product/${_id}/status`, { status: status === "Active" ? "Inactive" : "Active" });
    await list.reload();
  };

  return (
    <>
      <PageHead title="Products">
        <Link className="btn primary" to={`${base}/products/new`}>
          Add product
        </Link>
      </PageHead>
      <div className="stack">
        <div className="row between">
          <ProductTabs />
          <div>
            <input
              type="search"
              aria-label="Search products"
              placeholder="Product name"
              value={list.filter}
              onChange={(e) => list.setFilter(e.target.value)}
            />
          </div>
        </div>
        {!products && <Loading error={list.error} />}
        {products?.length === 0 && (
          <div className="card empty">
            <h2>No products here</h2>
            <p>Add your first product with a photo, a price and a short promise.</p>
          </div>
        )}
        {products?.length > 0 && (
          <div className="card tablewrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Status</th>
                  <th>Category</th>
                  <th className="num">Stock</th>
                  <th className="num">Price</th>
                  <th className="num">Margin</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const { _id, name, images, status, categoryID, stock, price, cost } = product;
                  const isLive = status === "Active";
                  return (
                    <tr key={_id}>
                      <td>
                        <div className="row" style={{ flexWrap: "nowrap" }}>
                          {images[0] ? <img className="thumb" src={images[0]} alt="" /> : <span className="thumb" />}
                          <Link to={`${base}/products/${_id}`}>{name}</Link>
                        </div>
                      </td>
                      <td>
                        <ActionButton
                          className="switch"
                          role="switch"
                          aria-checked={isLive}
                          aria-label={`${name}: live in the store`}
                          onClick={() => toggle(product)}
                        >
                          <i aria-hidden="true" />
                          {isLive ? "Live" : "Hidden"}
                        </ActionButton>
                      </td>
                      <td>{categoryID?.name || "–"}</td>
                      <td className="num">{stock ?? "–"}</td>
                      <td className="num">{formatPrice(price, store.currency)}</td>
                      <td className="num">{cost && price ? `${Math.round(((price - cost) / price) * 100)} %` : "–"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <Pages page={list.page} totalPages={list.totalPages} onChange={list.setPage} />
      </div>
    </>
  );
}

export default Products;
