import React, { useState, useEffect, useContext, useCallback } from "react";
import { toast } from "react-toastify";
import { useStoreID } from "../App";
import { useStore } from "../contexts/StoreContext";
import api, { getErrorMessage } from "../utils/api";
import { formatDate, whatsappLink } from "../utils/format";
import RightsInput from "./RightsInput";
import TeamTable from "./TeamTable";

const emptyForm = { email: "", rights: ["orders", "customers"] };

function TeamPage() {
  const { storeID } = useContext(useStoreID);
  const { store } = useStore();
  const [team, setTeam] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [invited, setInvited] = useState(null);

  const load = useCallback(async () => {
    try {
      const [staffRes, invitationRes] = await Promise.all([api.get(`/user/store/${storeID}`), api.get(`/user/store/${storeID}/invitations`)]);
      setTeam(staffRes.data.users);
      setInvitations(invitationRes.data.invitations);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }, [storeID]);

  useEffect(() => {
    setInvited(null);
    load();
  }, [load]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/user/invite", { ...form, storeID });
      setInvited({ email: data.email, link: `${window.location.origin}/invitation/${data.token}` });
      setForm(emptyForm);
      load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(invited.link);
      toast.success("Link copied!");
    } catch (error) {
      toast.info("Select the link and copy it");
    }
  };

  const cancelInvitation = async (id) => {
    try {
      await api.delete(`/user/invite/${id}`);
      setInvited(null);
      load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="container pb-5">
      <h2 className="mb-4">Team of {store.name}</h2>
      <form onSubmit={handleSubmit} className="shadow rounded p-4 mb-4">
        <h5>Invite somebody</h5>
        <div className="mb-3">
          <label htmlFor="email" className="form-label">
            Email
          </label>
          <input
            id="email"
            type="email"
            className="form-control"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
        </div>
        <p className="mb-1">He can manage:</p>
        <RightsInput id="invite" value={form.rights} onChange={(rights) => setForm({ ...form, rights })} />
        <button className="btn btn-primary mt-3" type="submit">
          Create the invitation
        </button>
      </form>

      {invited && (
        <div className="alert alert-success" role="status">
          <p>
            Send this link to <strong>{invited.email}</strong>. It works once, for 7 days, and you will not see it again after you leave this page.
          </p>
          <input className="form-control mb-2" aria-label="Invitation link" readOnly value={invited.link} onFocus={(e) => e.target.select()} />
          <div className="d-flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" onClick={copyLink}>
              Copy the link
            </button>
            <a
              className="btn btn-success"
              href={whatsappLink("", `Join the team of ${store.name} on Shoploper: ${invited.link}`)}
              target="_blank"
              rel="noreferrer"
            >
              Send on WhatsApp
            </a>
          </div>
        </div>
      )}

      {invitations.length > 0 && (
        <div className="shadow rounded p-4 mb-4">
          <h5>Waiting for an answer</h5>
          <ul className="list-unstyled mb-0">
            {invitations.map(({ _id, email, expiresAt }) => (
              <li key={_id} className="d-flex flex-wrap justify-content-between align-items-center border-top py-2">
                <span>
                  {email} <small className="text-body-secondary">until {formatDate(expiresAt)}</small>
                </span>
                <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => cancelInvitation(_id)}>
                  Cancel
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <TeamTable team={team} setTeam={setTeam} reload={load} />
    </div>
  );
}

export default TeamPage;
