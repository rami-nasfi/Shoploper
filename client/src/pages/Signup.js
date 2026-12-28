import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../layout/AuthLayout";
import Field from "../ui/Field";
import Form from "../ui/Form";
import api from "../utils/api";
import { saveSession } from "../utils/session";

function Signup() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const signup = async () => {
    await api.post("/user/signup", { name, email, password });
    const { data } = await api.post("/user/login", { email, password });
    saveSession({ token: data.token, name: data.name, email: data.email, role: data.role, platformAdmin: data.platformAdmin });
    navigate("/dashboard/new");
  };

  return (
    <AuthLayout title="Create your account">
      <Form onSubmit={signup}>
        <Field label="Your name" name="name" autoComplete="name" required maxLength={80} value={name} onChange={setName} />
        <Field label="E-mail" type="email" name="email" autoComplete="username" required value={email} onChange={setEmail} />
        <Field
          label="Password"
          hint="At least 6 characters."
          type="password"
          name="password"
          autoComplete="new-password"
          minLength={6}
          required
          value={password}
          onChange={setPassword}
        />
        <button className="btn primary">Create account</button>
      </Form>
      <p>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </AuthLayout>
  );
}

export default Signup;
