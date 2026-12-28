import React from "react";
import { Link } from "react-router-dom";

// With "to" the whole card is a link (public shop), without it only a preview
function CategoryCard({ category, to }) {
  return (
    <div className="col ps-0">
      <div className="card h-100">
        <div className="card-body d-flex flex-column justify-content-center align-items-center">
          {category.image && <img src={category.image} alt="" className="theme-category-img" />}
          <h6 className="card-subtitle mt-2">
            {to ? (
              <Link to={to} className="stretched-link text-decoration-none">
                {category.name}
              </Link>
            ) : (
              category.name
            )}
          </h6>
        </div>
      </div>
    </div>
  );
}

export default CategoryCard;
