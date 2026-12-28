import React, { useState } from "react";
import api, { getErrorMessage } from "../../utils/api";
import { formatPrice } from "../../utils/format";

function CheckoutForm({ shop, items, total, ready, onDone, onChanged }) {
  const { cashOnDelivery, mobileMoney, dial, currency } = shop;
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    note: "",
    paymentMethod: cashOnDelivery ? "cash" : "mobile_money",
    paymentReference: "",
  });
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  if (!cashOnDelivery && !mobileMoney) return <p>This shop is not taking orders at the moment.</p>;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSending(true);
    try {
      const { data } = await api.post(`/shop/${shop.name}/order`, { ...form, items, expectedTotal: total });
      onDone({ ...data, name: form.name, address: form.address });
    } catch (err) {
      setSending(false);
      if (err.response?.status === 409) onChanged(getErrorMessage(err));
      else setError(getErrorMessage(err));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card">
      <div className="card-body p-4 d-flex flex-column gap-3">
        <h2 className="h4 mb-0">Delivery</h2>
        <div>
          <label htmlFor="name" className="form-label">
            Name
          </label>
          <input id="name" name="name" className="form-control" autoComplete="name" maxLength={80} value={form.name} onChange={handleChange} required />
        </div>
        <div>
          <label htmlFor="phone" className="form-label">
            Phone
          </label>
          <div className="input-group">
            {dial && <span className="input-group-text">+{dial}</span>}
            <input
              id="phone"
              name="phone"
              type="tel"
              className="form-control"
              autoComplete={dial ? "tel-national" : "tel"}
              placeholder={dial ? "" : "+216 20 123 456"}
              value={form.phone}
              onChange={handleChange}
              required
            />
          </div>
        </div>
        <div>
          <label htmlFor="address" className="form-label">
            Address
          </label>
          <textarea
            id="address"
            name="address"
            rows={2}
            className="form-control"
            autoComplete="street-address"
            placeholder="City, area, street, and a place that is easy to find"
            maxLength={200}
            value={form.address}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label htmlFor="note" className="form-label">
            Note (optional)
          </label>
          <input id="note" name="note" className="form-control" maxLength={300} value={form.note} onChange={handleChange} />
        </div>

        <fieldset>
          <legend className="h4">Payment</legend>
          {cashOnDelivery && (
            <PaymentOption value="cash" label="Cash on delivery" selected={form.paymentMethod} onChange={handleChange} />
          )}
          {mobileMoney && (
            <PaymentOption value="mobile_money" label={mobileMoney.operator} selected={form.paymentMethod} onChange={handleChange} />
          )}
        </fieldset>
        {form.paymentMethod === "mobile_money" && (
          <div className="border rounded p-3">
            <p>
              Send <strong>{formatPrice(total, currency)}</strong> with {mobileMoney.operator} to <strong>{mobileMoney.number}</strong> (
              {mobileMoney.holder}), then write the transaction number here. The shop checks the payment before the delivery.
            </p>
            <label htmlFor="paymentReference" className="form-label">
              Transaction number
            </label>
            <input
              id="paymentReference"
              name="paymentReference"
              className="form-control"
              maxLength={60}
              value={form.paymentReference}
              onChange={handleChange}
              required
            />
          </div>
        )}

        {error && (
          <div className="text-danger" role="alert">
            {error}
          </div>
        )}
        <button type="submit" className="btn btn-primary btn-lg" disabled={sending || !ready}>
          {sending ? "Sending..." : "Order now"}
        </button>
      </div>
    </form>
  );
}

const PaymentOption = ({ value, label, selected, onChange }) => (
  <div className="form-check">
    <input
      type="radio"
      className="form-check-input"
      id={`payment-${value}`}
      name="paymentMethod"
      value={value}
      checked={selected === value}
      onChange={onChange}
    />
    <label className="form-check-label" htmlFor={`payment-${value}`}>
      {label}
    </label>
  </div>
);

export default CheckoutForm;
