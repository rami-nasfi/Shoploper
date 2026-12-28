import React, { createContext, useContext } from "react";
import { Link, Navigate, NavLink, Outlet, useLocation, useParams } from "react-router-dom";
import useLoad from "../hooks/useLoad";
import Loading from "../ui/Loading";
import Logo from "../ui/Logo";
import useLogout from "./useLogout";

const StoreContext = createContext();

// The store that is open, and what the user can do in it: const { store, can } = useStore()
export const useStore = () => useContext(StoreContext);

const PAGES = [
  { path: "orders", label: "Orders", right: "orders" },
  { path: "analytics", label: "Analytics", right: "analytics" },
  { path: "products", label: "Products", right: "products" },
  { path: "customers", label: "Customers", right: "customers" },
  { path: "offers", label: "Offers", right: "offers" },
  { path: "reviews", label: "Reviews", right: "reviews" },
  { path: "design", label: "Design", right: "design" },
  { path: "settings", label: "Settings", right: "settings" },
  { path: "team", label: "Team", right: "owner" },
];

function StoreLayout() {
  const { storeID } = useParams();
  const { pathname } = useLocation();
  const { data: stores, error, reload } = useLoad("/store");
  const logout = useLogout();

  if (!stores) {
    return (
      <div className="app narrow">
        <Loading error={error} />
      </div>
    );
  }
  const store = stores.find(({ _id }) => _id === storeID);
  if (!store) return <Navigate to="/dashboard" replace />;

  // This only hides links and pages: the server checks the rights again
  const can = (right) => (right === "owner" ? store.isOwner : store.rights.includes(right));
  const base = `/dashboard/${store._id}`;

  return (
    // key: another store starts with empty pages
    <StoreContext.Provider value={{ store, base, can, reload }} key={store._id}>
      <div className="app">
        <div className="shell">
          <aside className="side">
            <Link to="/dashboard" className="logo">
              <Logo />
            </Link>
            <a className="storename" href={`/store/${store.name}`} target="_blank" rel="noreferrer">
              <strong>{store.name}</strong>
              <small>View store</small>
            </a>
            <nav aria-label="Store">
              <NavLink to={base} end>
                Overview
              </NavLink>
              {PAGES.filter(({ right }) => can(right)).map(({ path, label }) => (
                <NavLink key={path} to={`${base}/${path}`}>
                  {label}
                  {path === "orders" && store.pendingOrders > 0 && (
                    <span className="badge">
                      {store.pendingOrders}
                      <span className="sr"> to confirm</span>
                    </span>
                  )}
                </NavLink>
              ))}
            </nav>
            <div className="foot">
              <Link to="/dashboard">All stores</Link>
              <Link to="/dashboard/account">Account security</Link>
              <button type="button" onClick={logout}>
                Log out
              </button>
            </div>
          </aside>
          <main className={`main ${pathname.endsWith("/design") ? "wide" : ""}`}>
            <Outlet />
          </main>
        </div>
      </div>
    </StoreContext.Provider>
  );
}

// The pages that need a right, for example "products"
export function NeedRight({ right }) {
  const { can, base } = useStore();
  return can(right) ? <Outlet /> : <Navigate to={base} replace />;
}

export default StoreLayout;
