import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useStore } from "../contexts/StoreContext";

// Pages that need a right, for example "products"
function RightRoutes({ right }) {
  const { store, can } = useStore();
  if (!store) return <div className="container">Loading...</div>;
  return can(right) ? <Outlet /> : <Navigate to="/" replace />;
}

export default RightRoutes;
