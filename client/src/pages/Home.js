import React from "react";
import { Link } from "react-router-dom";
import Logo from "../ui/Logo";
import Stall from "../ui/Stall";

const FEATURES = [
  ["Cash on delivery, done properly", "A short order form on the product page, then one tap to confirm the order on WhatsApp before you ship."],
  ["Mobile money your customers already use", "Show your Wave, Orange Money, MTN MoMo or Moov number. The customer sends the reference, you check and ship."],
  ["Offers that raise every order", "Quantity packs, buy X get Y, flash sales, discount codes and free delivery, each ready in a minute."],
  ["Reviews from real buyers", "Only a customer who received the product can write one. You read it, then publish it."],
  ["Know what works", "See how many people visit, where they come from and how many of them order."],
];

const COUNTRIES = [
  ["Benin", "MTN MoMo, Moov Money"],
  ["Burkina Faso", "Orange Money, Moov Money"],
  ["Cameroon", "MTN MoMo, Orange Money"],
  ["Côte d'Ivoire", "Orange Money, MTN MoMo, Moov Money, Wave"],
  ["Ghana", "MTN MoMo, Telecel Cash"],
  ["Kenya", "M-Pesa, Airtel Money"],
  ["Mali", "Orange Money, Moov Money"],
  ["Morocco", "Cash on delivery"],
  ["Nigeria", "OPay, PalmPay"],
  ["Senegal", "Orange Money, Wave"],
  ["Togo", "Mixx by Yas, Moov Money"],
  ["Tunisia", "D17, Flouci"],
];

const Home = () => (
  <div className="app home">
    <header>
      <Logo />
      <Link to="/login">Log in</Link>
    </header>
    <main>
      <section className="hero">
        <div>
          <h1>Open your online store and get paid the African way</h1>
          <p>Cash on delivery, mobile money and WhatsApp are built in. Sell from your phone, today.</p>
          <Link className="btn sun" to="/signup">
            Create my store
          </Link>
        </div>
        <Stall />
      </section>
      <section className="feat">
        <h2>Made for how people buy here</h2>
        <dl>
          {FEATURES.map(([title, text]) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="where">
        <h2>Ready in twelve countries</h2>
        <ul>
          {COUNTRIES.map(([name, operators]) => (
            <li key={name}>
              <b>{name}</b> {operators}
            </li>
          ))}
        </ul>
        <Link className="btn sun" to="/signup">
          Create my store
        </Link>
      </section>
    </main>
  </div>
);

export default Home;
