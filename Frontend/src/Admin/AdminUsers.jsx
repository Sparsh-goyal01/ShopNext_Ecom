import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/authContext";
import { adminRequest, jsonRequest } from "./adminApi";

function AdminUsers() {
  const { user: currentUser } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [draftRoles, setDraftRoles] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [savingId, setSavingId] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadUsers() {
      try {
        const data = await adminRequest("/api/v1/admin/users", {
          signal: controller.signal,
        });
        const loadedUsers = Array.isArray(data.users) ? data.users : [];
        setUsers(loadedUsers);
        setDraftRoles(
          Object.fromEntries(
            loadedUsers.map((account) => [
              account._id,
              account.role || "user",
            ]),
          ),
        );
      } catch (loadError) {
        if (loadError.name !== "AbortError") {
          setError(loadError.message || "Unable to load users.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadUsers();
    return () => controller.abort();
  }, [retryCount]);

  const saveRole = async (account) => {
    const role = draftRoles[account._id];
    if (!role || role === account.role) return;

    setSavingId(account._id);
    setError("");
    setNotice("");
    try {
      await adminRequest(
        `/api/v1/admin/user/${account._id}`,
        jsonRequest("PUT", { role }),
      );
      setUsers((current) =>
        current.map((item) =>
          item._id === account._id ? { ...item, role } : item,
        ),
      );
      setNotice(`${account.name}'s role was updated to ${role}.`);
    } catch (saveError) {
      setError(saveError.message || "Unable to update this user's role.");
      setDraftRoles((current) => ({
        ...current,
        [account._id]: account.role || "user",
      }));
    } finally {
      setSavingId("");
    }
  };

  const deleteUser = async (account) => {
    if (
      !window.confirm(
        `Delete ${account.name}'s account? This action cannot be undone.`,
      )
    ) {
      return;
    }

    setDeletingId(account._id);
    setError("");
    setNotice("");
    try {
      await adminRequest(`/api/v1/admin/user/${account._id}`, {
        method: "DELETE",
      });
      setUsers((current) => current.filter((item) => item._id !== account._id));
      setNotice(`${account.name}'s account was deleted.`);
    } catch (deleteError) {
      setError(deleteError.message || "Unable to delete this account.");
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div>
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700">
          Account management
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
          Users
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Review customer accounts and manage administrator access.
        </p>
      </div>

      {notice && (
        <p role="status" className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
          {notice}
        </p>
      )}
      {error && (
        <div role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => {
              setError("");
              setLoading(true);
              setRetryCount((count) => count + 1);
            }}
            className="mt-2 font-semibold underline underline-offset-4"
          >
            Reload users
          </button>
        </div>
      )}

      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <p className="p-6 text-slate-600" role="status">Loading accounts…</p>
        ) : users.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-600">
            No customer accounts found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Account</th>
                  <th className="px-5 py-3 font-semibold">Email status</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((account) => {
                  const isCurrentUser =
                    String(account._id) === String(currentUser?._id);
                  const role = account.role || "user";

                  return (
                    <tr key={account._id}>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">
                          {account.name}
                          {isCurrentUser && (
                            <span className="ml-2 text-xs font-medium text-slate-500">
                              (you)
                            </span>
                          )}
                        </p>
                        <p className="mt-1 text-slate-600">{account.email}</p>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            account.verified
                              ? "bg-emerald-50 text-emerald-800"
                              : "bg-amber-50 text-amber-800"
                          }`}
                        >
                          {account.verified ? "Verified" : "Unverified"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <select
                          aria-label={`Role for ${account.name}`}
                          value={draftRoles[account._id] || role}
                          disabled={isCurrentUser || savingId === account._id}
                          onChange={(event) =>
                            setDraftRoles((current) => ({
                              ...current,
                              [account._id]: event.target.value,
                            }))
                          }
                          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-100"
                        >
                          <option value="user">Customer</option>
                          <option value="admin">Administrator</option>
                        </select>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-3">
                          {!isCurrentUser && draftRoles[account._id] !== role && (
                            <button
                              type="button"
                              disabled={savingId === account._id}
                              onClick={() => saveRole(account)}
                              className="font-semibold text-emerald-700 hover:text-emerald-900 disabled:opacity-50"
                            >
                              {savingId === account._id ? "Saving…" : "Save role"}
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={
                              isCurrentUser || deletingId === account._id
                            }
                            onClick={() => deleteUser(account)}
                            className="font-semibold text-red-700 hover:text-red-900 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            {deletingId === account._id ? "Deleting…" : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <p className="mt-3 text-xs leading-5 text-slate-500">
        Your own administrator role and account cannot be changed or deleted here.
      </p>
    </div>
  );
}

export default AdminUsers;