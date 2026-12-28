import React from "react";
import ListPage from "./ListPage";
import useList from "../hooks/useList";
import { useAuth } from "../contexts/RoleContext";
import { formatDate } from "../utils/format";

const columns = [
  { label: "Name", render: ({ name }) => name },
  { label: "Email", render: ({ email }) => email },
  { label: "Phone", render: ({ phone }) => phone || "-" },
  { label: "Since", className: "d-none d-lg-table-cell", render: ({ createdAt }) => formatDate(createdAt) },
];

function Customer() {
  const list = useList("customer", "customers");
  const isAdmin = useAuth().role === "admin";

  return (
    <ListPage
      title="Customers"
      name="customer"
      list={list}
      columns={columns}
      addLink="/add-customer"
      editLink={({ _id }) => `/edit-customer/${_id}`}
      canDelete={isAdmin}
    />
  );
}

export default Customer;
