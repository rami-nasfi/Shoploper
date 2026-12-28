import React, { useEffect, useState } from "react";
import { Link, Route, Routes, useParams } from "react-router-dom";
import { FaCartShopping, FaWhatsapp } from "react-icons/fa6";
import "../../styles/Shop.css";
import api, { getErrorMessage } from "../../utils/api";
import { whatsappLink } from "../../utils/format";
import { CartProvider, useCart } from "./CartContext";
import ShopCart from "./ShopCart";
import ShopHome from "./ShopHome";
import ShopProduct from "./ShopProduct";

// Counts the visit. The browser remembers the last day, so the server learns nothing about the visitor.
const countVisit = (name) => {
  // The team looking at its own shop is not a visitor
  if (localStorage.getItem("token")) return;
  const key = `visit-${name}`;
  const today = new Date().toISOString().slice(0, 10);
  const isNew = localStorage.getItem(key) !== today;
  localStorage.setItem(key, today);
  // The shop works the same if this fails
  api.post(`/shop/${name}/visit`, { isNew }).catch(() => {});
};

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
        countVisit(data.name);
      })
      .catch((err) => setError(getErrorMessage(err)));
    return () => {
      document.title = "Shoploper";
    };
  }, [name]);

  if (error) return <ShopMessage title="Store not available" text={error} />;
  if (!shop) return <ShopMessage title="Loading the store..." text="The first visit can take about a minute." />;

  return (
    <CartProvider key={shop.name} shopName={shop.name}>
      <ShopLayout shop={shop} />
    </CartProvider>
  );
}

function ShopLayout({ shop }) {
  const { count } = useCart();
  const base = `/store/${shop.name}`;
  // Without a saved menu, show the categories
  const menu = shop.menu.length
    ? shop.menu
    : [{ index: 0, text: "Home", link: "/" }, ...shop.categories.map(({ _id, name: text }) => ({ index: _id, text, link: `category/${_id}` }))];

  return (
    <div className={`shop shop-${shop.style} d-flex flex-column min-vh-100`} data-bs-theme={shop.style === "bold" ? "dark" : "light"}>
      <header className="shop-header border-bottom">
        <div className="container d-flex flex-wrap align-items-center gap-3 py-3">
          <Link to={base} className="shop-name h4 mb-0 text-decoration-none">
            {shop.name}
          </Link>
          <nav className="shop-menu d-flex flex-wrap gap-3 flex-grow-1" aria-label="Shop menu">
            {menu.map(({ index, text, link }) => (
              <Link key={index} to={`${base}/${link.replace(/^\//, "")}`} className="text-decoration-none">
                {text}
              </Link>
            ))}
          </nav>
          <Link to={`${base}/cart`} className="shop-cart btn btn-primary" aria-label={`Cart, ${count} products`}>
            <FaCartShopping className="me-2" />
            {count}
          </Link>
        </div>
      </header>
      <main className="container flex-grow-1 py-5">
        <Routes>
          <Route path="/" element={<ShopHome shop={shop} base={base} />} />
          <Route path="category/:categoryID" element={<ShopHome shop={shop} base={base} />} />
          <Route path="product/:id" element={<ShopProduct shop={shop} base={base} />} />
          <Route path="cart" element={<ShopCart shop={shop} base={base} />} />
          <Route path="*" element={<p>This page does not exist.</p>} />
        </Routes>
      </main>
      <footer className="border-top py-3 text-center text-body-secondary">
        {shop.whatsapp && (
          <a href={whatsappLink(shop.whatsapp, `Hello ${shop.name}`)} target="_blank" rel="noreferrer" className="d-block mb-2">
            <FaWhatsapp className="me-1" />
            Write to us on WhatsApp
          </a>
        )}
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
