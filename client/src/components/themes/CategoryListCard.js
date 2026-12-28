import React from "react";
import CategoryCard from "./CategoryCard";

function CategoryListCard({ categories }) {
  return (
    <div>
      <h2>Featured Categories</h2>
      {categories.length === 0 && <p>Your active categories will be shown here.</p>}
      <div className="row g-4 row-cols-lg-4 row-cols-2 mx-0">
        {categories.map((category) => (
          <CategoryCard key={category._id} category={category} />
        ))}
      </div>
    </div>
  );
}

export default CategoryListCard;
