import React, { useState } from "react";
import { toast } from "react-toastify";
import useLoad from "../../hooks/useLoad";
import { useStore } from "../../layout/StoreLayout";
import ActionButton from "../../ui/ActionButton";
import Field from "../../ui/Field";
import Form from "../../ui/Form";
import Loading from "../../ui/Loading";
import PageHead from "../../ui/PageHead";
import api from "../../utils/api";
import { formatDate, formatDateTime, whatsappLink } from "../../utils/format";
import { RIGHTS } from "../../utils/options";
import { getSession } from "../../utils/session";
import RightsInput from "./RightsInput";

function Team() {
  const { store } = useStore();
  const team = useLoad(`/user/store/${store._id}`);
  const waiting = useLoad(`/user/store/${store._id}/invitations`);
  if (!team.data || !waiting.data) return <Loading error={team.error || waiting.error} />;

  const { name, email } = getSession();
  const { users, activity } = team.data;
  const { invitations } = waiting.data;

  const cancel = async (id) => {
    await api.delete(`/user/invite/${id}`);
    await waiting.reload();
  };

  return (
    <>
      <PageHead
        title="Team"
        text="Invite people to help you and choose what each one can do. Everyone uses their own login, so never share your password."
      />
      <div className="cols">
        <div className="stack">
          <section className="card">
            <h2>People</h2>
            <ul className="list team">
              <li>
                <div>
                  <strong>{name}</strong>
                  <p className="hint">{email}</p>
                </div>
                <span className="tag info">Owner</span>
              </li>
              {users.map((user) => (
                <Member key={user._id} user={user} onChanged={team.reload} />
              ))}
            </ul>
          </section>
          {invitations.length > 0 && (
            <section className="card">
              <h2>Waiting for an answer</h2>
              <ul className="list">
                {invitations.map(({ _id, email: invited, expiresAt }) => (
                  <li key={_id}>
                    <div>
                      <strong>{invited}</strong>
                      <p className="hint">until {formatDate(expiresAt)}</p>
                    </div>
                    <ActionButton className="btn danger" aria-label={`Cancel the invitation of ${invited}`} onClick={() => cancel(_id)}>
                      Cancel
                    </ActionButton>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section className="card">
            <h2>What your team did</h2>
            {activity.length === 0 && <p className="hint">Important actions of your team will show here.</p>}
            <ul className="list">
              {activity.map(({ _id, userName, text, createdAt }) => (
                <li key={_id}>
                  <span>
                    <strong>{userName}</strong> {text}
                  </span>
                  <span className="hint">{formatDateTime(createdAt)}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <Invite onInvited={waiting.reload} />
      </div>
    </>
  );
}

function Member({ user, onChanged }) {
  const [rights, setRights] = useState(user.rights);
  const labels = RIGHTS.filter(({ name }) => user.rights.includes(name)).map(({ label }) => label);

  const save = async () => {
    await api.put(`/user/staff/${user._id}`, { rights });
    await onChanged();
    return "Rights saved";
  };
  const remove = async () => {
    await api.delete(`/user/staff/${user._id}`);
    toast.success("Removed from the team");
    await onChanged();
  };

  return (
    <li>
      <div>
        <strong>{user.name}</strong>
        <p className="hint">{user.email}</p>
        <p className="hint">{labels.join(", ") || "No rights yet"}</p>
      </div>
      <ActionButton className="btn danger" aria-label={`Remove ${user.name}`} confirm={`${user.name} loses access at once.`} onClick={remove}>
        Remove
      </ActionButton>
      <details>
        <summary>Change the rights of {user.name}</summary>
        <Form onSubmit={save}>
          <RightsInput value={rights} onChange={setRights} />
          <button className="btn primary">Save rights</button>
        </Form>
      </details>
    </li>
  );
}

function Invite({ onInvited }) {
  const { store } = useStore();
  const [email, setEmail] = useState("");
  const [rights, setRights] = useState([]);
  const [invited, setInvited] = useState(null);

  const invite = async () => {
    const { data } = await api.post("/user/invite", { email, rights, storeID: store._id });
    setInvited({ email: data.email, link: `${window.location.origin}/invitation/${data.token}` });
    setEmail("");
    setRights([]);
    await onInvited();
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(invited.link);
      toast.success("Link copied!");
    } catch (error) {
      toast.info("Select the link and copy it");
    }
  };

  return (
    <section className="card">
      <h2>Invite someone</h2>
      {invited && (
        <div className="msg ok stack" role="status" style={{ marginBottom: "1rem" }}>
          <p>
            Send this link to <strong>{invited.email}</strong>. It works once, for 7 days. You will not see it again after you leave this page.
          </p>
          <input aria-label="Invitation link" readOnly value={invited.link} onFocus={(e) => e.target.select()} />
          <div className="row">
            <button type="button" className="btn primary" onClick={copy}>
              Copy link
            </button>
            <a className="btn quiet" target="_blank" rel="noreferrer" href={whatsappLink("", `Join the team of ${store.name} on Shoploper: ${invited.link}`)}>
              Send on WhatsApp
            </a>
          </div>
        </div>
      )}
      <Form onSubmit={invite}>
        <Field label="Their email" type="email" name="email" autoComplete="off" required value={email} onChange={setEmail} />
        <RightsInput value={rights} onChange={setRights} />
        <button className="btn primary" disabled={!rights.length}>
          Create invitation
        </button>
      </Form>
    </section>
  );
}

export default Team;
