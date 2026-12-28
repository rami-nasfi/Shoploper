import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../layout/AuthLayout";
import Field from "../ui/Field";
import Form from "../ui/Form";
import api from "../utils/api";
import { saveSession } from "../utils/session";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const login = async () => {
    const { data } = await api.post("/user/login", { email, password });
    const { token, name, role, platformAdmin, store } = data;
    saveSession({ token, name, email: data.email, role, platformAdmin });
    // With only one store, open it at once
    navigate(store.length === 1 ? `/dashboard/${store[0]._id}` : "/dashboard");
  };

  return (
    <AuthLayout title="Log in">
      <Form onSubmit={login}>
        <Field label="E-mail" type="email" name="email" autoComplete="username" required value={email} onChange={setEmail} />
        <Field label="Password" type="password" name="password" autoComplete="current-password" required value={password} onChange={setPassword} />
        <button className="btn primary">Log in</button>
      </Form>
      <p>
        New here? <Link to="/signup">Create your store</Link>
      </p>
    </AuthLayout>
  );
}

export default Login;
