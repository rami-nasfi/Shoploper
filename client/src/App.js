import React, { useContext, useState, createContext } from "react";
import { BrowserRouter as Router, Navigate, Routes, Route } from "react-router-dom";
import "./App.scss";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "./App.css";
import Login from "./components/Login";
import Signup from "./components/Signup";
import Sidebar from "./components/Sidebar";
import Product from "./components/Product";
import Dashboard from "./components/Dashboard";
import Order from "./components/Order";
import Customer from "./components/Customer";
import Category from "./components/Category";
import AddEditProduct from "./components/AddEditProduct";
import Navbar from "./components/Navbar";
import AddStore from "./components/AddStore";
import ProtectedRoutes from "./utils/ProtectedRoutes";
import InitialRoute from "./utils/InitialRoute";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import TeamPage from "./components/TeamPage";
import Settings from "./components/Settings";
import Invitation from "./components/Invitation";
import AddEditCustomer from "./components/AddEditCustomer";
import Shop from "./components/shop/Shop";
import AddOrder from "./components/AddOrder";
import AddEditCategory from "./components/AddEditCategory";
import RoleRoutes from "./utils/RoleRoutes";
import RightRoutes from "./utils/RightRoutes";
import { StoreProvider } from "./contexts/StoreContext";
import { AuthProvider } from "./contexts/RoleContext";
import Themes from "./components/Themes";
import { ThemeProvider } from "./contexts/ThemeContext";
export const useStoreID = createContext();

// The pages of the admin and the staff, with the sidebar
function AdminApp() {
  const { storeID } = useContext(useStoreID);

  return (
    <div className="d-lg-flex">
      {storeID && <Sidebar />}
      <div className=" d-flex  gap-5 flex-grow-1 custom-w-80 flex-column ">
        {storeID && <Navbar />}

        <div className={storeID ? "contentBlock" : ""}>
          <Routes>
            <Route element={<ProtectedRoutes />}>
              <Route element={<InitialRoute />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/product" element={<Product />} />
                <Route path="/category" element={<Category />} />
                <Route element={<RightRoutes right="orders" />}>
                  <Route path="/order" element={<Order />} />
                  <Route path="/add-order" element={<AddOrder />} />
                </Route>
                <Route element={<RightRoutes right="customers" />}>
                  <Route path="/customer" element={<Customer />} />
                  <Route path="/add-customer" element={<AddEditCustomer />} />
                  <Route path="/edit-customer/:id" element={<AddEditCustomer />} />
                </Route>
                <Route element={<RightRoutes right="products" />}>
                  <Route path="/add-product" element={<AddEditProduct />} />
                  <Route path="/edit-product/:id" element={<AddEditProduct />} />
                  <Route path="/add-category" element={<AddEditCategory />} />
                  <Route path="/edit-category/:id" element={<AddEditCategory />} />
                </Route>
                <Route element={<RightRoutes right="shop" />}>
                  <Route path="/settings" element={<Settings />} />
                  <Route
                    path="/themes"
                    element={
                      <ThemeProvider>
                        <Themes />
                      </ThemeProvider>
                    }
                  />
                </Route>
                <Route element={<RightRoutes right="owner" />}>
                  <Route path="/team" element={<TeamPage />} />
                </Route>
              </Route>
              <Route element={<RoleRoutes />}>
                <Route path="/add-store" element={<AddStore />} />
              </Route>
            </Route>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [storeID, setStoreID] = useState(localStorage.getItem("storeID"));

  return (
    <useStoreID.Provider value={{ storeID, setStoreID }}>
      <AuthProvider>
        <Router>
          <ToastContainer />
          <Routes>
            <Route path="/store/:name/*" element={<Shop />} />
            <Route path="/invitation/:token" element={<Invitation />} />
            <Route
              path="*"
              element={
                <StoreProvider>
                  <AdminApp />
                </StoreProvider>
              }
            />
          </Routes>
        </Router>
      </AuthProvider>
    </useStoreID.Provider>
  );
}

export default App;
