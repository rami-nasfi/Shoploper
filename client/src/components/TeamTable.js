import React, { useState } from "react";
import { toast } from "react-toastify";
import { FaRegTrashCan } from "react-icons/fa6";
import Modal from "./Modal";
import RightsInput from "./RightsInput";
import api, { getErrorMessage } from "../utils/api";

const deleteModal = {
  msgModal: "Are you sure you want to delete this from the team?",
  titleModal: "Warning",
  colorModalBtn: "btn-danger",
  textModalBtn: "Delete",
};

function TeamTable({ team, setTeam, reload }) {
  const [deleteItemId, setDeleteItemId] = useState(null);

  const changeRights = async (id, rights) => {
    // Move the checkbox at once, reload() puts it back if the server refused
    setTeam(team.map((member) => (member._id === id ? { ...member, rights } : member)));
    try {
      await api.put(`/user/staff/${id}`, { rights });
      toast.success("Rights saved!");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
    reload();
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/user/staff/${id}`);
      reload();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="shadow rounded p-4">
      <h5>Members</h5>
      {team.length === 0 && <p className="mb-0">There are no staff members yet.</p>}
      {team.map(({ _id, name, email, rights }) => (
        <div key={_id} className="d-flex justify-content-between gap-3 border-top py-3">
          <div>
            <strong>{name}</strong> <span className="text-body-secondary">{email}</span>
            <div className="mt-2">
              <RightsInput id={_id} value={rights} onChange={(value) => changeRights(_id, value)} />
            </div>
          </div>
          <button
            type="button"
            aria-label={`Remove ${name}`}
            className="btn border-0 align-self-start"
            data-bs-toggle="modal"
            data-bs-target="#exampleModal"
            onClick={() => setDeleteItemId(_id)}
          >
            <FaRegTrashCan />
          </button>
        </div>
      ))}
      <Modal dataModal={deleteModal} action={() => handleDelete(deleteItemId)} />
    </div>
  );
}

export default TeamTable;
