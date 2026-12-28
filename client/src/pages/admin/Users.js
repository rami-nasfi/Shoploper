import React from "react";
import { toast } from "react-toastify";
import useList from "../../hooks/useList";
import ActionButton from "../../ui/ActionButton";
import Loading from "../../ui/Loading";
import PageHead from "../../ui/PageHead";
import Pages from "../../ui/Pages";
import api from "../../utils/api";
import { formatDate, plural } from "../../utils/format";
import { UserTag } from "./Platform";

function Users() {
  const list = useList("admin/user", "users");

  const suspend = async ({ _id, suspended }) => {
    await api.put(`/admin/user/${_id}`, { suspended: !suspended });
    toast.success(suspended ? "The account is active again" : "The account is suspended");
    await list.reload();
  };

  return (
    <>
      <PageHead title="Users" text={list.total !== undefined && plural(list.total, "account")} />
      <div className="find">
        <input type="search" aria-label="Name or email" placeholder="Name or email" value={list.filter} onChange={(e) => list.setFilter(e.target.value)} />
      </div>
      {!list.items && <Loading error={list.error} />}
      {list.items && (
        <div className="card tablewrap">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Status</th>
                <th className="num">Stores</th>
                <th>Signed up</th>
                <th>
                  <span className="sr">Action</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {list.items.map((user) => (
                <tr key={user._id}>
                  <td>
                    <strong>{user.name}</strong>
                    <br />
                    <span className="hint">{user.email}</span>
                  </td>
                  <td>
                    <UserTag {...user} />
                  </td>
                  <td className="num">{user.stores}</td>
                  <td>{formatDate(user.createdAt)}</td>
                  <td className="num">
                    {!user.platformAdmin && (
                      <ActionButton
                        className={user.suspended ? "btn quiet" : "btn danger"}
                        confirm={!user.suspended && `${user.name} cannot log in any more, and the stores of this account are closed. You can undo this.`}
                        onClick={() => suspend(user)}
                      >
                        {user.suspended ? "Give access back" : "Suspend"}
                      </ActionButton>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pages page={list.page} totalPages={list.totalPages} onChange={list.setPage} />
    </>
  );
}

export default Users;
