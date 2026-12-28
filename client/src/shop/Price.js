import React from "react";
import { formatPrice } from "../utils/format";

function Price({ product, currency, big }) {
  const { price, comparePrice } = product;
  return (
    <p className={`price ${big ? "big" : ""}`}>
      <strong>{formatPrice(price, currency)}</strong>
      {comparePrice && (
        <>
          <s>
            <span className="sr">Old price </span>
            {formatPrice(comparePrice, currency)}
          </s>
          <span className="off">−{Math.round((1 - price / comparePrice) * 100)} %</span>
        </>
      )}
    </p>
  );
}

export default Price;
