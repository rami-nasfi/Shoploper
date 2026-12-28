import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../utils/api";
import { formatPrice } from "../utils/format";
import { countVisit, getVisitor } from "./visit";

// The order form. quote has the prices of the server, and zoneID and code are kept by the
// page because they change the quote.
function Checkout({ shop, base, items, quote, ready, reload, zoneID, setZoneID, code, setCode, onOrdered }) {
  const navigate = useNavigate();
  const { currency, dial, zones, accounts, cashOnDelivery } = shop;
  const payments = [...(cashOnDelivery ? ["cash"] : []), ...accounts.map(({ operator }) => operator)];
  const [form, setForm] = useState({ name: "", phone: "", address: "", note: "", paymentReference: "" });
  const [payment, setPayment] = useState(payments[0]);
  const [codeText, setCodeText] = useState(code);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const started = useRef(false);

  if (!shop.isOpen) return <p className="sold">This store is closed for now.</p>;
  if (!payments.length) return <p className="sold">This store is not taking orders at the moment.</p>;

  const price = (value) => formatPrice(value, currency);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const account = accounts.find(({ operator }) => operator === payment);

  // The first field that is touched counts as "started an order"
  const start = () => {
    if (started.current) return;
    started.current = true;
    countVisit(shop.name, { checkout: true });
  };

  const send = async (e) => {
    e.preventDefault();
    setError("");
    setSending(true);
    try {
      const { data } = await api.post(`/shop/${shop.name}/order`, {
        ...form,
        items,
        zoneID,
        code,
        paymentMethod: account ? "mobile_money" : "cash",
        paymentOperator: account?.operator,
        expectedTotal: quote.total,
        visitorID: getVisitor(shop.name).id,
      });
      onOrdered?.();
      navigate(`${base}/thanks`, { state: { order: data, name: form.name, address: form.address } });
    } catch (err) {
      setError(getErrorMessage(err));
      setSending(false);
      // 409: a price or a product changed, so show the new total
      if (err.response?.status === 409) reload();
    }
  };

  return (
    <form className="checkout" id="order" onSubmit={send} onFocus={start}>
      <h2>Order now</h2>
      <label>
        Full name
        <input name="name" autoComplete="name" required minLength={2} maxLength={80} value={form.name} onChange={change} />
      </label>
      <label>
        Phone number
        <input
          name="phone"
          type="tel"
          autoComplete="tel"
          required
          placeholder={dial ? `Without +${dial}` : "+216 20 123 456"}
          value={form.phone}
          onChange={change}
        />
      </label>
      {zones.length > 0 && (
        <label>
          Delivery area
          <select name="zone" required value={zoneID} onChange={(e) => setZoneID(e.target.value)}>
            <option value="" disabled>
              Choose…
            </option>
            {zones.map(({ _id, name, fee, delay }) => (
              <option key={_id} value={_id}>
                {[name, fee ? price(fee) : "free", delay].filter(Boolean).join(" · ")}
              </option>
            ))}
          </select>
        </label>
      )}
      <label>
        Neighborhood and landmark
        <input name="address" autoComplete="street-address" required maxLength={300} value={form.address} onChange={change} />
      </label>
      <label>
        Note (optional)
        <input name="note" maxLength={300} value={form.note} onChange={change} />
      </label>

      <fieldset className="pays">
        <legend>Payment</legend>
        {payments.map((option) => (
          <label key={option}>
            <input type="radio" name="payment" checked={payment === option} onChange={() => setPayment(option)} />
            <span>{option === "cash" ? "On delivery" : option}</span>
          </label>
        ))}
      </fieldset>
      {account && (
        <div className="paybox">
          <p>
            Send <strong>{quote && ready ? price(quote.total) : "..."}</strong> with {account.operator} to <strong>{account.number}</strong> ({account.holder}
            ), then write the reference here.
          </p>
          <div className="inline">
            <label>
              Transaction reference
              <input name="paymentReference" required maxLength={60} value={form.paymentReference} onChange={change} />
            </label>
          </div>
        </div>
      )}

      <details className="code">
        <summary>I have a discount code</summary>
        <div>
          <input aria-label="Discount code" maxLength={20} autoCapitalize="characters" value={codeText} onChange={(e) => setCodeText(e.target.value)} />
          <button type="button" className="ghost" onClick={() => setCode(codeText.trim())}>
            Apply
          </button>
        </div>
        <p role="status">{code && ready && (quote?.codeError || `Code ${quote?.code} is applied`)}</p>
      </details>

      {quote && <Summary quote={quote} hasZones={zones.length > 0} price={price} ready={ready} />}
      {quote?.problem && (
        <p className="error" role="alert">
          {quote.problem}
        </p>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="cta" disabled={sending || !ready || Boolean(quote?.problem)}>
        {sending ? "Sending..." : `Order${quote && ready ? ` · ${price(quote.total)}` : ""}`}
      </button>
      <p className="fine">{account ? "The store checks your payment, then calls you before the delivery." : "Pay in cash when you receive it. We call you first to confirm."}</p>
    </form>
  );
}

const Summary = ({ quote, hasZones, price, ready }) => (
  <>
    {quote.missingForFree !== null && <p className="free">Only {price(quote.missingForFree)} more for free delivery</p>}
    <dl className="sum" aria-busy={!ready}>
      <div>
        <dt>Subtotal</dt>
        <dd>{price(quote.subtotal)}</dd>
      </div>
      {quote.discount > 0 && (
        <div className="minus">
          <dt>Offer</dt>
          <dd>−{price(quote.discount)}</dd>
        </div>
      )}
      {quote.codeDiscount > 0 && (
        <div className="minus">
          <dt>Code {quote.code}</dt>
          <dd>−{price(quote.codeDiscount)}</dd>
        </div>
      )}
      <div>
        <dt>Delivery</dt>
        <dd>{hasZones && !quote.zone && !quote.freeDelivery ? "Choose the area" : quote.deliveryFee ? price(quote.deliveryFee) : "Free"}</dd>
      </div>
      <div className="tot">
        <dt>Total</dt>
        <dd>{price(quote.total)}</dd>
      </div>
    </dl>
  </>
);

export default Checkout;
