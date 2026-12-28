import React, { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import useLoad from "../hooks/useLoad";
import AuthLayout from "../layout/AuthLayout";
import Field from "../ui/Field";
import Form from "../ui/Form";
import Loading from "../ui/Loading";
import api from "../utils/api";
import { clearSession } from "../utils/session";

// The page behind an invitation link: the new member chooses his name and password
function Invitation() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { data: invitation, error } = useLoad(`/user/invitation/${token}`);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");

  if (!invitation) {
    return (
      <AuthLayout title="Invitation">
        <Loading error={error} />
        {error && <Link to="/login">Go to the login page</Link>}
      </AuthLayout>
    );
  }

  const accept = async () => {
    await api.post(`/user/invitation/${token}`, { name, password });
    clearSession();
    toast.success("Account created, you can log in now");
    navigate("/login");
  };

  return (
    <AuthLayout title={`Join the team of ${invitation.storeName}`}>
      <Form onSubmit={accept}>
        <Field label="E-mail" type="email" autoComplete="username" readOnly value={invitation.email} />
        <Field label="Your name" name="name" autoComplete="name" required maxLength={80} value={name} onChange={setName} />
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
        <button className="btn primary">Create my account</button>
      </Form>
    </AuthLayout>
  );
}

export default Invitation;
