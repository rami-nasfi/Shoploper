import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaPenToSquare, FaRegTrashCan } from "react-icons/fa6";
import Modal from "./Modal";
import Pagination from "./Pagination";

const deleteModal = {
  msgModal: "Are you sure you want to delete this item?",
  titleModal: "Warning",
  colorModalBtn: "btn-danger",
  textModalBtn: "Delete",
};

// The page shared by the products, categories, orders and customers.
// columns: [{ label, render: (item) => ..., className }]
function ListPage({ title, name, list, columns, statusOptions, addLink, editLink, canDelete }) {
  const [deleteItemId, setDeleteItemId] = useState(null);
  const { items, loading, filter, changeFilter, status, changeStatus, page, setPage, totalPages, remove } = list;
  const hasActions = Boolean(editLink || canDelete);

  return (
    <div className="container">
      <div className="d-flex justify-content-between mb-5">
        <h2>{title}</h2>
        {addLink && (
          <div className="text-end">
            <Link to={addLink} className="btn btn-primary">
              Add {name}
            </Link>
          </div>
        )}
      </div>
      <div className="shadow rounded p-2">
        <div className="d-flex justify-content-between gap-2 m-2">
          <input
            type="text"
            className="form-control w-50"
            value={filter}
            placeholder={`Search ${name} ....`}
            aria-label={`Search ${name}`}
            onChange={(e) => changeFilter(e.target.value)}
          />
          {statusOptions && (
            <div>
              <select className="form-select" aria-label="Status" value={status} onChange={(e) => changeStatus(e.target.value)}>
                <option value="">Status</option>
                {statusOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
        <div className="table-responsive px-2">
          <table className="table table-striped">
            <thead>
              <tr>
                {columns.map(({ label, className = "" }) => (
                  <th key={label} scope="col" className={className}>
                    {label}
                  </th>
                ))}
                {hasActions && <th scope="col" aria-label="Actions"></th>}
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 1} className="text-center py-4">
                    {loading ? "Loading..." : `No ${title.toLowerCase()} found.`}
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id}>
                    {columns.map(({ label, render, className = "" }) => (
                      <td key={label} className={`align-middle ${className}`}>
                        {render(item)}
                      </td>
                    ))}
                    {hasActions && (
                      <td className="align-middle">
                        <div className="d-flex justify-content-end">
                          {editLink && (
                            <Link to={editLink(item)} className="btn border-0" aria-label={`Edit ${name}`}>
                              <FaPenToSquare />
                            </Link>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              className="btn border-0"
                              aria-label={`Delete ${name}`}
                              data-bs-toggle="modal"
                              data-bs-target="#exampleModal"
                              onClick={() => setDeleteItemId(item._id)}
                            >
                              <FaRegTrashCan />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>
      <Modal dataModal={deleteModal} action={() => remove(deleteItemId)} />
    </div>
  );
}

export default ListPage;
