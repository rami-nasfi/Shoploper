import React from "react";
import { Link, Navigate, NavLink, Outlet } from "react-router-dom";
import Logo from "../ui/Logo";
import { getSession } from "../utils/session";
import useLogout from "./useLogout";

// The area of the platform admin. The server refuses everybody else.
function AdminLayout() {
  const logout = useLogout();
  const { platformAdmin, email } = getSession();
  if (!platformAdmin) return <Navigate to="/dashboard" replace />;

  return (
    <div className="app">
      <div className="shell">
        <aside className="side">
          <Link to="/admin" className="logo">
            <Logo />
          </Link>
          <p className="storename">
            <strong>Admin</strong>
            <small>{email}</small>
          </p>
          <nav aria-label="Admin">
            <NavLink to="/admin" end>
              Overview
            </NavLink>
            <NavLink to="/admin/users">Users</NavLink>
            <NavLink to="/admin/stores">Stores</NavLink>
          </nav>
          <div className="foot">
            <Link to="/dashboard">My stores</Link>
            <Link to="/dashboard/account">Account security</Link>
            <button type="button" onClick={logout}>
              Log out
            </button>
          </div>
        </aside>
        <main className="main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
