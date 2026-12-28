import React, { useState } from "react";
import useLoad from "../../hooks/useLoad";
import { useStore } from "../../layout/StoreLayout";
import ActionButton from "../../ui/ActionButton";
import Field from "../../ui/Field";
import Form from "../../ui/Form";
import Loading from "../../ui/Loading";
import PageHead from "../../ui/PageHead";
import api from "../../utils/api";
import { formatDateTime, formatPrice } from "../../utils/format";

const TYPES = {
  packs: { label: "Quantity packs", text: "The more they buy, the less each one costs. The best way to raise the average order." },
  bogo: { label: "Buy X, get Y free", text: "For example: buy 2, get 1 free." },
  flash: { label: "Flash sale", text: "A discount until a date. The old price is shown crossed out." },
  delivery: { label: "Free delivery above an amount", text: "The order form tells the customer how much is missing." },
};
const newForm = {
  productID: "",
  tiers: [
    { quantity: 1, percent: 0, label: "1 piece" },
    { quantity: 2, percent: 10, label: "Duo pack" },
    { quantity: 3, percent: 20, label: "Family pack" },
  ],
  popular: 1,
  buy: 2,
  free: 1,
  percent: 20,
  endsAt: "",
  minimum: "",
};
const newCode = { code: "", kind: "percent", value: "", minimum: "", maxUses: "" };

