import React, { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import useLoad from "../hooks/useLoad";
import BuyBox from "./BuyBox";
import Price from "./Price";
import { Faq, Gallery, Rating, Reviews } from "./ProductParts";
import { countVisit } from "./visit";

// One layout for each theme. They show the same parts in another order.
const Marche = ({ product, shop, show, buyBox }) => (
  <>
    <div className="wrap m-top">
      <div className="m-media">
        <Gallery product={product} />
        <p className="desc">{product.description}</p>
      </div>
      <div>
        <h1>{product.name}</h1>
        {show.reviews && <Rating rating={product.rating} />}
        <p className="lead">{product.summary}</p>
        <Price product={product} currency={shop.currency} big />
        {buyBox}
      </div>
    </div>
    {show.benefits && product.benefits.length > 0 && (
      <section className="m-ben">
        <ul className="wrap">
          {product.benefits.map(({ title, text }) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </section>
    )}
    <div className="wrap">
      {show.reviews && <Reviews shop={shop} product={product} />}
      {show.faq && <Faq product={product} />}
    </div>
  </>
);

const Eclat = ({ product, shop, show, buyBox }) => {
  const [mainImage, ...otherImages] = product.images;
  return (
    <>
      <section className="e-hero">
        <div className="side-space">
          <h1>{product.name}</h1>
          <p className="lead">{product.summary}</p>
          {show.reviews && <Rating rating={product.rating} />}
          <Price product={product} currency={shop.currency} big />
          <a className="cta" href="#order">
            Order
          </a>
        </div>
        {mainImage && <img src={mainImage} alt={product.name} />}
      </section>
      {product.description && <p className="e-text">{product.description}</p>}
      {show.benefits && product.benefits.length > 0 && (
        <section className="wrap e-ben">
          {product.benefits.map(({ title, text }, index) => (
            <div key={title} className={otherImages[index] ? "" : "plain"}>
              {otherImages[index] && <img src={otherImages[index]} alt="" loading="lazy" />}
              <div>
                <h2>{title}</h2>
                <p>{text}</p>
              </div>
            </div>
          ))}
        </section>
      )}
      <section className="e-order">
        <div>{buyBox}</div>
      </section>
      <div className="wrap">
        {show.reviews && <Reviews shop={shop} product={product} />}
        {show.faq && <Faq product={product} />}
      </div>
    </>
  );
};

const Volt = ({ product, shop, show, buyBox }) => (
  <>
    <section className="v-hero">
      <h1>{product.name}</h1>
      <p className="lead">{product.summary}</p>
      {product.images[0] && <img src={product.images[0]} alt={product.name} />}
      <Price product={product} currency={shop.currency} big />
      <a className="cta" href="#order">
        Order
      </a>
      {show.reviews && <Rating rating={product.rating} />}
    </section>
    {show.benefits && product.benefits.length > 0 && (
      <dl className="wrap v-spec">
        {product.benefits.map(({ title, text }) => (
          <div key={title}>
            <dt>{title}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    )}
    <div className="wrap v-main">
      <div>
        <Gallery product={product} />
        <p className="desc">{product.description}</p>
        {show.faq && <Faq product={product} />}
      </div>
      <div className="v-buy">{buyBox}</div>
    </div>
    {show.reviews && (
      <div className="wrap">
        <Reviews shop={shop} product={product} />
      </div>
    )}
  </>
);

const LAYOUTS = { marche: Marche, eclat: Eclat, volt: Volt };

// The product comes from the address, or from the home page when the shop sells one main product
function ProductPage({ shop, base, productID }) {
  const params = useParams();
  const id = productID || params.id;
  const { data: product, error } = useLoad(`/shop/${shop.name}/product/${id}`);
  const { style, show } = shop.design;

  useEffect(() => {
    countVisit(shop.name, { productID: id });
  }, [shop.name, id]);

  if (error) {
    return (
      <div className="wrap blank">
        <h1>{error}</h1>
        <Link className="cta" to={`${base}/products`}>
          See the products
        </Link>
      </div>
    );
  }
  // The second condition: the visitor opened another product, its data is not there yet
  if (!product || product._id !== id) return <p className="wrap blank">Loading...</p>;

  const Layout = LAYOUTS[style];
  return (
    <>
      <Layout product={product} shop={shop} show={show} buyBox={<BuyBox key={id} shop={shop} base={base} product={product} />} />
      {show.orderBar && !product.soldOut && (
        <div className="sticky">
          <Price product={product} currency={shop.currency} />
          <a className="cta small" href="#order">
            Order
          </a>
        </div>
      )}
    </>
  );
}

export default ProductPage;
