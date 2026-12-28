import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../../utils/api";
import Pagination from "../Pagination";
import CategoryCard from "../themes/CategoryCard";
import ProductCard from "../themes/ProductCard";

// The home page of the shop, or one of its categories
function ShopHome({ shop, base }) {
  const { categoryID } = useParams();
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const category = shop.categories.find(({ _id }) => _id === categoryID);

  useEffect(() => {
    setPage(1);
    setFilter("");
  }, [categoryID]);

  useEffect(() => {
    let current = true;
    const timer = setTimeout(() => {
      api
        .get(`/shop/${shop.name}/product`, { params: { category: categoryID, filter, page, perPage: 12 } })
        .then(({ data }) => {
          // Ignore an old answer if the visitor already asked for something else
          if (!current) return;
          setProducts(data.products);
          setTotalPages(data.totalPages);
          setError("");
        })
        .catch((err) => current && setError(getErrorMessage(err)));
    }, 250);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [shop.name, categoryID, filter, page]);

  return (
    <>
      {!categoryID && shop.description && (
        <section className="shop-hero mb-5">
          <h1>{shop.name}</h1>
          <p className="shop-description lead mb-0">{shop.description}</p>
        </section>
      )}

      {!categoryID && shop.categories.length > 0 && (
        <section className="mb-5">
          <h2 className="mb-3">Categories</h2>
          <div className="row g-4 row-cols-2 row-cols-lg-4 mx-0">
            {shop.categories.map((item) => (
              <CategoryCard key={item._id} category={item} to={`${base}/category/${item._id}`} />
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="d-flex flex-wrap justify-content-between gap-3 mb-3">
          <h2 className="mb-0">{categoryID ? category?.name || "Category" : "Products"}</h2>
          <input
            type="search"
            className="form-control w-auto"
            placeholder="Search product ...."
            aria-label="Search product"
            value={filter}
            onChange={(e) => {
              setPage(1);
              setFilter(e.target.value);
            }}
          />
        </div>
        {error && <p className="text-danger">{error}</p>}
        {!products && !error && <p>Loading...</p>}
        {products?.length === 0 && <p>No products found. {categoryID && <Link to={base}>See all the products</Link>}</p>}
        <div className="row g-4 row-cols-2 row-cols-md-3 row-cols-lg-4 mx-0 mb-4">
          {products?.map((product) => (
            <ProductCard key={product._id} product={product} currency={shop.currency} to={`${base}/product/${product._id}`} />
          ))}
        </div>
        {totalPages > 1 && <Pagination page={page} totalPages={totalPages} onChange={setPage} />}
      </section>
    </>
  );
}

export default ShopHome;
