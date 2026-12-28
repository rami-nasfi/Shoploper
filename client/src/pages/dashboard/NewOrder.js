import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useLoad from "../../hooks/useLoad";
import { useStore } from "../../layout/StoreLayout";
import Field from "../../ui/Field";
import Form from "../../ui/Form";
import Loading from "../../ui/Loading";
import PageHead from "../../ui/PageHead";
import api from "../../utils/api";
import { formatPrice } from "../../utils/format";

const emptyLine = { productID: "", quantity: 1 };

// An order that the team writes, for example after a phone call
function NewOrder() {
  const { store, base, reload } = useStore();
  const navigate = useNavigate();
  const params = { storeID: store._id, perPage: 100 };
  const customers = useLoad("/customer", params);
  const products = useLoad("/product", { ...params, status: "Active" });
  const [customerID, setCustomerID] = useState("");
  const [lines, setLines] = useState([emptyLine]);

  if (!customers.data || !products.data) return <Loading error={customers.error || products.error} />;
  const updateLine = (index, change) => setLines(lines.map((line, i) => (i === index ? { ...line, ...change } : line)));

  // Only to show the total: the server calculates it again with its own prices
  const total = lines.reduce((sum, { productID, quantity }) => {
    const product = products.data.products.find(({ _id }) => _id === productID);
    return sum + (product ? product.price * quantity : 0);
  }, 0);

  const create = async () => {
    const { data } = await api.post("/order/create", { storeID: store._id, customerID, items: lines });
    reload();
    navigate(`${base}/orders/${data._id}`);
  };

  return (
    <>
      <PageHead title="Add order" text="For an order that you received by phone or in person." />
      <div className="card" style={{ maxWidth: 820 }}>
        <Form onSubmit={create}>
          <Field label="Customer" as="select" required value={customerID} onChange={setCustomerID}>
            <option value="" disabled>
              Choose…
            </option>
            {customers.data.customers.map(({ _id, name, email, phone }) => (
              <option key={_id} value={_id}>
                {name} ({phone || email})
              </option>
            ))}
          </Field>
          <p className="hint">
            Not in the list? <Link to={`${base}/customers`}>Add the customer first</Link>
          </p>
          {lines.map((line, index) => (
            <div className="grid2" key={index}>
              <Field label="Product" as="select" required value={line.productID} onChange={(productID) => updateLine(index, { productID })}>
                <option value="" disabled>
                  Choose…
                </option>
                {products.data.products.map(({ _id, name, price }) => (
                  <option key={_id} value={_id}>
                    {name} · {formatPrice(price, store.currency)}
                  </option>
                ))}
              </Field>
              <Field label="Quantity" type="number" min="1" required value={line.quantity} onChange={(quantity) => updateLine(index, { quantity })} />
            </div>
          ))}
          <div className="row">
            <button type="button" className="btn quiet" onClick={() => setLines([...lines, emptyLine])}>
              Add another product
            </button>
            {lines.length > 1 && (
              <button type="button" className="btn danger" onClick={() => setLines(lines.slice(0, -1))}>
                Remove the last one
              </button>
            )}
          </div>
          <p>
            <strong>Total: {formatPrice(total, store.currency)}</strong>
          </p>
          <button className="btn primary">Create order</button>
        </Form>
      </div>
    </>
  );
}

export default NewOrder;
