import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../../utils/api";
import { formatPrice } from "../../utils/format";

function ShopProduct({ shop, base }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [image, setImage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setProduct(null);
    setError("");
    api
      .get(`/shop/${shop.name}/product/${id}`)
      .then(({ data }) => {
        setProduct(data);
        setImage(data.images[0] || "");
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, [shop.name, id]);

  if (error) {
    return (
      <p>
        {error}. <Link to={base}>Back to the shop</Link>
      </p>
    );
  }
  if (!product) return <p>Loading...</p>;

  return (
    <div className="row g-5">
      {image && (
        <div className="col-md-6">
          <img src={image} alt={product.name} className="img-fluid rounded border" />
          {product.images.length > 1 && (
            <div className="d-flex flex-wrap gap-2 mt-3">
              {product.images.map((url, index) => (
                <button
                  key={url}
                  type="button"
                  className={`btn p-1 ${url === image ? "border-primary" : "border"}`}
                  aria-label={`Image ${index + 1}`}
                  onClick={() => setImage(url)}
                >
                  <img src={url} alt="" className="rounded shop-thumbnail" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      <div className="col-md-6">
        <Link to={`${base}/category/${product.categoryID._id}`}>{product.categoryID.name}</Link>
        <h1 className="mt-2">{product.name}</h1>
        <h3>{formatPrice(product.price)}</h3>
        <Link to={base} className="btn btn-primary mt-3">
          Back to the shop
        </Link>
      </div>
    </div>
  );
}

export default ShopProduct;
