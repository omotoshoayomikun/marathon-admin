// src/Admin/pages/user/ManageUser.jsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Card from "../../../components/form/Card";
import { Button } from "../../../components/form/Buttons";
import { Input } from "../../../components/form/Input";
import { getAllUsers, updateUser, deleteUser } from "../../../services/userService";

/**
 * ManageUser (connected)
 *
 * - Fetches users from backend (GET /api/user) and displays them
 * - Edit -> PUT /api/user/:id
 * - Delete -> DELETE /api/user/:id
 * - Falls back to sample data if backend list endpoint is missing/unavailable
 */

const sampleUsers = [
  {
    id: "u_001",
    firstName: "Chukwu",
    lastName: "Nwosu",
    email: "chukwu.nwosu@example.com",
    phone: "+2348010000001",
    role: "admin",
    createdAt: "2025-08-15T09:30:00.000Z",
  },
  {
    id: "u_002",
    firstName: "Amina",
    lastName: "Sule",
    email: "amina.sule@example.com",
    phone: "+2348010000002",
    role: "manager",
    createdAt: "2025-08-20T11:10:00.000Z",
  },
  {
    id: "u_003",
    firstName: "Emeka",
    lastName: "Okeke",
    email: "emeka.okeke@example.com",
    phone: "+2348010000003",
    role: "staff",
    createdAt: "2025-08-28T14:45:00.000Z",
  },
];

const roleOptions = [
  { id: "all", label: "All" },
  { id: "admin", label: "Admin" },
  { id: "user", label: "User" },
];

function formatDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  } catch {
    return iso;
  }
}

