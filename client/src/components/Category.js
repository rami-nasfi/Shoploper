import React from "react";
import ListPage from "./ListPage";
import useList from "../hooks/useList";
import { useStore } from "../contexts/StoreContext";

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
  const { can } = useStore();
  const canEdit = can("products");

  return (
    <ListPage
      title="Categories"
      name="category"
      list={list}
      columns={columns}
      statusOptions={["Active", "Inactive"]}
      addLink={canEdit && "/add-category"}
      editLink={canEdit && (({ _id }) => `/edit-category/${_id}`)}
      canDelete={canEdit}
    />
  );
}

export default Category;
