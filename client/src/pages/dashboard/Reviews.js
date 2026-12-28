import React, { useState } from "react";
import { toast } from "react-toastify";
import useLoad from "../../hooks/useLoad";
import { useStore } from "../../layout/StoreLayout";
import ActionButton from "../../ui/ActionButton";
import Loading from "../../ui/Loading";
import PageHead from "../../ui/PageHead";
import api from "../../utils/api";
import { formatDate } from "../../utils/format";

function Reviews() {
  const { store } = useStore();
  const [published, setPublished] = useState(false);
  const [selected, setSelected] = useState([]);
  const { data, error, reload } = useLoad("/review", { storeID: store._id, published });
  if (!data) return <Loading error={error} />;

  const { reviews } = data;
  const allSelected = reviews.length > 0 && selected.length === reviews.length;
  const show = (value) => {
    setPublished(value);
    setSelected([]);
  };
  const toggle = (id) => setSelected(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);

  const finish = async (text) => {
    setSelected([]);
    await reload();
    toast.success(text);
  };
  const publish = async () => {
    await api.put("/review", { storeID: store._id, ids: selected, published: !published });
    await finish(published ? "Hidden" : "Published");
  };
  const remove = async () => {
    await api.delete("/review", { data: { storeID: store._id, ids: selected } });
    await finish("Deleted");
  };

  return (
    <>
      <PageHead
        title="Reviews"
        text="A customer can write a review on the product page after his order is delivered. It stays hidden until you publish it, and nobody can change its text."
      />
      <section className="card">
        <div className="tabs" role="group" aria-label="Show">
          <button type="button" aria-pressed={!published} onClick={() => show(false)}>
            To read ({data.toRead})
          </button>
          <button type="button" aria-pressed={published} onClick={() => show(true)}>
            Published ({data.published})
          </button>
        </div>
        {reviews.length === 0 && (
          <div className="empty">
            <h2>{published ? "No review is published" : "Nothing to read"}</h2>
          </div>
        )}
        {reviews.length > 0 && (
          <>
            <div className="row between">
              <label className="check">
                <input type="checkbox" checked={allSelected} onChange={() => setSelected(allSelected ? [] : reviews.map(({ _id }) => _id))} />
                Select all
              </label>
              {selected.length > 0 && (
                <div className="row">
                  <ActionButton className="btn primary" onClick={publish}>
                    {published ? "Hide" : "Publish"} ({selected.length})
                  </ActionButton>
                  <ActionButton className="btn danger" confirm={`${selected.length} reviews will be deleted forever.`} onClick={remove}>
                    Delete
                  </ActionButton>
                </div>
              )}
            </div>
            {reviews.map(({ _id, name, stars, text, productID, createdAt }) => (
              <label className="review" key={_id}>
                <input type="checkbox" aria-label={name} checked={selected.includes(_id)} onChange={() => toggle(_id)} />
                <div>
                  <span className="stars" role="img" aria-label={`${stars} of 5`}>
                    {"★".repeat(stars)}
                  </span>{" "}
                  <strong>{name}</strong>{" "}
                  <span className="hint">
                    {productID?.name} · {formatDate(createdAt)}
                  </span>
                  <p>{text}</p>
                </div>
                <span className="tag good" style={{ alignSelf: "start" }}>
                  Real order
                </span>
              </label>
            ))}
          </>
        )}
      </section>
    </>
  );
}

export default Reviews;