export default function ManageUser() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("all");

  const [viewUser, setViewUser] = useState(null);
  const [editUser, setEditUser] = useState(null);
  const [deleteUserState, setDeleteUserState] = useState(null);

  const [savingEdit, setSavingEdit] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Fetch users from backend; if backend returns unexpected shape or fails, fallback to sampleUsers
  const fetchUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getAllUsers();
      // common backend pattern used elsewhere: { success: true, details: [...] }
      if (res && res.success && Array.isArray(res.details)) {
        const list = res.details.map((u) => ({
          id: u._id || u.id,
          _id: u._id || u.id,
          firstName: u.firstName || u.first_name || "",
          lastName: u.lastName || u.last_name || "",
          email: u.email || "",
          phone: u.phone || "",
          isAdmin: Boolean(u.isAdmin),
          role: u.isAdmin ? "admin" : "user",
          createdAt: u.createdAt || u.created_at || u.created || "",
        }));
        setUsers(list);
      } else if (Array.isArray(res)) {
        // API might return an array directly
        const list = res.map((u) => ({
          id: u._id || u.id,
          _id: u._id || u.id,
          firstName: u.firstName || u.first_name || "",
          lastName: u.lastName || u.last_name || "",
          email: u.email || "",
          phone: u.phone || "",
          isAdmin: Boolean(u.isAdmin),
          role: u.isAdmin ? "admin" : "user",
          createdAt: u.createdAt || u.created_at || "",
        }));
        setUsers(list);
      } else {
        // unknown shape — fallback to sample
        console.warn("getAllUsers returned unexpected shape, falling back to sample data.", res);
        setError("Backend did not return list; using sample data.");
        setUsers(sampleUsers);
      }
    } catch (err) {
      console.error("Failed to fetch users:", err);
      setError("Failed to fetch users from server. Using sample data.");
      setUsers(sampleUsers);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Filtering the list client-side (search + role)
  const filtered = users.filter((u) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      q === "" ||
      (u.id && String(u.id).toLowerCase().includes(q)) ||
      (`${u.firstName || ""} ${u.lastName || ""}`.toLowerCase().includes(q)) ||
      (u.email && u.email.toLowerCase().includes(q)) ||
      (u.phone && u.phone.toLowerCase().includes(q));
    const matchesRole = filterRole === "all" || (filterRole === "admin" ? u.isAdmin : !u.isAdmin);
    return matchesSearch && matchesRole;
  });

  // View modal handlers
  const openView = (u) => setViewUser(u);
  const closeView = () => setViewUser(null);

  // Edit modal handlers
  const openEdit = (u) => {
    // clone user; ensure it has expected props for the form
    setEditUser({
      _id: u._id || u.id,
      id: u.id || u._id,
      firstName: u.firstName || "",
      lastName: u.lastName || "",
      email: u.email || "",
      phone: u.phone || "",
      isAdmin: !!u.isAdmin,
      role: u.role || (u.isAdmin ? "admin" : "user"),
    });
  };
  const closeEdit = () => setEditUser(null);

  const handleEditChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditUser((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const saveEdit = async () => {
    if (!editUser) return;
    setSavingEdit(true);
    try {
      // payload for backend: send only allowed fields
      const payload = {
        firstName: editUser.firstName,
        lastName: editUser.lastName,
        email: editUser.email,
        phone: editUser.phone,
        // backend user model doesn't have 'role' directly — use isAdmin boolean
        isAdmin: Boolean(editUser.isAdmin),
      };

      await updateUser(editUser._id || editUser.id, payload);

      // Refresh list
      await fetchUsers();
      closeEdit();
    } catch (err) {
      console.error("Update user failed:", err);
      alert(err?.response?.data?.message || err?.message || "Failed to update user.");
    } finally {
      setSavingEdit(false);
    }
  };

  // Delete modal handlers
  const openDelete = (u) => setDeleteUserState(u);
  const closeDelete = () => setDeleteUserState(null);

  const confirmDelete = async () => {
    if (!deleteUserState) return;
    setDeleting(true);
    try {
      await deleteUser(deleteUserState._id || deleteUserState.id);
      // refresh
      await fetchUsers();
      closeDelete();
    } catch (err) {
      console.error("Delete user failed:", err);
      alert(err?.response?.data?.message || err?.message || "Failed to delete user.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="w-full px-4 pt-10">
      <Card headTitle="Manage Users">
        <div className="mb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex gap-2 items-center w-full md:w-auto">
            <Input label="Search users" name="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, email, phone or ID" />
            <select className="border rounded px-3 py-2 text-sm" value={filterRole} onChange={(e) => setFilterRole(e.target.value)} aria-label="Filter by role">
              {roleOptions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <Link to="/admin/add-user" className="inline-block">
              <Button text="Add User" styles={{ padding: "8px 12px" }} />
            </Link>
            <Button
              text={loading ? "Refreshing..." : "Refresh"}
              handleClick={fetchUsers}
              styles={{ padding: "8px 12px" }}
            />
          </div>
        </div>

        {error && <div className="mb-3 text-sm text-yellow-700 bg-yellow-50 p-2 rounded">{error}</div>}

        {/* Mobile: cards */}
        <div className="space-y-4 md:hidden">
          {filtered.length === 0 && !loading && <div className="text-sm text-gray-500">No users found.</div>}
          {filtered.map((u) => (
            <div key={u.id || u._id} className="bg-white border rounded-lg p-4 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-sm text-gray-500">User</div>
                  <div className="text-base font-semibold">
                    {u.firstName} {u.lastName}
                  </div>
                  <div className="text-xs text-gray-500">{u.email}</div>
                </div>

                <div className="text-right">
                  <div className="text-sm text-gray-500">Role</div>
                  <div className="font-medium">{u.isAdmin ? "Admin" : "User"}</div>
                  <div className="text-xs text-gray-400 mt-2">{formatDate(u.createdAt)}</div>
                </div>
              </div>

              <div className="mt-3 flex gap-2 justify-end">
                <Button text="View" handleClick={() => openView(u)} styles={{ padding: "6px 8px" }} />
                <Button text="Edit" handleClick={() => openEdit(u)} styles={{ padding: "6px 8px", backgroundColor: "#059669", color: "#fff" }} />
                <Button text="Delete" handleClick={() => openDelete(u)} styles={{ padding: "6px 8px", backgroundColor: "transparent", color: "#111" }} />
              </div>
            </div>
          ))}
        </div>

        {/* Desktop: table */}
        <div className="hidden md:block">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left text-gray-600">
                  <th className="px-4 py-3">S/N</th>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {filtered.length === 0 && !loading && (
                  <tr>
                    <td colSpan={8} className="px-4 py-6 text-center text-gray-500">
                      No users found.
                    </td>
                  </tr>
                )}

                {filtered.map((u, idx) => (
                  <tr key={u.id || u._id}>
                    <td className="px-4 py-4 align-top">{idx + 1}</td>
                    <td className="px-4 py-4 align-top" title={u.id || u._id}>
                      {String(u.id || u._id).slice(0, 12)}
                    </td>
                    <td className="px-4 py-4 align-top">
                      <div className="font-medium">{u.firstName} {u.lastName}</div>
                    </td>
                    <td className="px-4 py-4 align-top">{u.email}</td>
                    <td className="px-4 py-4 align-top">{u.phone}</td>
                    <td className="px-4 py-4 align-top">{u.isAdmin ? "Admin" : "User"}</td>
                    <td className="px-4 py-4 align-top">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-4 align-top">
                      <div className="flex gap-2">
                        <Button text="View" handleClick={() => openView(u)} styles={{ padding: "6px 8px" }} />
                        <Button text="Edit" handleClick={() => openEdit(u)} styles={{ padding: "6px 8px", backgroundColor: "#059669", color: "#fff" }} />
                        <Button text="Delete" handleClick={() => openDelete(u)} styles={{ padding: "6px 8px", backgroundColor: "transparent", color: "#111" }} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Card>

      {/* VIEW modal */}
      {viewUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black opacity-30" onClick={closeView} aria-hidden="true" />
          <div className="relative z-50 w-full max-w-lg">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="p-4 border-b flex justify-between items-center">
                <h3 className="text-lg font-semibold">User — {viewUser.firstName} {viewUser.lastName}</h3>
                <button onClick={closeView} className="text-gray-600">Close</button>
              </div>
              <div className="p-4 space-y-3">
                <div><span className="text-xs text-gray-500">User ID</span><div className="font-medium">{viewUser.id || viewUser._id}</div></div>
                <div><span className="text-xs text-gray-500">Email</span><div className="font-medium">{viewUser.email}</div></div>
                <div><span className="text-xs text-gray-500">Phone</span><div className="font-medium">{viewUser.phone}</div></div>
                <div><span className="text-xs text-gray-500">Role</span><div className="font-medium">{viewUser.isAdmin ? "Admin" : "User"}</div></div>
                <div><span className="text-xs text-gray-500">Created</span><div className="font-medium">{formatDate(viewUser.createdAt)}</div></div>

                <div className="flex justify-end gap-2">
                  <Button text="Edit" handleClick={() => { closeView(); openEdit(viewUser); }} styles={{ padding: "8px 10px", backgroundColor: "#059669", color: "#fff" }} />
                  <Button text="Close" handleClick={closeView} styles={{ padding: "8px 10px" }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDIT modal */}
      {editUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black opacity-30" onClick={closeEdit} aria-hidden="true" />
          <div className="relative z-50 w-full max-w-2xl">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="p-4 border-b flex justify-between items-center">
                <h3 className="text-lg font-semibold">Edit User — {editUser.id}</h3>
                <button onClick={closeEdit} className="text-gray-600">Close</button>
              </div>

              <div className="p-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">First name</label>
                    <Input name="firstName" value={editUser.firstName} onChange={handleEditChange} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Last name</label>
                    <Input name="lastName" value={editUser.lastName} onChange={handleEditChange} />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <Input name="email" value={editUser.email} onChange={handleEditChange} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                    <Input name="phone" value={editUser.phone} onChange={handleEditChange} />
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <label className="block text-sm font-medium text-gray-700">Admin</label>
                  <input type="checkbox" name="isAdmin" checked={!!editUser.isAdmin} onChange={handleEditChange} />
                </div>

                <div className="flex justify-end gap-3">
                  <button onClick={closeEdit} className="px-4 py-2 rounded border">Cancel</button>
                  <button onClick={saveEdit} className="px-4 py-2 rounded bg-pink-600 text-white" disabled={savingEdit}>
                    {savingEdit ? "Saving..." : "Save"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE confirmation */}
      {deleteUserState && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black opacity-30" onClick={closeDelete} aria-hidden="true" />
          <div className="relative z-50 w-full max-w-md">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="p-4 border-b">
                <h3 className="text-lg font-semibold">Delete User</h3>
              </div>
              <div className="p-4">
                <p className="text-sm text-gray-700 mb-4">Are you sure you want to delete user <strong>{deleteUserState.firstName} {deleteUserState.lastName}</strong> (ID: {deleteUserState.id || deleteUserState._id})?</p>
                <div className="flex justify-end gap-3">
                  <button onClick={closeDelete} className="px-4 py-2 rounded border">No, keep</button>
                  <button onClick={confirmDelete} className="px-4 py-2 rounded bg-red-600 text-white" disabled={deleting}>
                    {deleting ? "Deleting..." : "Yes, delete"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
