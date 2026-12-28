import React from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { FaCopy, FaUpRightFromSquare } from "react-icons/fa6";

// Opens the public page of the store, or copies its address to share it
function ShopLink({ name }) {
  const path = `/store/${name}`;

  const copy = async () => {
    const address = window.location.origin + path;
    try {
      await navigator.clipboard.writeText(address);
      toast.success("Link copied!");
    } catch (error) {
      toast.info(address, { autoClose: false });
    }
  };

  return (
    <div className="d-flex align-items-center justify-content-between">
      <Link to={path} target="_blank" className="nav-link d-flex align-items-center">
        <FaUpRightFromSquare className="me-2" />
        View my shop
      </Link>
      <button type="button" className="btn border-0" aria-label="Copy the link of the shop" onClick={copy}>
        <FaCopy />
      </button>
    </div>
  );
}

export default ShopLink;
