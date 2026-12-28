import React, { useEffect, useState } from "react";
import { Link, Route, Routes, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../../utils/api";
import ShopHome from "./ShopHome";
import ShopProduct from "./ShopProduct";

// The public page of one store: /store/my-shop. No login is needed.
function Shop() {
  const { name } = useParams();
  const [shop, setShop] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setShop(null);
    setError("");
    api
      .get(`/shop/${encodeURIComponent(name)}`)
      .then(({ data }) => {
        setShop(data);
        document.title = data.name;
      })
      .catch((err) => setError(getErrorMessage(err)));
    return () => {
      document.title = "Shoploper";
    };
  }, [name]);

  if (error) return <ShopMessage title="Store not available" text={error} />;
  if (!shop) return <ShopMessage title="Loading the store..." text="The first visit can take about a minute." />;

  const base = `/store/${shop.name}`;
  // Without a saved menu, show the categories
  const menu = shop.menu.length
    ? shop.menu
    : [{ index: 0, text: "Home", link: "/" }, ...shop.categories.map(({ _id, name: text }) => ({ index: _id, text, link: `category/${_id}` }))];

  return (
    <div className="d-flex flex-column min-vh-100">
      <header className="border-bottom bg-body-tertiary">
        <div className="container d-flex flex-wrap align-items-center gap-3 py-3">
          <Link to={base} className="h4 mb-0 text-decoration-none">
            {shop.name}
          </Link>
          <nav className="d-flex flex-wrap gap-3" aria-label="Shop menu">
            {menu.map(({ index, text, link }) => (
              <Link key={index} to={`${base}/${link.replace(/^\//, "")}`} className="text-decoration-none">
                {text}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="container flex-grow-1 py-5">
        <Routes>
          <Route path="/" element={<ShopHome shop={shop} base={base} />} />
          <Route path="category/:categoryID" element={<ShopHome shop={shop} base={base} />} />
          <Route path="product/:id" element={<ShopProduct shop={shop} base={base} />} />
          <Route path="*" element={<p>This page does not exist.</p>} />
        </Routes>
      </main>
      <footer className="border-top py-3 text-center text-body-secondary">
        <small>
          © {new Date().getFullYear()} {shop.name}, made with Shoploper
        </small>
      </footer>
    </div>
  );
}

const ShopMessage = ({ title, text }) => (
  <div className="container d-flex flex-column justify-content-center align-items-center vh-100 text-center">
    <h2>{title}</h2>
    <p>{text}</p>
  </div>
);

export default Shop;
