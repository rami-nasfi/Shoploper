import React from "react";
import ListPage from "./ListPage";
import useList from "../hooks/useList";
import { useAuth } from "../contexts/RoleContext";
import { formatPrice } from "../utils/format";

const columns = [
  {
    label: "Image",
    className: "d-none d-lg-table-cell",
    render: ({ images, name }) => images[0] && <img src={images[0]} className="rounded w-16" alt={name} />,
  },
  { label: "Name", render: ({ name }) => name },
  { label: "Category", render: ({ categoryID }) => categoryID?.name || "-" },
  { label: "Price", render: ({ price }) => formatPrice(price) },
  { label: "Status", render: ({ status }) => status },
];

function Product() {
  const list = useList("product", "products");
  const isAdmin = useAuth().role === "admin";

  return (
    <ListPage
      title="Products"
      name="product"
      list={list}
      columns={columns}
      statusOptions={["Active", "Inactive"]}
      addLink={isAdmin && "/add-product"}
      editLink={isAdmin && (({ _id }) => `/edit-product/${_id}`)}
      canDelete={isAdmin}
    />
  );
}

export default Product;
