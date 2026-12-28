import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStoreID } from "../App";
import api, { getErrorMessage } from "../utils/api";

function AddStore() {
  const navigate = useNavigate();
  const [storeName, setStoreName] = useState("");
  const [errors, setErrors] = useState({});
  const [countries, setCountries] = useState([]);
  const [country, setCountry] = useState("");
  const { setStoreID } = useContext(useStoreID);

  // The list is optional: the country can also be chosen later in the settings
  useEffect(() => {
    api
      .get("/store/countries")
      .then(({ data }) => setCountries(data))
      .catch(() => {});
  }, []);

  const validate = () => {
    const errors = {};
    if (!storeName) {
      errors.errorMsg = "Store name is required";
    } else if (!/^(?!-)(?!.*--)[A-Za-z0-9-]{1,63}(?<!-)$/.test(storeName)) {
      errors.errorMsg = "Store name is invalid";
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});

    try {
      const { data } = await api.post("/store/create", { name: storeName, country });
      localStorage.setItem("storeID", data._id);
      setStoreID(data._id);
      navigate("/");
    } catch (error) {
      setErrors({ errorMsg: getErrorMessage(error) });
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center vh-75">
      <form className="container" onSubmit={handleSubmit}>
        <div className="row d-flex justify-content-center ">
          <div className="col-md-6">
            <div className="d-flex flex-column mb-3">
              <label htmlFor="storeName" className="form-label">
                Store Name
              </label>
              <div className="input-group ">
                <span className="input-group-text" id="basic-addon2">
                  {window.location.host}/store/
                </span>
                <input
                  type="text"
                  className="form-control"
                  aria-describedby="basic-addon2"
                  id="storeName"
                  placeholder="my-shop"
                  onChange={(e) => {
                    setErrors({});
                    setStoreName(e.target.value);
                  }}
                />
              </div>
              <small className="text-body-secondary">This is the address of your shop. Use letters, numbers and hyphens.</small>
              {errors.errorMsg && <small className="text-danger">{errors.errorMsg}</small>}
            </div>
            <div className="mb-3">
              <label htmlFor="country" className="form-label">
                Country
              </label>
              <select id="country" className="form-select" value={country} onChange={(e) => setCountry(e.target.value)}>
                <option value="">Choose later (US dollar)</option>
                {countries.map(({ code, name, currency }) => (
                  <option key={code} value={code}>
                    {name} ({currency})
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn btn-primary">
              Submit
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default AddStore;
