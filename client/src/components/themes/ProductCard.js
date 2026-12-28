import React from "react";
import { formatPrice } from "../../utils/format";

function ProductCard({ product }) {
  return (
    <div className="col ps-0">
      <div className="card h-100">
        {product.images[0] && <img src={product.images[0]} className="card-img-top theme-card-img" alt={product.name} />}
        <div className="card-body">
          <small className="text-body-secondary">{product.categoryID?.name}</small>
          <h5 className="card-title">{product.name}</h5>
          <span>{formatPrice(product.price)}</span>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
