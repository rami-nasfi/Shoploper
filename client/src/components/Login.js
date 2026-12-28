import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../utils/api";
import { useAuth } from "../contexts/RoleContext";
import { useStoreID } from "../App";

function Login() {
  const { setStoreID } = useContext(useStoreID);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const auth = useAuth();

  const validate = () => {
    const errors = {};
    if (!email) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+(\.[^\s@]{2,})?$/.test(email)) {
      errors.email = "Email address is invalid";
    }
    if (!password) {
      errors.password = "Password is required";
    } else if (password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }
    return errors;
  };

  async function login(e) {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});

    try {
      const { data } = await api.post("/user/login", { email, password });
      const { token, id, name, role, store } = data;
      localStorage.setItem("token", token);
      localStorage.setItem("id", id);
      localStorage.setItem("name", name);
      localStorage.setItem("role", role);
      if (store.length > 0) {
        localStorage.setItem("storeID", store[0]._id);
        setStoreID(store[0]._id);
      }
      auth.setRole(role);
      navigate("/");
    } catch (error) {
      setErrors({ login: getErrorMessage(error) });
    }
  }

  const handleSignup = () => {
    navigate("/signup");
  };
  useEffect(() => {
    localStorage.getItem("token") && navigate("/");
  }, [navigate]);

  return (
    <div className="container d-flex justify-content-center align-items-center vh-100">
      <div className="row bg-light m-3 p-2 rounded-3 p-5 shadow">
        <div className="col-md-6 p-0 d-flex justify-content-center align-items-center">
          <img className="img-fluid rounded-3" src="/images/signin.png" alt="Sign In" />
        </div>
        <div className="col-md-6 d-flex justify-content-center align-items-center">
          <form onSubmit={login} className="d-flex gap-3 flex-column w-100">
            <div className="d-flex flex-column">
              <label htmlFor="email" className="mb-1">
                Email
              </label>
              <input type="email" id="email" className="form-control" name="email" onChange={(e) => setEmail(e.target.value)} />
              {errors.email && <small className="text-danger">{errors.email}</small>}
            </div>
            <div className="d-flex flex-column">
              <label htmlFor="password" className="mb-1">
                Password
              </label>
              <input type="password" id="password" className="form-control" name="password" onChange={(e) => setPassword(e.target.value)} />
              {errors.password && <small className="text-danger">{errors.password}</small>}
            </div>

            {errors.login && <div className="text-danger">{errors.login}</div>}

            <div>
              <input type="submit" value="Login" className="btn btn-lg btn-primary w-100 fs-6" />
            </div>
            <div>
              <input type="button" onClick={handleSignup} value="Sign up" className="btn btn-lg btn-secondary w-100 fs-6" />
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;
