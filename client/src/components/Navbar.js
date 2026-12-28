import { FaBars } from "react-icons/fa6";

function MainNavigation() {
  return (
    <div className=" ">
      <div className="d-flex justify-content-between  bg-white bg-opacity-50 bg-blur position-fixed custom-w-80 container-lg">
        <div className="d-flex align-items-center justify-content-center">
          <button
            className="btn border d-lg-none"
            type="button"
            data-bs-toggle="offcanvas"
            data-bs-target="#offcanvasSidebar"
            aria-controls="offcanvasSidebar"
          >
            <FaBars />
          </button>
        </div>
        <nav className="navbar navbar-expand-lg position-relative ">
          <div className="position-relative">
            <div className=" navbar-collapse" id="fixedNav">
              <ul className="navbar-nav">
                <li
                  className="nav-item rounded-circle bg-success-subtle d-flex align-items-center justify-content-center fw-bold"
                  style={{ width: "48px", height: "48px" }}
                >
                  {(localStorage.getItem("name") || "?").charAt(0).toUpperCase()}
                </li>
              </ul>
            </div>
          </div>
        </nav>
      </div>
    </div>
  );
}

export default MainNavigation;
