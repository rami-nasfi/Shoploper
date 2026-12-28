import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import useLoad from "../hooks/useLoad";
import Field from "../ui/Field";
import Form from "../ui/Form";
import PageHead from "../ui/PageHead";
import api from "../utils/api";

function NewStore() {
  const navigate = useNavigate();
  const { data: countries } = useLoad("/store/countries");
  const [name, setName] = useState("");
  const [country, setCountry] = useState("");

  const create = async () => {
    // "Awa Mode" becomes "Awa-Mode", because the name is also the address
    const { data } = await api.post("/store/create", { name: name.trim().replace(/\s+/g, "-"), country });
    navigate(`/dashboard/${data._id}`);
  };

  return (
    <>
      <PageHead title="Create a store" text="The country sets the currency, phone format and mobile money options." />
      <div className="card">
        <Form onSubmit={create}>
          <Field
            label="Store name"
            hint={`It is also the address: ${window.location.host}/store/${name.trim().replace(/\s+/g, "-") || "awa-mode"}. Use letters, numbers and hyphens.`}
            name="name"
            required
            maxLength={60}
            value={name}
            onChange={setName}
          />
          <Field label="Country" as="select" name="country" required value={country} onChange={setCountry}>
            <option value="" disabled>
              Choose…
            </option>
            {countries?.map(({ code, name: label, currency }) => (
              <option key={code} value={code}>
                {label} ({currency})
              </option>
            ))}
          </Field>
          <button className="btn primary">Create store</button>
        </Form>
      </div>
    </>
  );
}

export default NewStore;
