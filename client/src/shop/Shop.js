import React, { useEffect, useState } from "react";
import { Link, Route, Routes, useLocation, useParams } from "react-router-dom";
import useLoad from "../hooks/useLoad";
import { whatsappLink } from "../utils/format";
import { textOn } from "../utils/themes";
import Cart from "./Cart";
import { CartProvider, useCart } from "./CartContext";
import Footer from "./Footer";
import ProductList from "./ProductList";
import ProductPage from "./ProductPage";
import Thanks from "./Thanks";

// Inside the Design page, the shop shows the changes before they are published
const useDraft = () => {
  const [draft, setDraft] = useState(null);
  useEffect(() => {
    if (window.parent === window) return;
    const receive = ({ origin, data }) => {
      if (origin === window.location.origin && data?.type === "design") setDraft(data.design);
    };
    window.addEventListener("message", receive);
    window.parent.postMessage({ type: "shop-ready" }, window.location.origin);
    return () => window.removeEventListener("message", receive);
  }, []);
  return draft;
};

// The public page of one store: /store/my-shop. No login is needed.
function Shop() {
  const { name } = useParams();
  const { data, error } = useLoad(`/shop/${encodeURIComponent(name)}`);
  const draft = useDraft();

  useEffect(() => {
    if (!data) return;
    document.title = data.name;
    return () => {
      document.title = "Shoploper";
    };
  }, [data]);

  if (error) return <Message title="Store not available" text={error} />;
  if (!data) return <Message title="Loading the store..." text="The first visit can take about a minute." />;

  const shop = draft ? { ...data, design: { ...data.design, ...draft } } : data;
  if (!shop.isOpen && !draft) return <Message title={shop.name} text="This store is closed for now. Please come back later." />;
  return (
    <CartProvider key={shop.name} shopName={shop.name}>
      <Page shop={shop} base={`/store/${shop.name}`} />
    </CartProvider>
  );
}

function Page({ shop, base }) {
  const { accent, style, shape, show, homeProductID } = shop.design;
  const { pathname } = useLocation();

  // The braces matter: new browsers return a promise from scrollTo, and React would call it as a clean-up
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div
      className="shop"
      data-theme={style}
      data-shape={shape}
      data-bar={show.orderBar}
      style={{ "--accent": accent, "--on-accent": textOn(accent) }}
    >
      <Top shop={shop} base={base} />
      <main>
        <Routes>
          <Route
            path="/"
            element={homeProductID ? <ProductPage shop={shop} base={base} productID={homeProductID} /> : <ProductList shop={shop} base={base} home />}
          />
          <Route path="products" element={<ProductList shop={shop} base={base} />} />
          <Route path="category/:categoryID" element={<ProductList key={pathname} shop={shop} base={base} />} />
          <Route path="product/:id" element={<ProductPage shop={shop} base={base} />} />
          <Route path="cart" element={<Cart shop={shop} base={base} />} />
          <Route path="thanks" element={<Thanks shop={shop} base={base} />} />
          <Route
            path="policy"
            element={
              <div className="wrap policy">
                <h1>Returns and legal</h1>
                <p>{shop.policy}</p>
              </div>
            }
          />
          <Route path="*" element={<p className="wrap blank">This page does not exist.</p>} />
        </Routes>
      </main>
      <Footer shop={shop} base={base} />
    </div>
  );
}

// The colors of the top bar: the ones of the theme, soft, or the color of the shop
const TOP_COLORS = {
  theme: { background: "var(--pop, var(--bg))", color: "var(--ink)" },
  soft: { background: "var(--tint)", color: "var(--ink)" },
  color: { background: "var(--accent)", color: "var(--on-accent)" },
};

function Top({ shop, base }) {
  const { count } = useCart();
  const { announcement, logo, logoPlace, stickyTop, topBar, style, nav } = shop.design;
  // The pink of "Éclat" is only for its big picture
  const colors = topBar === "theme" && style === "eclat" ? { background: "var(--bg)", color: "var(--ink)" } : TOP_COLORS[topBar];

  // Without a saved menu, show the categories. "#" is a link of an old version that goes nowhere.
  const menu = nav.length ? nav.filter(({ link }) => link !== "#") : shop.categories.map(({ _id, name }) => ({ index: _id, text: name, link: `category/${_id}` }));

  return (
    <>
      {announcement && <p className="announce">{announcement}</p>}
      <header className="top" data-place={logoPlace} data-sticky={stickyTop} style={colors}>
        <Link className="brand" to={base}>
          {logo ? <img src={logo} alt={shop.name} /> : shop.name}
        </Link>
        <nav className="menu" aria-label="Menu">
          {menu.map(({ index, text, link }) => (
            <MenuLink key={index} shop={shop} base={base} link={link}>
              {text}
            </MenuLink>
          ))}
        </nav>
        <Link className="cartlink" to={`${base}/cart`}>
          Cart {count > 0 && <b>{count}</b>}
        </Link>
      </header>
    </>
  );
}

const MenuLink = ({ shop, base, link, children }) => {
  if (link === "whatsapp") {
    return (
      shop.whatsapp && (
        <a href={whatsappLink(shop.whatsapp, `Hello ${shop.name}`)} target="_blank" rel="noreferrer">
          {children}
        </a>
      )
    );
  }
  return <Link to={`${base}/${link.replace(/^\//, "")}`}>{children}</Link>;
};

const Message = ({ title, text }) => (
  <main className="shop">
    <div className="wrap blank">
      <h1>{title}</h1>
      <p>{text}</p>
    </div>
  </main>
);

export default Shop;
