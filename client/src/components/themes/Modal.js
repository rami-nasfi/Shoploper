import React, { useState, useEffect, useContext } from "react";
import api from "../../utils/api";
import { useStoreID } from "../../App";

function Modal({ itemEdit, handleAddItem, setX }) {
  const [text, setText] = useState("");
  const [link, setLink] = useState("");
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const { storeID } = useContext(useStoreID);

  useEffect(() => {
    setText(itemEdit.text || "");
    setLink(itemEdit.link || "/");
  }, [itemEdit]);

  // The categories and products that a menu item can open
  useEffect(() => {
    if (!storeID) return;
    Promise.all([api.get(`/category/select/${storeID}`), api.get("/product", { params: { storeID, perPage: 100 } })])
      .then(([categoryRes, productRes]) => {
        setCategories(categoryRes.data.categories);
        setProducts(productRes.data.products);
      })
      .catch((error) => console.error("Error fetching the links:", error));
  }, [storeID]);

  return (
    <div className="modal fade" id="exampleModal" tabIndex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true">
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header">
            <h1 className="modal-title fs-5" id="exampleModalLabel">
              {itemEdit.index ? "Edit Item" : "New Item"}
            </h1>
            <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div className="modal-body">
            <form>
              <div className="mb-3">
                <label htmlFor="item-text" className="col-form-label">
                  Text:
                </label>
                <input type="text" className="form-control" id="item-text" value={text} onChange={(e) => setText(e.target.value)} />
              </div>
              <div className="mb-3">
                <label htmlFor="item-link" className="col-form-label">
                  Link:
                </label>
                <select className="form-select" id="item-link" value={link} onChange={(e) => setLink(e.target.value)}>
                  <option value="/">Home</option>
                  <optgroup label="Categories">
                    {categories.map((category) => (
                      <option key={category._id} value={`category/${category._id}`}>
                        {category.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Products">
                    {products.map((product) => (
                      <option key={product._id} value={`product/${product._id}`}>
                        {product.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>
            </form>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" data-bs-dismiss="modal" onClick={() => setX({})}>
              Close
            </button>
            <button
              type="button"
              className="btn btn-primary"
              data-bs-dismiss="modal"
              disabled={!text}
              onClick={() => handleAddItem(text, link, itemEdit.index)}
            >
              {itemEdit.index ? "Update" : "Add"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Modal;
