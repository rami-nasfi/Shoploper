import React, { useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import MainNavigation from "./themes/MainNavigation";
import CategoryListCard from "./themes/CategoryListCard";
import ProductListCard from "./themes/ProductListCard";
import Footer from "./themes/Footer";
import { useTheme } from "../contexts/ThemeContext";
import { useStoreID } from "../App";
import { useStore } from "../contexts/StoreContext";
import { THEMES } from "../utils/options";
import "../styles/Shop.css";
import api, { getErrorMessage } from "../utils/api";

// Preview of the online shop, the menu can be edited and moved with drag and drop
function Themes() {
  const { theme, setTheme } = useTheme();
  const { currency } = useStore();
  const { storeID } = useContext(useStoreID);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    if (!storeID) return;
    const params = { storeID, status: "Active", perPage: 8 };
    Promise.all([api.get(`/theme/${storeID}`), api.get("/category", { params }), api.get("/product", { params })])
      .then(([themeRes, categoryRes, productRes]) => {
        setTheme(themeRes.data);
        setCategories(categoryRes.data.categories);
        setProducts(productRes.data.products);
      })
      .catch((error) => toast.error(getErrorMessage(error)));
  }, [storeID, setTheme]);

  const style = theme.style || "classic";

  // Show the new style at once, and go back if it was not saved
  const chooseStyle = async (name) => {
    setTheme((old) => ({ ...old, style: name }));
    try {
      await api.put(`/theme/${storeID}`, { style: name });
      toast.success("Theme saved!");
    } catch (error) {
      setTheme((old) => ({ ...old, style }));
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="container pb-5">
      <h2>Theme</h2>
      <div className="row g-3 my-2">
        {THEMES.map(({ name, label, text }) => (
          <div className="col-md-4" key={name}>
            <button
              type="button"
              aria-pressed={style === name}
              className={`btn text-start w-100 h-100 p-3 border border-2 ${style === name ? "border-primary" : ""}`}
              onClick={() => chooseStyle(name)}
            >
              <span className={`shop shop-${name} theme-swatch d-flex align-items-center gap-2 rounded border px-3 mb-2`}>
                <span className="shop-name">Aa</span>
                <span className="btn btn-primary btn-sm pe-none">Order</span>
              </span>
              <strong className="d-block">
                {label} {style === name && "(used now)"}
              </strong>
              <small>{text}</small>
            </button>
          </div>
        ))}
      </div>
      <p className="mb-4">Move the mouse over the menu to add an item. Click an item to edit it, or drag it to change the order.</p>
      <div className={`d-flex flex-column gap-5 border rounded p-3 shop shop-${style}`} data-bs-theme={style === "bold" ? "dark" : "light"}>
        <MainNavigation />
        <CategoryListCard categories={categories} />
        <ProductListCard products={products} currency={currency} />
        <Footer />
      </div>
    </div>
  );
}

export default Themes;
