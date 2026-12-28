import React from "react";
import { Link } from "react-router-dom";
import Logo from "../ui/Logo";
import Stall from "../ui/Stall";

const AuthLayout = ({ title, children }) => (
  <div className="app auth">
    <div className="pane">
      <Link to="/" className="logo">
        <Logo />
      </Link>
      <main className="inner">
        <h1>{title}</h1>
        {children}
      </main>
    </div>
    <div className="art">
      <Stall />
    </div>
  </div>
);

export default AuthLayout;
