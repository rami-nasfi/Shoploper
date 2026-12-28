import React, { useState } from "react";
import { toast } from "react-toastify";
import useList from "../../hooks/useList";
import useLoad from "../../hooks/useLoad";
import { useStore } from "../../layout/StoreLayout";
import ActionButton from "../../ui/ActionButton";
import Field from "../../ui/Field";
import Form from "../../ui/Form";
import Loading from "../../ui/Loading";
import PageHead from "../../ui/PageHead";
import Pages from "../../ui/Pages";
import api from "../../utils/api";
import ProductTabs from "./ProductTabs";

const emptyCategory = { name: "", status: "Active", categoryID: "" };

function Categories() {
  const { store } = useStore();
  const list = useList("category", "categories", store._id);
  const all = useLoad(`/category/select/${store._id}`);
  // The category in the form, a new one if it has no _id
  const [form, setForm] = useState(emptyCategory);
  const [image, setImage] = useState(null);
  const set = (name) => (value) => setForm({ ...form, [name]: value });

  const reload = async () => {
    setForm(emptyCategory);
    setImage(null);
    await Promise.all([list.reload(), all.reload()]);
  };

  const save = async () => {
    const data = new FormData();
    const { _id, name, status, categoryID } = form;
    Object.entries({ name, status, categoryID, storeID: store._id }).forEach(([key, value]) => data.append(key, value));
    if (image) data.append("image", image);
    if (_id) await api.put(`/category/${_id}`, data);
    else await api.post("/category/create", data);
    await reload();
    return "Category saved";
  };
  const remove = async (id) => {
    await api.delete(`/category/${id}`);
    toast.success("Category deleted");
    await reload();
  };

  return (
    <>
      <PageHead title="Categories" text="They help visitors to find a product. Hiding a category also hides its products." />
      <div className="stack">
        <ProductTabs />
        <div className="cols">
          <section className="card">
            <h2>Your categories</h2>
            {!list.items && <Loading error={list.error} />}
            {list.items?.length === 0 && <p className="hint">No category yet.</p>}
            <ul className="list">
              {list.items?.map((category) => (
                <li key={category._id}>
                  <div className="row">
                    {category.image ? <img className="thumb" src={category.image} alt="" /> : <span className="thumb" />}
                    <div>
                      <strong>{category.name}</strong> {category.status === "Inactive" && <span className="tag">Hidden</span>}
                      {category.categoryID && <p className="hint">in {category.categoryID.name}</p>}
                    </div>
                  </div>
                  <div className="row">
                    <button
                      type="button"
                      className="btn quiet"
                      onClick={() => setForm({ ...category, categoryID: category.categoryID?._id || "" })}
                      aria-label={`Edit ${category.name}`}
                    >
                      Edit
                    </button>
                    <ActionButton
                      className="btn danger"
                      confirm={`The category "${category.name}" will be deleted.`}
                      onClick={() => remove(category._id)}
                      aria-label={`Delete ${category.name}`}
                    >
                      Delete
                    </ActionButton>
                  </div>
                </li>
              ))}
            </ul>
            <Pages page={list.page} totalPages={list.totalPages} onChange={list.setPage} />
          </section>

          <section className="card">
            <h2>{form._id ? "Edit category" : "New category"}</h2>
            <Form onSubmit={save} key={form._id || "new"}>
              <Field label="Name" name="name" required maxLength={60} value={form.name} onChange={set("name")} />
              <Field label="Inside (optional)" as="select" name="parent" value={form.categoryID} onChange={set("categoryID")}>
                <option value="">Nothing, it is a main category</option>
                {all.data?.categories
                  .filter(({ _id }) => _id !== form._id)
                  .map(({ _id, name }) => (
                    <option key={_id} value={_id}>
                      {name}
                    </option>
                  ))}
              </Field>
              <Field label="Visible" as="select" name="status" value={form.status} onChange={set("status")}>
                <option value="Active">Live</option>
                <option value="Inactive">Hidden</option>
              </Field>
              <label className="field">
                <span>Photo (optional)</span>
                <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files[0])} />
              </label>
              <div className="row">
                <button className="btn primary">Save category</button>
                {form._id && (
                  <button type="button" className="btn quiet" onClick={() => setForm(emptyCategory)}>
                    Cancel
                  </button>
                )}
              </div>
            </Form>
          </section>
        </div>
      </div>
    </>
  );
}

export default Categories;
