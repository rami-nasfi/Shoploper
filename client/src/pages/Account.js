import React, { useState } from "react";
import Field from "../ui/Field";
import Form from "../ui/Form";
import PageHead from "../ui/PageHead";
import api from "../utils/api";
import { getSession } from "../utils/session";

function Account() {
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");

  const change = async () => {
    const { data } = await api.put("/user/password", { current, password });
    setCurrent("");
    setPassword("");
    return data.message;
  };

  return (
    <>
      <PageHead title="Account security" text={getSession().email} />
      <section className="card">
        <h2>Password</h2>
        <Form onSubmit={change}>
          <Field label="Current password" type="password" autoComplete="current-password" required value={current} onChange={setCurrent} />
          <Field
            label="New password"
            hint="At least 6 characters."
            type="password"
            autoComplete="new-password"
            minLength={6}
            required
            value={password}
            onChange={setPassword}
          />
          <button className="btn primary">Change password</button>
        </Form>
      </section>
    </>
  );
}

export default Account;
