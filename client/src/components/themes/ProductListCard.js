import React from "react";
import ProductCard from "./ProductCard";

function ProductListCard({ products, currency }) {
  return (
    <div>
      <h2>Featured Products</h2>
      {products.length === 0 && <p>Your active products will be shown here.</p>}
      <div className="row g-4 row-cols-lg-4 row-cols-2 row-cols-md-3 mx-0">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} currency={currency} />
        ))}
      </div>
    </div>
  );
}

export default ProductListCard;
