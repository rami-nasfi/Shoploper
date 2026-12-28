import React from "react";
import { FaFacebook, FaGithub, FaLinkedin } from "react-icons/fa6";

function Footer() {
  return (
    <div>
      <footer className="d-flex flex-wrap justify-content-between align-items-center py-3 my-4 border-top">
        <div className="col-md-4 d-flex align-items-center">
          <span className="mb-3 mb-md-0 text-muted">© {new Date().getFullYear()} Shoploper</span>
        </div>

        <ul className="nav col-md-4 justify-content-end list-unstyled d-flex">
          <li className="ms-3">
            <a className="text-muted" href="https://www.linkedin.com/in/mohamed-rami-nasfi" target="_blank" rel="noreferrer">
              <h4>
                <FaLinkedin />
              </h4>
            </a>
          </li>
          <li className="ms-3">
            <a className="text-muted" href="https://github.com/rami-nasfi" target="_blank" rel="noreferrer">
              <h4>
                <FaGithub />
              </h4>
            </a>
          </li>
          <li className="ms-3">
            <a className="text-muted" href="https://www.facebook.com/rami.nasfi" target="_blank" rel="noreferrer">
              <h4>
                <FaFacebook />
              </h4>
            </a>
          </li>
        </ul>
      </footer>
    </div>
  );
}

export default Footer;
