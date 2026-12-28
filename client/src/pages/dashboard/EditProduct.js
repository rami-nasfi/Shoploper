import React, { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import useLoad from "../../hooks/useLoad";
import { useStore } from "../../layout/StoreLayout";
import ActionButton from "../../ui/ActionButton";
import Field from "../../ui/Field";
import Form from "../../ui/Form";
import Loading from "../../ui/Loading";
import PageHead from "../../ui/PageHead";
import api from "../../utils/api";
import Photos from "./Photos";

// "Title | Explanation" on each line <-> [{ title, text }]
const toLines = (list, [first, second]) => list.map((item) => [item[first], item[second]].filter(Boolean).join(" | ")).join("\n");
const fromLines = (text, [first, second]) =>
  text
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => {
      const [title, ...rest] = line.split("|");
      return { [first]: title.trim(), [second]: rest.join("|").trim() };
    });
const BENEFIT = ["title", "text"];
const QUESTION = ["question", "answer"];

const toForm = (product = {}) => ({
  name: product.name || "",
  summary: product.summary || "",
  description: product.description || "",
  status: product.status || "Active",
  categoryID: product.categoryID || "",
  price: product.price ?? "",
  comparePrice: product.comparePrice ?? "",
  cost: product.cost ?? "",
  stock: product.stock ?? "",
  images: product.images || [],
  benefits: toLines(product.benefits || [], BENEFIT),
  faq: toLines(product.faq || [], QUESTION),
  options: [0, 1].map((index) => ({
    name: product.options?.[index]?.name || "",
    values: product.options?.[index]?.values.join(", ") || "",
  })),
});

const toFormData = (form, storeID) => {
  const { images, benefits, faq, options, ...simple } = form;
  const data = new FormData();
  Object.entries({ ...simple, storeID }).forEach(([key, value]) => data.append(key, value));
  data.append("benefits", JSON.stringify(fromLines(benefits, BENEFIT)));
  data.append("faq", JSON.stringify(fromLines(faq, QUESTION)));
  const choices = options
    .map(({ name, values }) => ({ name: name.trim(), values: [...new Set(values.split(",").map((value) => value.trim()))].filter(Boolean) }))
    .filter(({ name, values }) => name && values.length);
  data.append("options", JSON.stringify(choices));
  // The files go in "images", and imageOrder says where each one goes between the old photos
  images.filter((image) => typeof image !== "string").forEach((file) => data.append("images", file));
  data.append("imageOrder", JSON.stringify(images.map((image) => (typeof image === "string" ? image : "new"))));
  return data;
};

function EditProduct() {
  const { id } = useParams();
  const { store } = useStore();
  const product = useLoad(id && `/product/${id}`);
  const categories = useLoad(`/category/select/${store._id}`);

  if ((id && !product.data) || !categories.data) return <Loading error={product.error || categories.error} />;
  return <ProductForm key={id || "new"} id={id} product={product.data || undefined} categories={categories.data.categories} />;
}

function ProductForm({ id, product, categories }) {
  const navigate = useNavigate();
  const { store, base } = useStore();
  const [form, setForm] = useState(() => toForm(product));
  const set = (name) => (value) => setForm({ ...form, [name]: value });
  const setOption = (index, change) =>
    setForm({ ...form, options: form.options.map((option, i) => (i === index ? { ...option, ...change } : option)) });
  // The CFA franc has no cents
  const step = 1 / 10 ** store.decimals;

  const save = async () => {
    const data = toFormData(form, store._id);
    if (id) await api.put(`/product/${id}`, data);
    else await api.post("/product/create", data);
    toast.success("Product saved");
    navigate(`${base}/products`);
  };
  const remove = async () => {
    await api.delete(`/product/${id}`);
    toast.success("Product deleted");
    navigate(`${base}/products`);
  };

  return (
    <>
      <PageHead title={product?.name || "Add product"}>
        {id && (
          <a className="btn quiet" target="_blank" rel="noreferrer" href={`/store/${store.name}/product/${id}`}>
            View page
          </a>
        )}
      </PageHead>
      <div className="stack" style={{ maxWidth: 820 }}>
        <Form onSubmit={save}>
          <section className="card" role="radiogroup" aria-label="Visibility">
            <div className="livepick">
              {[
                ["Active", "Live", "Customers see it and can order it."],
                ["Inactive", "Hidden", "Only you see it, here. Good while you prepare it."],
              ].map(([value, label, text]) => (
                <label key={value}>
                  <input type="radio" name="status" value={value} checked={form.status === value} onChange={() => set("status")(value)} />
                  <span>
                    <b>{label}</b>
                    <small>{text}</small>
                  </span>
                </label>
              ))}
            </div>
          </section>

          <section className="card stack">
            <Field label="Product name" name="name" required maxLength={120} value={form.name} onChange={set("name")} />
            <Field
              label="Short promise"
              hint="One sentence under the name: the result the customer gets."
              name="summary"
              maxLength={200}
              value={form.summary}
              onChange={set("summary")}
            />
            <Field
              label="Category"
              as="select"
              name="categoryID"
              required
              value={form.categoryID}
              onChange={set("categoryID")}
              hint={!categories.length && <Link to={`${base}/categories`}>Create a category first</Link>}
            >
              <option value="" disabled>
                Choose…
              </option>
              {categories.map(({ _id, name }) => (
                <option key={_id} value={_id}>
                  {name}
                </option>
              ))}
            </Field>
            <div className="grid2">
              <Field label={`Price (${store.currency})`} type="number" min="0" step={step} name="price" required value={form.price} onChange={set("price")} />
              <Field
                label="Old price"
                hint="Shown crossed out. Use a price you really charged."
                type="number"
                min="0"
                step={step}
                name="comparePrice"
                value={form.comparePrice}
                onChange={set("comparePrice")}
              />
              <Field label="Cost" hint="Only you see this." type="number" min="0" step={step} name="cost" value={form.cost} onChange={set("cost")} />
              <Field label="Stock" hint="Leave empty if you do not count it." type="number" min="0" step="1" name="stock" value={form.stock} onChange={set("stock")} />
            </div>
          </section>

          <section className="card stack">
            <h2>Photos</h2>
            <p className="hint">Drag a photo to change the order. The first one is the main photo.</p>
            <Photos images={form.images} onChange={set("images")} />
          </section>

          <section className="card stack">
            <h2>Sales page</h2>
            <Field label="Description" as="textarea" name="description" maxLength={8000} value={form.description} onChange={set("description")} />
            <Field label="Benefits" hint="One per line: Title | Explanation" as="textarea" name="benefits" value={form.benefits} onChange={set("benefits")} />
            <Field label="Questions and answers" hint="One per line: Question | Answer" as="textarea" name="faq" value={form.faq} onChange={set("faq")} />
          </section>

          <section className="card stack">
            <h2>Choices</h2>
            {form.options.map((option, index) => (
              <div className="grid2" key={index}>
                <Field label="Choice name" placeholder={["Color", "Size"][index]} maxLength={40} value={option.name} onChange={(name) => setOption(index, { name })} />
                <Field label="Values, separated by commas" placeholder={["Red, Blue", "S, M, L"][index]} value={option.values} onChange={(values) => setOption(index, { values })} />
              </div>
            ))}
          </section>
          <button className="btn primary">Save product</button>
        </Form>
        {id && (
          <div>
            <ActionButton className="btn danger" confirm="The product will be deleted forever. The old orders keep its name and price." onClick={remove}>
              Delete product
            </ActionButton>
          </div>
        )}
      </div>
    </>
  );
}

export default EditProduct;
