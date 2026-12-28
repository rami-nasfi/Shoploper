import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import useLoad from "../hooks/useLoad";
import Price from "./Price";
import { countVisit } from "./visit";

const PER_PAGE = 12;

const HERO = { marche: "m-hero", eclat: "e-hero", volt: "v-hero" };

// All the products, or the ones of a category. "home" adds the big picture at the top.
function ProductList({ shop, base, home }) {
  const { categoryID } = useParams();
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");
  const [count, setCount] = useState(PER_PAGE);
  const { data, error } = useLoad(`/shop/${shop.name}/product`, { category: categoryID, filter: search, perPage: count });
  const category = shop.categories.find(({ _id }) => _id === categoryID);
  const { style } = shop.design;

  useEffect(() => {
    countVisit(shop.name);
  }, [shop.name, categoryID]);

  // Wait a little while the visitor types
  useEffect(() => {
    const timer = setTimeout(() => setSearch(filter), 300);
    return () => clearTimeout(timer);
  }, [filter]);

  const products = data?.products;
  const cover = products?.find(({ images }) => images.length)?.images[0];

  return (
    <>
      {home && (
        <section className={HERO[style]}>
          {style === "volt" ? (
            <>
              <h1>{shop.name}</h1>
              {cover && <img src={cover} alt="" />}
              <a className="cta" href="#products">
                See products
              </a>
            </>
          ) : (
            <>
              <div className="side-space">
                <h1>{shop.name}</h1>
                <a className="cta" href="#products">
                  See products
                </a>
              </div>
              {cover && <img src={cover} alt="" />}
            </>
          )}
        </section>
      )}
      <section className="wrap" id="products">
        {home && shop.categories.length > 1 && (
          <nav className="cats" aria-label="Categories">
            {shop.categories.map(({ _id, name }) => (
              <Link key={_id} className="ghost" to={`${base}/category/${_id}`}>
                {name}
              </Link>
            ))}
          </nav>
        )}
        <div className="search">
          {home ? <h2>Products</h2> : <h1>{categoryID ? category?.name || "Category" : "Products"}</h1>}
          <input type="search" aria-label="Search a product" placeholder="Search" value={filter} onChange={(e) => setFilter(e.target.value)} />
        </div>
        {error && <p className="error">{error}</p>}
        {!products && !error && <p className="blank">Loading...</p>}
        {products?.length === 0 && <p className="blank">No products here yet.</p>}
        <div className={style === "eclat" ? "e-list" : "pgrid"}>
          {products?.map((product) => (
            <Link key={product._id} className="pcard" to={`${base}/product/${product._id}`}>
              {product.images[0] ? <img src={product.images[0]} alt="" width="600" height="600" loading="lazy" /> : <span className="noimg" />}
              <h3>{product.name}</h3>
              {style === "eclat" && product.summary && <p>{product.summary}</p>}
              <Price product={product} currency={shop.currency} />
              {product.soldOut && <p className="left">Sold out</p>}
            </Link>
          ))}
        </div>
        {data?.totalPages > 1 && (
          <button type="button" className="rmore" onClick={() => setCount(count + PER_PAGE)}>
            Show more
          </button>
        )}
      </section>
    </>
  );
}

export default ProductList;
