import React from "react";
import { Link } from "react-router-dom";
import { formatPrice } from "../../utils/format";

// With "to" the whole card is a link (public shop), without it only a preview
function ProductCard({ product, currency, to }) {
  return (
    <div className="col ps-0">
      <div className="product-card card h-100">
        {product.images[0] && <img src={product.images[0]} className="card-img-top theme-card-img" alt={product.name} />}
        <div className="card-body">
          <small className="text-body-secondary">{product.categoryID?.name}</small>
          <h5 className="card-title">
            {to ? (
              <Link to={to} className="stretched-link text-decoration-none">
                {product.name}
              </Link>
            ) : (
              product.name
            )}
          </h5>
          <span className="product-price">{formatPrice(product.price, currency)}</span>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
