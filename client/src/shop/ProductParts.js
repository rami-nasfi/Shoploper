import React, { useState } from "react";
import api, { getErrorMessage } from "../utils/api";
import { formatDate } from "../utils/format";

export function Gallery({ product }) {
  const { images, name } = product;
  const [index, setIndex] = useState(0);
  if (!images.length) return <span className="noimg" />;

  return (
    <div className="gallery">
      <img className="main" src={images[index]} alt={name} width="1000" height="1000" />
      {images.length > 1 && (
        <div className="thumbs">
          {images.map((image, i) => (
            <button key={image} type="button" aria-label={`Photo ${i + 1}`} aria-pressed={i === index} onClick={() => setIndex(i)}>
              <img src={image} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const Stars = ({ count }) => (
  <p className="rstars" role="img" aria-label={`${count} of 5`}>
    {"★".repeat(count)}
    <i>{"★".repeat(5 - count)}</i>
  </p>
);

export const Rating = ({ rating }) =>
  rating.count > 0 && (
    <a href="#reviews" className="rating">
      <span aria-hidden="true">★</span> {rating.average}/5{" "}
      <u>
        {rating.count} {rating.count === 1 ? "review" : "reviews"}
      </u>
    </a>
  );

export const Reviews = ({ shop, product }) => {
  const { reviews, rating } = product;
  return (
    <section className="reviews" id="reviews">
      <h2>
        What buyers say {rating.count > 0 && <small>{`${rating.average}/5 · ${rating.count}`}</small>}
      </h2>
      <div className="rgrid">
        {reviews.map(({ _id, name, stars, text, createdAt }) => (
          <article key={_id}>
            <Stars count={stars} />
            <p>{text}</p>
            <footer>
              <b>{name}</b>
              <br />
              <small>{formatDate(createdAt)}, after a real order</small>
            </footer>
          </article>
        ))}
      </div>
      <WriteReview shop={shop} product={product} />
    </section>
  );
};

function WriteReview({ shop, product }) {
  const [form, setForm] = useState({ number: "", phone: "", name: "", text: "" });
  const [stars, setStars] = useState(0);
  const [message, setMessage] = useState(null);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const send = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post(`/shop/${shop.name}/product/${product._id}/review`, { ...form, number: form.number.replace("#", ""), stars });
      setMessage({ done: true, text: data.message });
    } catch (error) {
      setMessage({ text: getErrorMessage(error) });
    }
  };

  return (
    <details className="writereview">
      <summary>You received it? Write a review</summary>
      {message?.done ? (
        <p role="status">{message.text}</p>
      ) : (
        <form className="inline" onSubmit={send}>
          <p className="fine">Your order number and phone show that you bought it. They are not published.</p>
          <label>
            Order number
            <input name="number" inputMode="numeric" required maxLength={12} value={form.number} onChange={change} />
          </label>
          <label>
            Phone number of the order
            <input name="phone" type="tel" required value={form.phone} onChange={change} />
          </label>
          <label>
            Name shown
            <input name="name" required maxLength={60} value={form.name} onChange={change} />
          </label>
          <div className="rate" role="radiogroup" aria-label="Stars">
            {[1, 2, 3, 4, 5].map((value) => (
              <label key={value} className={value <= stars ? "on" : ""}>
                <input type="radio" className="sr" name="stars" required checked={stars === value} aria-label={`${value} of 5`} onChange={() => setStars(value)} />
                <span aria-hidden="true">★</span>
              </label>
            ))}
          </div>
          <label>
            Your review
            <textarea name="text" required maxLength={1000} value={form.text} onChange={change} />
          </label>
          {message && (
            <p className="error" role="alert">
              {message.text}
            </p>
          )}
          <button className="ghost">Send the review</button>
        </form>
      )}
    </details>
  );
}

export const Faq = ({ product }) =>
  product.faq.length > 0 && (
    <section className="faq">
      <h2>Your questions</h2>
      {product.faq.map(({ question, answer }) => (
        <details key={question}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
    </section>
  );
