import React, { useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import MainNavigation from "./themes/MainNavigation";
import CategoryListCard from "./themes/CategoryListCard";
import ProductListCard from "./themes/ProductListCard";
import Footer from "./themes/Footer";
import { useTheme } from "../contexts/ThemeContext";
import { useStoreID } from "../App";
import api, { getErrorMessage } from "../utils/api";

// Preview of the online shop, the menu can be edited and moved with drag and drop
function Themes() {
  const { setTheme } = useTheme();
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

  return (
    <div className="container">
      <h2>Theme</h2>
      <p className="mb-4">Move the mouse over the menu to add an item. Click an item to edit it, or drag it to change the order.</p>
      <div className="d-flex flex-column gap-5 border rounded p-3">
        <MainNavigation />
        <CategoryListCard categories={categories} />
        <ProductListCard products={products} />
        <Footer />
      </div>
    </div>
  );
}

export default Themes;
