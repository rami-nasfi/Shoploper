import React from "react";

function CategoryCard({ category }) {
  return (
    <div className="col ps-0">
      <div className="card h-100">
        <div className="card-body d-flex flex-column justify-content-center align-items-center">
          {category.image && <img src={category.image} alt="" className="theme-category-img" />}
          <h6 className="card-subtitle mt-2 text-body-secondary">{category.name}</h6>
        </div>
      </div>
    </div>
  );
}

export default CategoryCard;
