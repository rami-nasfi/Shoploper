import React from "react";
import ListPage from "./ListPage";
import useList from "../hooks/useList";
import { useAuth } from "../contexts/RoleContext";

const columns = [
  {
    label: "Image",
    className: "d-none d-lg-table-cell",
    render: ({ image, name }) => image && <img src={image} className="rounded w-16" alt={name} />,
  },
  { label: "Name", render: ({ name }) => name },
  { label: "Parent category", render: ({ categoryID }) => categoryID?.name || "-" },
  { label: "Status", render: ({ status }) => status },
];

function Category() {
  const list = useList("category", "categories");
  const isAdmin = useAuth().role === "admin";

  return (
    <ListPage
      title="Categories"
      name="category"
      list={list}
      columns={columns}
      statusOptions={["Active", "Inactive"]}
      addLink={isAdmin && "/add-category"}
      editLink={isAdmin && (({ _id }) => `/edit-category/${_id}`)}
      canDelete={isAdmin}
    />
  );
}

export default Category;
