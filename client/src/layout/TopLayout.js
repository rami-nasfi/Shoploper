import React from "react";
import { Link, Outlet } from "react-router-dom";
import Logo from "../ui/Logo";
import { getSession } from "../utils/session";
import useLogout from "./useLogout";

// The pages that are not inside one store
function TopLayout() {
  const logout = useLogout();
  return (
    <div className="app">
      <header className="topbar">
        <Link to="/dashboard" className="logo">
          <Logo />
        </Link>
        <nav className="row" aria-label="Account">
          {getSession().platformAdmin && <Link to="/admin">Admin</Link>}
          <Link to="/dashboard/account">Account security</Link>
          <button type="button" className="link" onClick={logout}>
            Log out
          </button>
        </nav>
      </header>
      <main className="narrow">
        <Outlet />
      </main>
    </div>
  );
}

export default TopLayout;
