import React, { useState } from "react";
import { toast } from "react-toastify";
import { formatDateTime, formatPrice } from "../utils/format";
import { useCart } from "./CartContext";
import Checkout from "./Checkout";
import Stepper from "./Stepper";
import useQuote from "./useQuote";

// Everything to buy one product: choices, packs or quantity, and the order form
function BuyBox({ shop, base, product }) {
  const { packs, bogo, soldOut, left, saleEndsAt } = product;
  const hasPacks = packs.length > 0;
  const [options, setOptions] = useState(product.options.map(({ values }) => values[0]));
  const [quantity, setQuantity] = useState(hasPacks ? (packs.find(({ popular }) => popular) || packs[0]).quantity : 1);
  const [zoneID, setZoneID] = useState("");
  const [code, setCode] = useState("");
  const { add } = useCart();

  const line = { productID: product._id, options, quantity };
  const { quote, ready, reload } = useQuote(shop.name, { items: [line], zoneID, code });
  const price = (value) => formatPrice(value, shop.currency);

  if (soldOut) return <p className="sold">Sold out for now.</p>;

  const addToCart = () => {
    add(line);
    toast.success("Added to your cart");
  };

  return (
    <div className="buy">
      {saleEndsAt && <p className="left">Offer until {formatDateTime(saleEndsAt)}</p>}
      {left && <p className="left">Only {left} left</p>}

      {product.options.map(({ name, values }, index) => (
        <fieldset className="opts" key={name}>
          <legend>{name}</legend>
          <div>
            {values.map((value) => (
              <label key={value}>
                <input
                  type="radio"
                  name={`option-${index}`}
                  checked={options[index] === value}
                  onChange={() => setOptions(options.map((old, i) => (i === index ? value : old)))}
                />
                <span>{value}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}

      {hasPacks ? (
        <fieldset className="packs">
          <legend>Choose your pack</legend>
          {packs.map((pack) => (
            <label key={pack.quantity} className={pack.popular ? "pop" : ""}>
              <input type="radio" name="pack" checked={quantity === pack.quantity} onChange={() => setQuantity(pack.quantity)} />
              <span className="who">
                <b>{pack.label || `${pack.quantity} pieces`}</b>
                <small>
                  {pack.quantity} × {price(pack.total / pack.quantity)}
                </small>
              </span>
              <span className="amt">
                <b>{price(pack.total)}</b>
                {pack.saved > 0 && (
                  <small>
                    <span className="sr">You save </span>−{price(pack.saved)}
                  </small>
                )}
              </span>
              {pack.popular && <em>Our pick</em>}
            </label>
          ))}
        </fieldset>
      ) : (
        <Stepper value={quantity} label="Quantity" onChange={setQuantity} />
      )}
      {bogo && quantity !== bogo.buy + bogo.free && (
        <button type="button" className="bogo" onClick={() => setQuantity(bogo.buy + bogo.free)}>
          Take {bogo.buy + bogo.free}, {bogo.free} {bogo.free === 1 ? "is" : "are"} free
        </button>
      )}

      <button type="button" className="ghost wide" onClick={addToCart}>
        Add to cart
      </button>
      <Checkout {...{ shop, base, quote, ready, reload, zoneID, setZoneID, code, setCode }} items={[line]} />
    </div>
  );
}

export default BuyBox;
