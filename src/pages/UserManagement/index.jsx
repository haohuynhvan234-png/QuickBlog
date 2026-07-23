import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import {
  getAllUsers,
  deleteUser,
  changeUserRole,
} from "@/components/services/userService";

const getLoggedInUser = () => {
  const userStr = localStorage.getItem("user");
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch (e) {
    return null;
  }
};

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [newRole, setNewRole] = useState("user");
  const [submitting, setSubmitting] = useState(false);
  const [deleteCandidate, setDeleteCandidate] = useState(null);

  const navigate = useNavigate();
  const currentUser = getLoggedInUser();

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await getAllUsers();
      const userList = Array.isArray(res.data)
        ? res.data
        : res.data?.users || res.data?.items || res.data?.data || [];
      setUsers(userList);
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Failed to load users",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Bảo vệ Router: Chỉ cho phép admin truy cập
    if (!currentUser || currentUser.role !== "admin") {
      navigate("/home");
      return;
    }

    fetchUsers();
  }, [navigate]);

  const handleDelete = (id, username) => {
    if (id === currentUser.id) {
      alert("Bạn không thể tự xóa tài khoản của chính mình!");
      return;
    }
    setDeleteCandidate({ id, username });
  };

  const confirmDelete = async () => {
    if (!deleteCandidate) return;

    try {
      await deleteUser(deleteCandidate.id);
      setUsers((prev) => prev.filter((u) => u._id !== deleteCandidate.id));
      setDeleteCandidate(null);
      alert("Xóa người dùng thành công!");
    } catch (err) {
      alert(err.response?.data?.message || err.message || "Xóa thất bại");
      await fetchUsers();
      setDeleteCandidate(null);
    }
  };

  const cancelDelete = () => setDeleteCandidate(null);

  const handleOpenEdit = (user) => {
    setEditingUser(user);
    setNewRole(user.role || "user");
  };

  const handleRoleChange = async () => {
    if (!editingUser) return;
    try {
      setSubmitting(true);
      await changeUserRole(editingUser._id, newRole);
      setUsers((prev) =>
        prev.map((u) =>
          u._id === editingUser._id ? { ...u, role: newRole } : u,
        ),
      );
      setEditingUser(null);
      alert("Cập nhật quyền thành công!");
    } catch (err) {
      alert(err.response?.data?.message || err.message || "Cập nhật thất bại");
      await fetchUsers();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {/* Title */}
        <h1 className="mb-10 flex items-center justify-center gap-4 text-4xl font-bold text-slate-900 dark:text-slate-100 sm:text-5xl">
          <span>🧩</span> User Management
        </h1>

        <div className="min-h-[420px]">
          {loading ? (
            <div className="flex min-h-[300px] items-center justify-center">
              <div className="flex flex-col items-center gap-4">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Loading users...
                </p>
              </div>
            </div>
          ) : error ? (
            <div className="mt-12 text-center text-red-500 font-semibold bg-red-50 dark:bg-red-950/20 p-4 rounded-lg border border-red-200">
              Error: {error}
            </div>
          ) : users.length === 0 ? (
            <div className="mt-12 text-center text-slate-500 dark:text-slate-400">
              No users found.
            </div>
          ) : (
            <div className="w-full overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-950/20">
              <table className="w-full min-w-[700px] text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-950/40">
                    <th className="px-6 py-4 font-bold uppercase tracking-wider text-slate-950 dark:text-slate-100">
                      Username
                    </th>
                    <th className="px-6 py-4 font-bold uppercase tracking-wider text-slate-950 dark:text-slate-100">
                      Email
                    </th>
                    <th className="px-6 py-4 font-bold uppercase tracking-wider text-slate-950 dark:text-slate-100">
                      Role
                    </th>
                    <th className="px-6 py-4 font-bold uppercase tracking-wider text-slate-950 dark:text-slate-100 w-36">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr
                      key={user._id}
                      className="border-b border-slate-100 dark:border-slate-900/60 hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition"
                    >
                      <td className="px-6 py-4 font-medium text-slate-900 dark:text-slate-100">
                        {user.username}
                      </td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                        {user.email}
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center rounded-full bg-violet-100 dark:bg-violet-950/40 px-2.5 py-0.5 text-xs font-semibold text-violet-700 dark:text-violet-300 border border-violet-200/50 dark:border-violet-800/30">
                          {user.role || "user"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {/* Button Xóa */}
                          <button
                            onClick={() =>
                              handleDelete(user._id, user.username)
                            }
                            disabled={user._id === currentUser.id}
                            className="inline-flex items-center justify-center rounded-[8px] bg-red-500 hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-700 text-white h-9 w-9 shadow-sm transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            aria-label={`Delete ${user.username}`}
                            title="Xóa người dùng"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="18"
                              height="18"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="stroke-[2.5]"
                            >
                              <path d="M3 6h18"></path>
                              <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                              <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                              <line x1="10" y1="11" x2="10" y2="17"></line>
                              <line x1="14" y1="11" x2="14" y2="17"></line>
                            </svg>
                          </button>

                          {/* Button Đổi Quyền */}
                          <button
                            onClick={() => handleOpenEdit(user)}
                            className="inline-flex items-center justify-center rounded-[8px] bg-indigo-500 hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white h-9 w-9 shadow-sm transition cursor-pointer"
                            aria-label={`Change role for ${user.username}`}
                            title="Đổi quyền hạn"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              stroke-width="2"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              class="lucide lucide-key-round h-5 w-5 stroke-[2.5]"
                              aria-hidden="true"
                            >
                              <path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"></path>
                              <circle
                                cx="16.5"
                                cy="7.5"
                                r=".5"
                                fill="currentColor"
                              ></circle>
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Delete confirmation modal */}
      {deleteCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
                  Delete this user?
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  This user account will be permanently removed.
                </p>
              </div>
              <button
                type="button"
                onClick={cancelDelete}
                className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                aria-label="Close delete confirmation"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={cancelDelete}
                className="inline-flex w-full items-center justify-center rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-900 sm:w-auto"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="inline-flex w-full items-center justify-center rounded-2xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 sm:w-auto"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Shadcn-styled Change Role Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm transition-all duration-200">
          <div className="w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 animate-in fade-in zoom-in-95 duration-200">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
              Change User Role
            </h2>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 leading-normal">
              Select the role for this user. The action will take effect
              immediately.
            </p>

            <div className="mt-6 space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Select Role
                </label>
                <div className="relative mt-2">
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:ring-indigo-950"
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                disabled={submitting}
                className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-900 h-10 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRoleChange}
                disabled={submitting}
                className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 h-10 transition cursor-pointer disabled:opacity-60"
              >
                {submitting ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
