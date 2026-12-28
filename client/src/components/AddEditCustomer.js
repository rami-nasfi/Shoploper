import React, { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { useStoreID } from "../App";
import api, { getErrorMessage } from "../utils/api";

function AddEditCustomer() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { storeID } = useContext(useStoreID);
  const [customer, setCustomer] = useState({ name: "", email: "", phone: "" });

  useEffect(() => {
    if (!id) return;
    api
      .get(`/customer/${id}`)
      .then(({ data }) => setCustomer({ name: data.name, email: data.email || "", phone: data.phone || "" }))
      .catch((error) => toast.error(getErrorMessage(error)));
  }, [id]);

  const handleChange = (e) => setCustomer({ ...customer, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (id) await api.put(`/customer/${id}`, customer);
      else await api.post("/customer/create", { ...customer, storeID });
      toast.success("Customer saved successfully!");
      navigate("/customer");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="container">
      <h2 className="mb-5">{id ? "Edit Customer" : "Add New Customer"}</h2>
      <form onSubmit={handleSubmit} className="shadow rounded p-4">
        <div className="row g-3 mb-3">
          <div className="col-md-6">
            <label htmlFor="name" className="form-label">
              Name
            </label>
            <input type="text" className="form-control" id="name" name="name" value={customer.name} onChange={handleChange} required />
          </div>
          <div className="col-md-6">
            <label htmlFor="email" className="form-label">
              Email
            </label>
            <input type="email" className="form-control" id="email" name="email" value={customer.email} onChange={handleChange} required={!customer.phone} />
          </div>
          <div className="col-md-6">
            <label htmlFor="phone" className="form-label">
              Phone
            </label>
            <input type="tel" className="form-control" id="phone" name="phone" value={customer.phone} onChange={handleChange} required={!customer.email} />
          </div>
        </div>
        <button type="submit" className="btn btn-primary">
          Submit
        </button>
      </form>
    </div>
  );
}

export default AddEditCustomer;
