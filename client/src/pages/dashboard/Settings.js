import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import useLoad from "../../hooks/useLoad";
import { useStore } from "../../layout/StoreLayout";
import ActionButton from "../../ui/ActionButton";
import Field from "../../ui/Field";
import Form from "../../ui/Form";
import Loading from "../../ui/Loading";
import PageHead from "../../ui/PageHead";
import api from "../../utils/api";
import { formatPrice } from "../../utils/format";

function Settings() {
  const { data: countries, error } = useLoad("/store/countries");
  const { hash } = useLocation();

  // "settings#zones" opens the page at the delivery zones
  const ready = Boolean(countries);
  useEffect(() => {
    if (ready && hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [ready, hash]);

  if (!countries) return <Loading error={error} />;
  return (
    <>
      <PageHead title="Settings" />
      <div className="cols">
        <StoreForm countries={countries} />
        <div className="stack">
          <StoreLink />
          <Zones />
        </div>
      </div>
    </>
  );
}

function StoreForm({ countries }) {
  const { store, reload } = useStore();
  const [form, setForm] = useState({
    country: store.country,
    whatsapp: store.whatsapp,
    cashOnDelivery: store.cashOnDelivery,
    accounts: store.accounts,
    policy: store.policy,
  });
  const set = (name) => (value) => setForm({ ...form, [name]: value });
  const country = countries.find(({ code }) => code === form.country);

  const getAccount = (operator) => form.accounts.find((account) => account.operator === operator) || { operator, number: "", holder: "" };
  const setAccount = (operator, change) =>
    set("accounts")([...form.accounts.filter((account) => account.operator !== operator), { ...getAccount(operator), ...change }]);

  const save = async () => {
    const { data } = await api.put(`/store/${store._id}`, form);
    // The numbers come back in the international form
    setForm({ ...form, whatsapp: data.whatsapp, accounts: data.accounts });
    await reload();
    return "Settings saved";
  };

  return (
    <Form onSubmit={save}>
      <section className="card stack">
        <h2>Store</h2>
        <Field
          label="Country"
          hint="It gives the currency and the phone format. The prices are not converted, and the currency cannot change after the first order."
          as="select"
          name="country"
          value={form.country}
          onChange={set("country")}
        >
          <option value="">Not chosen (US dollar)</option>
          {countries.map(({ code, name, currency }) => (
            <option key={code} value={code}>
              {name} ({currency})
            </option>
          ))}
        </Field>
        <Field
          label="WhatsApp"
          hint={`Customers can message you from every page.${country ? "" : " Write it with the country code, like +216 20 123 456."}`}
          type="tel"
          name="whatsapp"
          value={form.whatsapp}
          onChange={set("whatsapp")}
        />
      </section>
      <section className="card stack">
        <h2>Payments</h2>
        <label className="check">
          <input type="checkbox" name="cash" checked={form.cashOnDelivery} onChange={(e) => set("cashOnDelivery")(e.target.checked)} />
          Cash on delivery
        </label>
        <p className="hint">
          Mobile money: the customer sends money to your number and types the transaction reference. You check it before shipping.
          {!store.isOwner && " Only the owner can change the numbers."}
        </p>
        {!country && <p className="hint">Choose your country to see its mobile money operators.</p>}
        {country?.mobileMoney.length === 0 && <p className="hint">Mobile money is not available for this country yet.</p>}
        {country?.mobileMoney.map((operator) => {
          const { number, holder } = getAccount(operator);
          return (
            <div className="grid2" key={operator}>
              <Field label={`${operator} number`} type="tel" disabled={!store.isOwner} value={number} onChange={(value) => setAccount(operator, { number: value })} />
              <Field
                label="Account name"
                maxLength={80}
                disabled={!store.isOwner}
                required={Boolean(number)}
                value={holder}
                onChange={(value) => setAccount(operator, { holder: value })}
              />
            </div>
          );
        })}
      </section>
      <section className="card stack">
        <h2>Returns and legal</h2>
        <Field label="Your policy" hint="Linked at the bottom of every page." as="textarea" name="policy" maxLength={4000} value={form.policy} onChange={set("policy")} />
      </section>
      <button className="btn primary">Save settings</button>
    </Form>
  );
}

function StoreLink() {
  const { store } = useStore();
  const link = `${window.location.origin}/store/${store.name}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Link copied!");
    } catch (error) {
      toast.info(link, { autoClose: false });
    }
  };

  return (
    <section className="card stack">
      <h2>Store link</h2>
      <p style={{ overflowWrap: "anywhere" }}>
        <a href={link} target="_blank" rel="noreferrer">
          {link}
        </a>
      </p>
      <div>
        <button type="button" className="btn quiet" onClick={copy}>
          Copy link
        </button>
      </div>
    </section>
  );
}

const emptyZone = { name: "", fee: 0, delay: "" };

function Zones() {
  const { store, reload } = useStore();
  const [form, setForm] = useState(emptyZone);
  const set = (name) => (value) => setForm({ ...form, [name]: value });

  const add = async () => {
    await api.post(`/store/${store._id}/zone`, form);
    setForm(emptyZone);
    await reload();
  };
  const remove = async (id) => {
    await api.delete(`/store/${store._id}/zone/${id}`);
    await reload();
  };

  return (
    <section className="card stack" id="zones">
      <h2>Delivery zones</h2>
      {store.zones.length === 0 && <p className="hint">Without a zone, the delivery is free everywhere.</p>}
      <ul className="list">
        {store.zones.map(({ _id, name, fee, delay }) => (
          <li key={_id}>
            <div>
              <strong>{name}</strong>
              <p className="hint">{[fee ? formatPrice(fee, store.currency) : "Free", delay].filter(Boolean).join(" · ")}</p>
            </div>
            <ActionButton className="btn danger" aria-label={`Remove ${name}`} onClick={() => remove(_id)}>
              Remove
            </ActionButton>
          </li>
        ))}
      </ul>
      <Form onSubmit={add}>
        <Field label="City or area" name="zone" required maxLength={60} value={form.name} onChange={set("name")} />
        <div className="grid2">
          <Field label={`Fee (${store.currency})`} type="number" min="0" step="any" name="fee" required value={form.fee} onChange={set("fee")} />
          <Field label="Delay" name="delay" placeholder="24 hours" maxLength={30} value={form.delay} onChange={set("delay")} />
        </div>
        <button className="btn quiet">Add zone</button>
      </Form>
    </section>
  );
}

export default Settings;
