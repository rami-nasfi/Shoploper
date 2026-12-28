import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/Sidebar.css";
import { FaUser, FaUserGroup, FaFileInvoiceDollar, FaFolderOpen, FaTag, FaChartPie, FaShop } from "react-icons/fa6";
import { useStoreID } from "../App";
import bootstrapBundleMin from "bootstrap/dist/js/bootstrap.bundle.min";
import ShopLink from "./ShopLink";
import { useStore } from "../contexts/StoreContext";
import { useAuth } from "../contexts/RoleContext";

function Sidebar() {
  const [activeLink, setActiveLink] = useState("Home");
  const { storeID, setStoreID } = useContext(useStoreID);
  const { stores, store: currentStore, can } = useStore();
  const auth = useAuth();
  const navigate = useNavigate();

  const handleSetActiveLink = (link) => {
    setActiveLink(link);
    closeOffcanvas();
  };
  const closeOffcanvas = () => {
    const offcanvasElement = document.getElementById("offcanvasSidebar");
    const bsOffcanvas = bootstrapBundleMin.Offcanvas.getInstance(offcanvasElement);
    if (bsOffcanvas) {
      bsOffcanvas.hide();
    }
  };

  const handleChange = (e) => {
    setStoreID(e.target.value);
    localStorage.setItem("storeID", e.target.value);
  };
  const handleLogout = () => {
    localStorage.clear();
    auth.setRole(null);
    setStoreID(null);
    navigate("/login");
  };
  return (
    <>
      <div className="offcanvas-lg offcanvas-start d-lg-flex flex-column h-100  border-0" tabIndex="-1" id="offcanvasSidebar">
        <div className=" h-100  position-fixed border-end" style={{ width: "inherit" }}>
          <div className="offcanvas-body p-3 flex-column justify-content-between w-100 overflow-y-auto h-100 position-relative">
            <div className="offcanvas-header d-lg-none position-absolute end-0">
              <button
                type="button"
                className="btn-close text-reset"
                data-bs-toggle="offcanvas"
                data-bs-target="#offcanvasSidebar"
                aria-controls="offcanvasSidebar"
              ></button>
            </div>
            <ul className="nav nav-pills flex-column  w-100">
              <li className="nav-item mb-3">
                <div>
                  <img src="/logo.png" alt="Shoploper" style={{ width: "100%" }} />
                </div>
              </li>
              <li className="nav-item mb-3">
                <select className="form-select" aria-label="Store select" onChange={handleChange} value={storeID}>
                  {stores.map((store) => (
                    <option key={store._id} value={store._id}>
                      {store.name}
                    </option>
                  ))}
                </select>
              </li>
              {currentStore && (
                <li className="nav-item mb-3">
                  <ShopLink name={currentStore.name} />
                </li>
              )}

              <li className="nav-item mb-3">
                <Link
                  to="/"
                  className={`nav-link d-flex align-items-center ${activeLink === "Dashboard" ? "active" : ""}`}
                  onClick={() => handleSetActiveLink("Dashboard")}
                >
                  <FaChartPie className="me-2" />
                  Dashboard
                </Link>
              </li>
              <li className="nav-item mb-3">
                <Link
                  to="/product"
                  className={`nav-link d-flex align-items-center ${activeLink === "Product" ? "active" : ""}`}
                  onClick={() => handleSetActiveLink("Product")}
                >
                  <FaTag className="me-2" />
                  Product
                </Link>
              </li>
              <li className="nav-item mb-3">
                <Link
                  to="/category"
                  className={`nav-link d-flex align-items-center ${activeLink === "Category" ? "active" : ""}`}
                  onClick={() => handleSetActiveLink("Category")}
                >
                  <FaFolderOpen className="me-2" />
                  Category
                </Link>
              </li>
              {can("orders") && (
                <li className="nav-item mb-3">
                  <Link
                    to="/order"
                    className={`nav-link d-flex align-items-center ${activeLink === "Order" ? "active" : ""}`}
                    onClick={() => handleSetActiveLink("Order")}
                  >
                    <FaFileInvoiceDollar className="me-2" />
                    Order
                  </Link>
                </li>
              )}
              {can("customers") && (
                <li className="nav-item mb-3">
                  <Link
                    to="/customer"
                    className={`nav-link d-flex align-items-center ${activeLink === "Customer" ? "active" : ""}`}
                    onClick={() => handleSetActiveLink("Customer")}
                  >
                    <FaUserGroup className="me-2" />
                    Customer
                  </Link>
                </li>
              )}
              {can("shop") && (
                <>
                  <li className="nav-item">
                    <Link
                      className="nav-link d-flex align-items-center dropdown-toggle "
                      data-bs-toggle="collapse"
                      data-bs-target="#onlineShopMenu"
                      aria-expanded="false"
                      aria-controls="onlineShopMenu"
                    >
                      <FaShop className="me-2" />
                      Online Shop
                    </Link>
                  </li>
                  <div className="collapse" id="onlineShopMenu">
                    <li className="nav-item">
                      <Link
                        to="/themes"
                        className={`nav-link ${activeLink === "Themes" ? "active" : ""}`}
                        onClick={() => handleSetActiveLink("Themes")}
                      >
                        Themes
                      </Link>
                    </li>
                    <li className="nav-item">
                      <Link
                        to="/settings"
                        className={`nav-link ${activeLink === "Settings" ? "active" : ""}`}
                        onClick={() => handleSetActiveLink("Settings")}
                      >
                        Settings
                      </Link>
                    </li>
                    {can("owner") && (
                      <>
                        <li className="nav-item">
                          <Link
                            to="/team"
                            className={`nav-link ${activeLink === "Team" ? "active" : ""}`}
                            onClick={() => handleSetActiveLink("Team")}
                          >
                            Team
                          </Link>
                        </li>
                        <li className="nav-item">
                          <Link to="/add-store" className="nav-link" onClick={() => handleSetActiveLink("")}>
                            New store
                          </Link>
                        </li>
                      </>
                    )}
                  </div>
                </>
              )}
            </ul>
            <ul className="nav nav-pills flex-column">
              <li className="nav-item mt-3">
                <Link
                  className="nav-link d-flex align-items-center dropdown-toggle"
                  data-bs-toggle="collapse"
                  data-bs-target="#profileMenu"
                  aria-expanded="false"
                  aria-controls="profileMenu"
                >
                  <FaUser className="me-2" />
                  {localStorage.getItem("name")}
                </Link>
              </li>
              <div className="collapse" id="profileMenu">
                <li className="nav-item">
                  <Link className="nav-link" onClick={() => handleLogout()}>
                    Logout
                  </Link>
                </li>
              </div>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}

export default Sidebar;
