import React, { useState } from "react";
import { toast } from "react-toastify";
import useList from "../../hooks/useList";
import { useStore } from "../../layout/StoreLayout";
import ActionButton from "../../ui/ActionButton";
import Field from "../../ui/Field";
import Form from "../../ui/Form";
import Loading from "../../ui/Loading";
import PageHead from "../../ui/PageHead";
import Pages from "../../ui/Pages";
import api from "../../utils/api";
import { formatDate, whatsappLink } from "../../utils/format";

const emptyCustomer = { name: "", phone: "", email: "" };

function Customers() {
  const { store, can } = useStore();
  const list = useList("customer", "customers", store._id);
  const [form, setForm] = useState(emptyCustomer);
  const set = (name) => (value) => setForm({ ...form, [name]: value });

  const save = async () => {
    const { _id, name, phone, email } = form;
    if (_id) await api.put(`/customer/${_id}`, { name, phone, email });
    else await api.post("/customer/create", { name, phone, email, storeID: store._id });
    setForm(emptyCustomer);
    await list.reload();
    return "Customer saved";
  };
  const remove = async (id) => {
    await api.delete(`/customer/${id}`);
    toast.success("Customer deleted");
    await list.reload();
  };

  return (
    <>
      <PageHead title="Customers" text="Everybody who orders is added here with his phone number." />
      <div className="cols">
        <div className="stack">
          <input
            type="search"
            aria-label="Search customers"
            placeholder="Name, phone or email"
            value={list.filter}
            onChange={(e) => list.setFilter(e.target.value)}
          />
          {!list.items && <Loading error={list.error} />}
          {list.items?.length === 0 && (
            <div className="card empty">
              <h2>No customers here</h2>
            </div>
          )}
          {list.items?.length > 0 && (
            <ul className="card list">
              {list.items.map((customer) => {
                const { _id, name, phone, email, createdAt } = customer;
                return (
                  <li key={_id}>
                    <div>
                      <strong>{name}</strong>
                      <p className="hint">
                        {[phone, email].filter(Boolean).join(" · ")} · since {formatDate(createdAt)}
                      </p>
                    </div>
                    <div className="row">
                      {phone?.startsWith("+") && (
                        <a className="btn quiet" target="_blank" rel="noreferrer" href={whatsappLink(phone, `Hello ${name}, this is ${store.name}.`)}>
                          WhatsApp
                        </a>
                      )}
                      <button
                        type="button"
                        className="btn quiet"
                        aria-label={`Edit ${name}`}
                        onClick={() => setForm({ _id, name, phone: phone || "", email: email || "" })}
                      >
                        Edit
                      </button>
                      {can("owner") && (
                        <ActionButton
                          className="btn danger"
                          aria-label={`Delete ${name}`}
                          confirm={`${name} will be deleted. The old orders keep the name.`}
                          onClick={() => remove(_id)}
                        >
                          Delete
                        </ActionButton>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <Pages page={list.page} totalPages={list.totalPages} onChange={list.setPage} />
        </div>
        <section className="card">
          <h2>{form._id ? "Edit customer" : "Add a customer"}</h2>
          <Form onSubmit={save} key={form._id || "new"}>
            <Field label="Name" name="name" required maxLength={80} value={form.name} onChange={set("name")} />
            <Field label="Phone" type="tel" name="phone" required={!form.email} value={form.phone} onChange={set("phone")} />
            <Field label="Email" type="email" name="email" required={!form.phone} value={form.email} onChange={set("email")} />
            <div className="row">
              <button className="btn primary">Save customer</button>
              {form._id && (
                <button type="button" className="btn quiet" onClick={() => setForm(emptyCustomer)}>
                  Cancel
                </button>
              )}
            </div>
          </Form>
        </section>
      </div>
    </>
  );
}

export default Customers;
