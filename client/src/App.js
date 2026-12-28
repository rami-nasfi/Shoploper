import React from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./styles/app.scss";
import "./styles/shop.scss";
import { getSession } from "./utils/session";
import AdminLayout from "./layout/AdminLayout";
import StoreLayout, { NeedRight } from "./layout/StoreLayout";
import TopLayout from "./layout/TopLayout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Invitation from "./pages/Invitation";
import Stores from "./pages/Stores";
import NewStore from "./pages/NewStore";
import Account from "./pages/Account";
import Overview from "./pages/dashboard/Overview";
import Orders from "./pages/dashboard/Orders";
import Order from "./pages/dashboard/Order";
import NewOrder from "./pages/dashboard/NewOrder";
import Analytics from "./pages/dashboard/Analytics";
import Products from "./pages/dashboard/Products";
import EditProduct from "./pages/dashboard/EditProduct";
import Categories from "./pages/dashboard/Categories";
import Customers from "./pages/dashboard/Customers";
import Offers from "./pages/dashboard/Offers";
import Reviews from "./pages/dashboard/Reviews";
import Design from "./pages/dashboard/Design";
import Settings from "./pages/dashboard/Settings";
import Team from "./pages/dashboard/Team";
import Platform from "./pages/admin/Platform";
import Users from "./pages/admin/Users";
import AllStores from "./pages/admin/AllStores";
import Shop from "./shop/Shop";

const NeedLogin = () => (getSession() ? <Outlet /> : <Navigate to="/login" replace />);
const NoLogin = () => (getSession() ? <Navigate to="/dashboard" replace /> : <Outlet />);

function App() {
  return (
    <BrowserRouter>
      <ToastContainer position="bottom-right" autoClose={3000} />
      <Routes>
        {/* The public shop of each store */}
        <Route path="/store/:name/*" element={<Shop />} />
        <Route path="/invitation/:token" element={<Invitation />} />

        <Route element={<NoLogin />}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Route>

        <Route element={<NeedLogin />}>
          <Route path="/dashboard" element={<TopLayout />}>
            <Route index element={<Stores />} />
            <Route path="new" element={<NewStore />} />
            <Route path="account" element={<Account />} />
          </Route>

          <Route path="/dashboard/:storeID" element={<StoreLayout />}>
            <Route index element={<Overview />} />
            <Route element={<NeedRight right="orders" />}>
              <Route path="orders" element={<Orders />} />
              <Route path="orders/new" element={<NewOrder />} />
              <Route path="orders/:id" element={<Order />} />
            </Route>
            <Route element={<NeedRight right="analytics" />}>
              <Route path="analytics" element={<Analytics />} />
            </Route>
            <Route element={<NeedRight right="products" />}>
              <Route path="products" element={<Products />} />
              <Route path="products/new" element={<EditProduct />} />
              <Route path="products/:id" element={<EditProduct />} />
              <Route path="categories" element={<Categories />} />
            </Route>
            <Route element={<NeedRight right="customers" />}>
              <Route path="customers" element={<Customers />} />
            </Route>
            <Route element={<NeedRight right="offers" />}>
              <Route path="offers" element={<Offers />} />
            </Route>
            <Route element={<NeedRight right="reviews" />}>
              <Route path="reviews" element={<Reviews />} />
            </Route>
            <Route element={<NeedRight right="design" />}>
              <Route path="design" element={<Design />} />
            </Route>
            <Route element={<NeedRight right="settings" />}>
              <Route path="settings" element={<Settings />} />
            </Route>
            <Route element={<NeedRight right="owner" />}>
              <Route path="team" element={<Team />} />
            </Route>
          </Route>

          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Platform />} />
            <Route path="users" element={<Users />} />
            <Route path="stores" element={<AllStores />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
