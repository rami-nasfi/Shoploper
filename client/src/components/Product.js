import React from "react";
import ListPage from "./ListPage";
import useList from "../hooks/useList";
import { useStore } from "../contexts/StoreContext";
import { formatPrice } from "../utils/format";

function Product() {
  const list = useList("product", "products");
  const { can, currency } = useStore();
  const canEdit = can("products");

  const columns = [
    {
      label: "Image",
      className: "d-none d-lg-table-cell",
      render: ({ images, name }) => images[0] && <img src={images[0]} className="rounded w-16" alt={name} />,
    },
    { label: "Name", render: ({ name }) => name },
    { label: "Category", render: ({ categoryID }) => categoryID?.name || "-" },
    { label: "Price", render: ({ price }) => formatPrice(price, currency) },
    { label: "Status", render: ({ status }) => status },
  ];

  return (
    <ListPage
      title="Products"
      name="product"
      list={list}
      columns={columns}
      statusOptions={["Active", "Inactive"]}
      addLink={canEdit && "/add-product"}
      editLink={canEdit && (({ _id }) => `/edit-product/${_id}`)}
      canDelete={canEdit}
    />
  );
}

export default Product;
