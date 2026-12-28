import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FaRegTrashCan } from "react-icons/fa6";
import { useStoreID } from "../App";
import { useStore } from "../contexts/StoreContext";
import api, { getErrorMessage } from "../utils/api";
import { formatPrice } from "../utils/format";

const emptyLine = { productID: "", quantity: 1 };

function AddOrder() {
  const navigate = useNavigate();
  const { storeID } = useContext(useStoreID);
  const { currency } = useStore();
  const [customers, setCustomers] = useState(null);
  const [products, setProducts] = useState(null);
  const [customerID, setCustomerID] = useState("");
  const [lines, setLines] = useState([emptyLine]);

  useEffect(() => {
    if (!storeID) return;
    const params = { storeID, perPage: 100 };
    Promise.all([api.get("/customer", { params }), api.get("/product", { params: { ...params, status: "Active" } })])
      .then(([customerRes, productRes]) => {
        setCustomers(customerRes.data.customers);
        setProducts(productRes.data.products);
      })
      .catch((error) => toast.error(getErrorMessage(error)));
  }, [storeID]);

  const updateLine = (index, change) => setLines(lines.map((line, i) => (i === index ? { ...line, ...change } : line)));

  // Only to show the total: the server calculates it again with its own prices
  const total = lines.reduce((sum, { productID, quantity }) => {
    const product = products?.find(({ _id }) => _id === productID);
    return sum + (product ? product.price * quantity : 0);
  }, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/order/create", { storeID, customerID, items: lines });
      toast.success("Order created successfully!");
      navigate("/order");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  if (!customers || !products) return <div className="container">Loading...</div>;

  if (!customers.length || !products.length) {
    const missing = customers.length ? "product" : "customer";
    return (
      <div className="container">
        <h2 className="mb-4">Add New Order</h2>
        <p>
          You need at least one {missing} before you can create an order. <Link to={`/${missing}`}>Go to {missing}s</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="container">
      <h2 className="mb-5">Add New Order</h2>
      <form onSubmit={handleSubmit} className="shadow rounded p-4">
        <div className="mb-4">
          <label htmlFor="customer" className="form-label">
            Customer
          </label>
          <select id="customer" className="form-select" value={customerID} onChange={(e) => setCustomerID(e.target.value)} required>
            <option value="">Select a customer</option>
            {customers.map(({ _id, name, email, phone }) => (
              <option key={_id} value={_id}>
                {name} ({email || phone})
              </option>
            ))}
          </select>
        </div>

        {lines.map((line, index) => (
          <div className="row g-2 mb-2" key={index}>
            <div className="col">
              <select
                className="form-select"
                aria-label="Product"
                value={line.productID}
                onChange={(e) => updateLine(index, { productID: e.target.value })}
                required
              >
                <option value="">Select a product</option>
                {products.map(({ _id, name, price }) => (
                  <option key={_id} value={_id}>
                    {name} - {formatPrice(price, currency)}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-3 col-md-2">
              <input
                type="number"
                min="1"
                step="1"
                className="form-control"
                aria-label="Quantity"
                value={line.quantity}
                onChange={(e) => updateLine(index, { quantity: e.target.value })}
                required
              />
            </div>
            <div className="col-auto">
              <button
                type="button"
                className="btn border-0"
                aria-label="Remove product"
                disabled={lines.length === 1}
                onClick={() => setLines(lines.filter((_, i) => i !== index))}
              >
                <FaRegTrashCan />
              </button>
            </div>
          </div>
        ))}
        <button type="button" className="btn btn-link px-0" onClick={() => setLines([...lines, emptyLine])}>
          + Add another product
        </button>

        <div className="d-flex justify-content-between align-items-center border-top pt-3 mt-3">
          <h5 className="mb-0">Total: {formatPrice(total, currency)}</h5>
          <button type="submit" className="btn btn-primary">
            Create order
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddOrder;
