import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useStore } from "../contexts/StoreContext";
import api, { getErrorMessage } from "../utils/api";

const emptyAccount = { enabled: false, operator: "", number: "", holder: "" };

function Settings() {
  const { store, reload } = useStore();
  const [countries, setCountries] = useState([]);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get("/store/countries")
      .then(({ data }) => setCountries(data))
      .catch((error) => toast.error(getErrorMessage(error)));
  }, []);

  // Fill the form when the page opens or when another store is chosen
  useEffect(() => {
    if (!store) return;
    const { description, country, whatsapp, cashOnDelivery, mobileMoney } = store;
    setForm({ description, country, whatsapp, cashOnDelivery, mobileMoney: { ...emptyAccount, ...mobileMoney } });
  }, [store]);

  if (!form || !countries.length) return <div className="container">Loading...</div>;

  const country = countries.find(({ code }) => code === form.country);
  const operators = country?.mobileMoney || [];
  const { mobileMoney } = form;
  const setAccount = (change) => setForm({ ...form, mobileMoney: { ...mobileMoney, ...change } });
  const changeCountry = (e) => setForm({ ...form, country: e.target.value, mobileMoney: { ...mobileMoney, enabled: false, operator: "" } });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/store/${store._id}`, form);
      await reload();
      toast.success("Settings saved successfully!");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container pb-5">
      <h2 className="mb-4">Settings of {store.name}</h2>
      <form onSubmit={handleSubmit} className="shadow rounded p-4 d-flex flex-column gap-4">
        <div>
          <label htmlFor="description" className="form-label">
            Description
          </label>
          <input
            id="description"
            className="form-control"
            maxLength={160}
            placeholder="Shown at the top of your shop"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>
        <div className="row g-3">
          <div className="col-md-6">
            <label htmlFor="country" className="form-label">
              Country
            </label>
            <select id="country" className="form-select" value={form.country} onChange={changeCountry}>
              <option value="">Not chosen (US dollar)</option>
              {countries.map(({ code, name, currency }) => (
                <option key={code} value={code}>
                  {name} ({currency})
                </option>
              ))}
            </select>
            <small className="text-body-secondary">
              It gives the currency and the phone format. The prices are not converted, and the currency cannot change after the first order.
            </small>
          </div>
          <div className="col-md-6">
            <label htmlFor="whatsapp" className="form-label">
              WhatsApp number
            </label>
            <div className="input-group">
              {country && !form.whatsapp.startsWith("+") && <span className="input-group-text">+{country.dial}</span>}
              <input
                id="whatsapp"
                type="tel"
                className="form-control"
                placeholder={country ? "" : "+216 20 123 456"}
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              />
            </div>
            <small className="text-body-secondary">Visitors can write to you from the shop.</small>
          </div>
        </div>

        <fieldset>
          <legend className="h5">Payment</legend>
          <div className="form-check form-switch mb-2">
            <input
              id="cash"
              type="checkbox"
              role="switch"
              className="form-check-input"
              checked={form.cashOnDelivery}
              onChange={(e) => setForm({ ...form, cashOnDelivery: e.target.checked })}
            />
            <label htmlFor="cash" className="form-check-label">
              Cash on delivery
            </label>
          </div>
          <div className="form-check form-switch">
            <input
              id="mobile"
              type="checkbox"
              role="switch"
              className="form-check-input"
              checked={mobileMoney.enabled}
              disabled={!store.isOwner || !operators.length}
              onChange={(e) => setAccount({ enabled: e.target.checked })}
            />
            <label htmlFor="mobile" className="form-check-label">
              Mobile money
            </label>
          </div>
          {!store.isOwner && <small className="text-body-secondary">Only the owner can change the mobile money account.</small>}
          {store.isOwner && !operators.length && (
            <small className="text-body-secondary">
              {country ? "Mobile money is not available for this country yet." : "Choose your country to use mobile money."}
            </small>
          )}
          {mobileMoney.enabled && (
            <div className="row g-3 mt-1">
              <div className="col-md-4">
                <label htmlFor="operator" className="form-label">
                  Operator
                </label>
                <select
                  id="operator"
                  className="form-select"
                  value={mobileMoney.operator}
                  disabled={!store.isOwner}
                  onChange={(e) => setAccount({ operator: e.target.value })}
                  required
                >
                  <option value="">Select</option>
                  {operators.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-4">
                <label htmlFor="number" className="form-label">
                  Number
                </label>
                <input
                  id="number"
                  type="tel"
                  className="form-control"
                  value={mobileMoney.number}
                  disabled={!store.isOwner}
                  onChange={(e) => setAccount({ number: e.target.value })}
                  required
                />
              </div>
              <div className="col-md-4">
                <label htmlFor="holder" className="form-label">
                  Name of the account
                </label>
                <input
                  id="holder"
                  className="form-control"
                  maxLength={80}
                  value={mobileMoney.holder}
                  disabled={!store.isOwner}
                  onChange={(e) => setAccount({ holder: e.target.value })}
                  required
                />
              </div>
              <small className="text-body-secondary">
                The payment is not automatic: check that the money arrived, then set the order to Paid.
              </small>
            </div>
          )}
          {!form.cashOnDelivery && !mobileMoney.enabled && (
            <p className="text-danger mt-2 mb-0">Without a way to pay, visitors can see your shop but cannot order.</p>
          )}
        </fieldset>
        <div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default Settings;
