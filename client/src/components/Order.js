import React from "react";
import { toast } from "react-toastify";
import { FaWhatsapp } from "react-icons/fa6";
import ListPage from "./ListPage";
import useList from "../hooks/useList";
import { useStore } from "../contexts/StoreContext";
import api, { getErrorMessage } from "../utils/api";
import { formatDate, formatPrice, whatsappLink } from "../utils/format";
import { ORDER_STATUS, PAYMENT_LABELS } from "../utils/options";

function Order() {
  const list = useList("order", "orders");
  const { store, can } = useStore();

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
    {
      label: "Order",
      render: ({ createdAt, reference }) => (
        <>
          {formatDate(createdAt)}
          {reference && <small className="d-block text-body-secondary text-nowrap">{reference}</small>}
        </>
      ),
    },
    {
      label: "Customer",
      render: ({ customerName, phone, address, note, reference }) => (
        <>
          {customerName}
          {phone?.startsWith("+") ? (
            <a
              className="d-block text-nowrap"
              href={whatsappLink(phone, `Hello ${customerName}, this is ${store?.name} about your order ${reference || ""}`)}
              target="_blank"
              rel="noreferrer"
            >
              <FaWhatsapp className="me-1" aria-label="WhatsApp" />
              {phone}
            </a>
          ) : (
            phone && <span className="d-block">{phone}</span>
          )}
          {address && <small className="d-block">{address}</small>}
          {note && <small className="d-block text-body-secondary">Note: {note}</small>}
        </>
      ),
    },
    {
      label: "Products",
      className: "d-none d-lg-table-cell",
      render: ({ items }) => items.map(({ name, quantity }) => `${quantity} × ${name}`).join(", "),
    },
    {
      label: "Total",
      render: ({ total, currency, paymentMethod, paymentOperator, paymentReference }) => (
        <>
          {formatPrice(total, currency)}
          {paymentMethod && <small className="d-block text-body-secondary">{paymentOperator || PAYMENT_LABELS[paymentMethod]}</small>}
          {paymentReference && <small className="d-block text-body-secondary text-break">No. {paymentReference}</small>}
        </>
      ),
    },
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

  return (
    <ListPage
      title="Orders"
      name="order"
      list={list}
      columns={columns}
      statusOptions={ORDER_STATUS}
      // The form shows the list of customers
      addLink={can("customers") && "/add-order"}
      canDelete={can("owner")}
    />
  );
}

export default Order;
