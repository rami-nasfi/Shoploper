import React from "react";
import { toast } from "react-toastify";
import ListPage from "./ListPage";
import useList from "../hooks/useList";
import { useAuth } from "../contexts/RoleContext";
import api, { getErrorMessage } from "../utils/api";
import { formatDate, formatPrice } from "../utils/format";

const ORDER_STATUS = ["Pending", "Paid", "Shipped", "Cancelled"];

function Order() {
  const list = useList("order", "orders");
  const isAdmin = useAuth().role === "admin";

  const changeStatus = async (id, status) => {
    try {
      await api.put(`/order/${id}`, { status });
      toast.success("Order updated successfully!");
      list.load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const columns = [
    { label: "Date", render: ({ createdAt }) => formatDate(createdAt) },
    { label: "Customer", render: ({ customerName }) => customerName },
    {
      label: "Products",
      className: "d-none d-lg-table-cell",
      render: ({ items }) => items.map(({ name, quantity }) => `${quantity} × ${name}`).join(", "),
    },
    { label: "Total", render: ({ total }) => formatPrice(total) },
    {
      label: "Status",
      render: ({ _id, status }) => (
        <select
          className="form-select form-select-sm w-auto"
          aria-label="Order status"
          value={status}
          onChange={(e) => changeStatus(_id, e.target.value)}
        >
          {ORDER_STATUS.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      ),
    },
  ];

  return <ListPage title="Orders" name="order" list={list} columns={columns} statusOptions={ORDER_STATUS} addLink="/add-order" canDelete={isAdmin} />;
}

export default Order;
