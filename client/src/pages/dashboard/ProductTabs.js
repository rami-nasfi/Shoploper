import React from "react";
import { NavLink } from "react-router-dom";
import { useStore } from "../../layout/StoreLayout";

const ProductTabs = () => {
  const { base } = useStore();
  return (
    <nav className="tabs" aria-label="Products and categories">
      <NavLink to={`${base}/products`}>Products</NavLink>
      <NavLink to={`${base}/categories`}>Categories</NavLink>
    </nav>
  );
};

export default ProductTabs;