function Offers() {
  const { store } = useStore();
  const { data, error, reload } = useLoad("/offer", { storeID: store._id });
  if (!data) return <Loading error={error} />;

  const price = (value) => formatPrice(value, store.currency);
  const describe = ({ type, tiers, buy, free, percent, endsAt, minimum }) =>
    ({
      packs: () => tiers.map((tier) => `${tier.quantity} = −${tier.percent} %`).join(", "),
      bogo: () => `Buy ${buy}, get ${free} free`,
      flash: () => `−${percent} % until ${formatDateTime(endsAt)}`,
      delivery: () => `From ${price(minimum)}`,
    }[type]());

  const change = async (id, active) => {
    await api.put(`/offer/${id}`, { active });
    await reload();
  };
  const remove = async (path) => {
    await api.delete(`/offer/${path}`);
    await reload();
  };

  return (
    <>
      <PageHead
        title="Offers"
        text="If several discounts fit one product, the customer gets the best one. They do not add up, so your margin stays safe. A code can be used on top."
      />
      <div className="cols">
        <div className="stack">
          <NewOffer products={data.products} onCreated={reload} />
          <section className="card">
            <h2>Your offers</h2>
            {data.offers.length === 0 && <p className="hint">No offer yet.</p>}
            <ul className="list">
              {data.offers.map((offer) => {
                const isOver = offer.type === "flash" && new Date(offer.endsAt) < new Date();
                return (
                  <li key={offer._id}>
                    <div>
                      <strong>{TYPES[offer.type].label}</strong> {isOver ? <span className="tag">Finished</span> : !offer.active && <span className="tag">Paused</span>}
                      <p>{describe(offer)}</p>
                      {offer.type !== "delivery" && <p className="hint">{offer.productID?.name || "All products"}</p>}
                    </div>
                    <div className="row">
                      {!isOver && <ActionButton onClick={() => change(offer._id, !offer.active)}>{offer.active ? "Pause" : "Resume"}</ActionButton>}
                      <ActionButton className="btn danger" onClick={() => remove(offer._id)}>
                        Delete
                      </ActionButton>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        <section className="card stack">
          <h2>Discount codes</h2>
          <NewCode onCreated={reload} />
          <ul className="list">
            {data.codes.map(({ _id, code, kind, value, minimum, uses, maxUses }) => (
              <li key={_id}>
                <div>
                  <strong>{code}</strong>
                  <p className="hint">
                    −{kind === "percent" ? `${value} %` : price(value)}
                    {minimum > 0 && ` from ${price(minimum)}`} · {uses}
                    {maxUses && ` of ${maxUses}`} used
                  </p>
                </div>
                <ActionButton className="btn danger" aria-label={`Delete ${code}`} onClick={() => remove(`code/${_id}`)}>
                  Delete
                </ActionButton>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

function NewOffer({ products, onCreated }) {
  const { store } = useStore();
  const [type, setType] = useState("packs");
  const [form, setForm] = useState(newForm);
  const set = (name) => (value) => setForm({ ...form, [name]: value });
  const setTier = (index, change) => setForm({ ...form, tiers: form.tiers.map((tier, i) => (i === index ? { ...tier, ...change } : tier)) });

  const create = async () => {
    // Only the fields of this type are sent
    const fields = {
      packs: { tiers: form.tiers.filter(({ quantity }) => quantity), popular: Number(form.popular) },
      bogo: { buy: form.buy, free: form.free },
      flash: { percent: form.percent, endsAt: form.endsAt && new Date(form.endsAt) },
      delivery: { minimum: form.minimum },
    }[type];
    await api.post("/offer/create", { storeID: store._id, type, productID: type === "delivery" ? "" : form.productID, ...fields });
    await onCreated();
    return "The offer is live";
  };

  return (
    <section className="card">
      <h2>New offer</h2>
      <div className="stack">
        <div className="tabs" role="group" aria-label="Offer type">
          {Object.entries(TYPES).map(([name, { label }]) => (
            <button key={name} type="button" aria-pressed={type === name} onClick={() => setType(name)}>
              {label}
            </button>
          ))}
        </div>
        <p className="hint">{TYPES[type].text}</p>
        <Form onSubmit={create} key={type}>
          {type !== "delivery" && (
            <Field label="Product" as="select" value={form.productID} onChange={set("productID")}>
              <option value="">All products</option>
              {products.map(({ _id, name }) => (
                <option key={_id} value={_id}>
                  {name}
                </option>
              ))}
            </Field>
          )}
          {type === "packs" && (
            <>
              {form.tiers.map((tier, index) => (
                <div className="grid3" key={index}>
                  <Field label="Quantity" type="number" min="1" max="99" value={tier.quantity} onChange={(quantity) => setTier(index, { quantity })} />
                  <Field label="Discount (%)" type="number" min="0" max="90" value={tier.percent} onChange={(percent) => setTier(index, { percent })} />
                  <Field label="Name" maxLength={40} value={tier.label} onChange={(label) => setTier(index, { label })} />
                </div>
              ))}
              <Field label="Pack to highlight" as="select" value={form.popular} onChange={set("popular")}>
                {form.tiers.map(({ label }, index) => (
                  <option key={index} value={index}>
                    {label || index + 1}
                  </option>
                ))}
              </Field>
            </>
          )}
          {type === "bogo" && (
            <div className="grid2">
              <Field label="They buy" type="number" min="1" max="99" required value={form.buy} onChange={set("buy")} />
              <Field label="They get free" type="number" min="1" max="99" required value={form.free} onChange={set("free")} />
            </div>
          )}
          {type === "flash" && (
            <div className="grid2">
              <Field label="Discount (%)" type="number" min="1" max="90" required value={form.percent} onChange={set("percent")} />
              <Field label="Until" type="datetime-local" required value={form.endsAt} onChange={set("endsAt")} />
            </div>
          )}
          {type === "delivery" && (
            <Field label={`Amount (${store.currency})`} type="number" min="0" step="any" required value={form.minimum} onChange={set("minimum")} />
          )}
          <button className="btn primary">Start offer</button>
        </Form>
      </div>
    </section>
  );
}

function NewCode({ onCreated }) {
  const { store } = useStore();
  const [form, setForm] = useState(newCode);
  const set = (name) => (value) => setForm({ ...form, [name]: value });

  const create = async () => {
    await api.post("/offer/code", { ...form, storeID: store._id });
    setForm(newCode);
    await onCreated();
    return "The code is ready";
  };

  return (
    <Form onSubmit={create}>
      <Field label="Code" required maxLength={20} value={form.code} onChange={(code) => set("code")(code.toUpperCase())} />
      <div className="grid2">
        <Field label="Type" as="select" value={form.kind} onChange={set("kind")}>
          <option value="percent">%</option>
          <option value="fixed">{store.currency}</option>
        </Field>
        <Field label="Value" type="number" min="0" step="any" required value={form.value} onChange={set("value")} />
      </div>
      <div className="grid2">
        <Field label="Minimum order" type="number" min="0" step="any" value={form.minimum} onChange={set("minimum")} />
        <Field label="Maximum uses" type="number" min="1" value={form.maxUses} onChange={set("maxUses")} />
      </div>
      <button className="btn primary">Create code</button>
    </Form>
  );
}

export default Offers;
