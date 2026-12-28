import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../utils/api";

// The page behind an invitation link: the new member chooses his name and password
function Invitation() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [invitation, setInvitation] = useState(null);
  const [form, setForm] = useState({ name: "", password: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/user/invitation/${token}`)
      .then(({ data }) => setInvitation(data))
      .catch((err) => setError(getErrorMessage(err)));
  }, [token]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post(`/user/invitation/${token}`, form);
      toast.success("Account created, you can log in now");
      navigate("/login");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center min-vh-100">
      <div className="bg-light rounded-3 shadow p-5 w-100" style={{ maxWidth: "480px" }}>
        {!invitation && <p className="mb-3">{error || "Loading..."}</p>}
        {!invitation && error && <Link to="/login">Go to the login page</Link>}
        {invitation && (
          <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
            <h1 className="h4">Join the team of {invitation.storeName}</h1>
            <div>
              <label htmlFor="email" className="form-label">
                Email
              </label>
              <input id="email" type="email" className="form-control" value={invitation.email} autoComplete="username" readOnly />
            </div>
            <div>
              <label htmlFor="name" className="form-label">
                Name
              </label>
              <input id="name" name="name" className="form-control" autoComplete="name" value={form.name} onChange={handleChange} required />
            </div>
            <div>
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                className="form-control"
                autoComplete="new-password"
                minLength={6}
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>
            {error && <div className="text-danger">{error}</div>}
            <button type="submit" className="btn btn-primary">
              Create my account
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default Invitation;
