import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { FaWhatsapp } from "react-icons/fa6";
import api, { getErrorMessage } from "../../utils/api";
import { formatPrice, whatsappLink } from "../../utils/format";
import { useCart } from "./CartContext";
import Quantity from "./Quantity";

function ShopProduct({ shop, base }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [image, setImage] = useState("");
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const { add } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    setProduct(null);
    setQuantity(1);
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

  const canOrder = shop.cashOnDelivery || shop.mobileMoney;
  const addToCart = () => {
    add(product._id, quantity);
    toast.success("Added to your cart");
  };
  const buyNow = () => {
    add(product._id, quantity);
    navigate(`${base}/cart`);
  };

  return (
    <div className="row g-4 g-lg-5">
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
        <p className="product-price h3">{formatPrice(product.price, shop.currency)}</p>
        {canOrder ? (
          <>
            <div className="my-4">
              <Quantity value={quantity} label="Quantity" onChange={setQuantity} />
            </div>
            <div className="d-flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary" onClick={buyNow}>
                Order now
              </button>
              <button type="button" className="btn btn-outline-secondary" onClick={addToCart}>
                Add to cart
              </button>
            </div>
            {shop.cashOnDelivery && <p className="text-body-secondary mt-3 mb-0">You can pay when you receive it.</p>}
          </>
        ) : (
          <p className="mt-3">This shop is not taking orders at the moment.</p>
        )}
        {shop.whatsapp && (
          <a
            href={whatsappLink(shop.whatsapp, `Hello, I have a question about ${product.name}: ${window.location.href}`)}
            target="_blank"
            rel="noreferrer"
            className="d-inline-block mt-3"
          >
            <FaWhatsapp className="me-1" />
            Ask a question on WhatsApp
          </a>
        )}
      </div>
    </div>
  );
}

export default ShopProduct;
