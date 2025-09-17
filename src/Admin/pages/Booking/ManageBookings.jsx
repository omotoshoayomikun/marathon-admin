// src/Admin/pages/Booking/ManageBookings.jsx
import React, { useState } from "react";
import Card from "../../../components/form/Card";
import { Button } from "../../../components/form/Buttons";
import BookingSummary from "../../components/BookingSummary";
import { Input } from "../../../components/form/Input";

/**
 * ManageBookings
 * - Mobile-first UI (cards on small screens, table on md+)
 * - View / Edit / Cancel bookings
 * - Sample data used until backend is ready
 */

const sampleBookings = [
  {
    id: "bk_001",
    guest: { firstName: "Chinedu", lastName: "Okonkwo", email: "chinedu@example.com", phone: "+2348010000001" },
    room: { id: "room-1", title: "King Suite" },
    start: "2025-09-18T14:00:00.000Z",
    end: "2025-09-21T10:00:00.000Z",
    guests: { adults: 2, children: 1 },
    status: "Pending",
    createdAt: "2025-08-30T10:00:00.000Z",
    notes: "Late check-in",
  },
  {
    id: "bk_002",
    guest: { firstName: "Aisha", lastName: "Bello", email: "aisha@example.com", phone: "+2348010000002" },
    room: { id: "room-2", title: "Deluxe Double" },
    start: "2025-10-01T14:00:00.000Z",
    end: "2025-10-05T10:00:00.000Z",
    guests: { adults: 1, children: 0 },
    status: "Confirmed",
    createdAt: "2025-08-15T09:30:00.000Z",
    notes: "",
  },
];

const statusOptions = ["Pending", "Confirmed", "Cancelled"];

function formatDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  } catch {
    return iso;
  }
}

export default function ManageBookings() {
  const [bookings, setBookings] = useState(sampleBookings);

  // For modals
  const [viewBooking, setViewBooking] = useState(null);
  const [editBooking, setEditBooking] = useState(null);
  const [deleteBooking, setDeleteBooking] = useState(null);

  // Filters / search
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const filteredBookings = bookings.filter((b) => {
    const matchesSearch =
      search.trim() === "" ||
      b.id.toLowerCase().includes(search.toLowerCase()) ||
      `${b.guest.firstName} ${b.guest.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
      b.room.title.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === "All" || b.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  // Handlers
  const openView = (booking) => setViewBooking(booking);
  const closeView = () => setViewBooking(null);

  const openEdit = (booking) => setEditBooking({ ...booking }); // clone for editing
  const closeEdit = () => setEditBooking(null);

  const openDelete = (booking) => setDeleteBooking(booking);
  const closeDelete = () => setDeleteBooking(null);

  const handleStatusChange = (newStatus) => {
    if (!editBooking) return;
    setEditBooking((prev) => ({ ...prev, status: newStatus }));
  };

  const saveEdit = () => {
    if (!editBooking) return;
    setBookings((prev) => prev.map((b) => (b.id === editBooking.id ? { ...editBooking } : b)));
    closeEdit();
  };

  const confirmDelete = () => {
    if (!deleteBooking) return;
    setBookings((prev) => prev.filter((b) => b.id !== deleteBooking.id));
    closeDelete();
  };

  // Small helper to render status pill
  const StatusPill = ({ status }) => {
    const base = "inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold";
    const color =
      status === "Confirmed" ? "bg-green-100 text-green-800" : status === "Pending" ? "bg-yellow-100 text-yellow-800" : "bg-red-100 text-red-800";
    return <span className={`${base} ${color}`}>{status}</span>;
  };

  return (
    <div className="relative pt-10 px-4">
      <Card headTitle="Manage Bookings">
        <div className="mb-4 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
          <div className="flex gap-2 items-center w-full md:w-auto">
            <Input
              label="Search"
              name="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by booking ID, guest, or room"
            />
            <div className="md:ml-2">
              <select
                className="border rounded px-3 py-2 text-sm"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                aria-label="Filter by status"
              >
                <option>All</option>
                {statusOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              text="Refresh"
              handleClick={() => {
                // placeholder: in real app re-fetch from API
                alert("Refreshing list (placeholder)");
              }}
              styles={{ padding: "8px 12px" }}
            />
          </div>
        </div>

        {/* MOBILE: cards */}
        <div className="space-y-4 md:hidden">
          {filteredBookings.length === 0 && <div className="text-sm text-gray-500">No bookings found.</div>}
          {filteredBookings.map((b) => (
            <div key={b.id} className="bg-white shadow-sm rounded-lg p-4 border">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-sm text-gray-500">Booking</div>
                  <div className="text-base font-semibold mt-1">{b.id}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-500">Created</div>
                  <div className="text-sm">{formatDate(b.createdAt)}</div>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-gray-700">
                <div>
                  <div className="text-xs text-gray-500">Guest</div>
                  <div className="font-medium">{b.guest.firstName} {b.guest.lastName}</div>
                  <div className="text-xs text-gray-500">{b.guest.phone}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-500">Room</div>
                  <div className="font-medium">{b.room.title}</div>
                  <div className="text-xs">{formatDate(b.start)} — {formatDate(b.end)}</div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <StatusPill status={b.status} />
                <div className="flex gap-2">
                  <Button text="View" handleClick={() => openView(b)} styles={{ padding: "6px 8px" }} />
                  <Button text="Edit" handleClick={() => openEdit(b)} styles={{ padding: "6px 8px" }} />
                  <Button text="Cancel" handleClick={() => openDelete(b)} styles={{ padding: "6px 8px", backgroundColor: "transparent", color: "#000" }} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* DESKTOP: table */}
        <div className="hidden md:block">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr className="text-left text-sm text-gray-600">
                  <th className="px-4 py-3">S/N</th>
                  <th className="px-4 py-3">Booking ID</th>
                  <th className="px-4 py-3">Guest</th>
                  <th className="px-4 py-3">Room</th>
                  <th className="px-4 py-3">Dates</th>
                  <th className="px-4 py-3">Guests</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100 text-sm">
                {filteredBookings.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-6 text-center text-gray-500">
                      No bookings found.
                    </td>
                  </tr>
                )}

                {filteredBookings.map((b, idx) => (
                  <tr key={b.id}>
                    <td className="px-4 py-4 align-top">{idx + 1}</td>
                    <td className="px-4 py-4 align-top">{b.id}</td>
                    <td className="px-4 py-4 align-top">
                      <div className="font-medium">{b.guest.firstName} {b.guest.lastName}</div>
                      <div className="text-xs text-gray-500">{b.guest.email}</div>
                    </td>
                    <td className="px-4 py-4 align-top">{b.room.title}</td>
                    <td className="px-4 py-4 align-top">
                      {formatDate(b.start)} — {formatDate(b.end)}
                    </td>
                    <td className="px-4 py-4 align-top">{b.guests.adults} adults, {b.guests.children} children</td>
                    <td className="px-4 py-4 align-top">
                      <StatusPill status={b.status} />
                    </td>
                    <td className="px-4 py-4 align-top">
                      <div className="flex gap-2">
                        <Button text="View" handleClick={() => openView(b)} styles={{ padding: "6px 8px" }} />
                        <Button text="Edit" handleClick={() => openEdit(b)} styles={{ padding: "6px 8px" }} />
                        <Button text="Cancel" handleClick={() => openDelete(b)} styles={{ padding: "6px 8px", backgroundColor: "transparent", color: "#000" }} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Card>

      {/* View modal */}
      {viewBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black opacity-30" onClick={closeView} aria-hidden="true" />
          <div className="relative z-50 w-full max-w-3xl">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="p-4 border-b flex justify-between items-center">
                <h3 className="text-lg font-semibold">Booking Details — {viewBooking.id}</h3>
                <button onClick={closeView} className="text-gray-600">Close</button>
              </div>
              <div className="p-4">
                <BookingSummary
                  room={viewBooking.room}
                  dateRange={{ start: viewBooking.start, end: viewBooking.end }}
                  guests={viewBooking.guests}
                  contact={viewBooking.guest}
                  notes={viewBooking.notes}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit modal */}
      {editBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black opacity-30" onClick={closeEdit} aria-hidden="true" />
          <div className="relative z-50 w-full max-w-2xl">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="p-4 border-b flex justify-between items-center">
                <h3 className="text-lg font-semibold">Edit Booking — {editBooking.id}</h3>
                <button onClick={closeEdit} className="text-gray-600">Close</button>
              </div>

              <div className="p-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <div className="flex gap-2">
                    {statusOptions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => handleStatusChange(s)}
                        className={`px-3 py-1 rounded text-sm border ${
                          editBooking.status === s ? "border-pink-500 bg-pink-50 text-pink-700" : "border-gray-200"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                    <Input name="firstName" value={editBooking.guest.firstName} onChange={(e) => {
                      const v = e.target.value;
                      setEditBooking(prev => ({ ...prev, guest: { ...prev.guest, firstName: v } }));
                    }} />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                    <Input name="lastName" value={editBooking.guest.lastName} onChange={(e) => {
                      const v = e.target.value;
                      setEditBooking(prev => ({ ...prev, guest: { ...prev.guest, lastName: v } }));
                    }} />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <Input name="email" value={editBooking.guest.email} onChange={(e) => {
                      const v = e.target.value;
                      setEditBooking(prev => ({ ...prev, guest: { ...prev.guest, email: v } }));
                    }} />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                    <Input name="phone" value={editBooking.guest.phone} onChange={(e) => {
                      const v = e.target.value;
                      setEditBooking(prev => ({ ...prev, guest: { ...prev.guest, phone: v } }));
                    }} />
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-3">
                  <button onClick={closeEdit} className="px-4 py-2 rounded border">Cancel</button>
                  <button onClick={saveEdit} className="px-4 py-2 rounded bg-pink-600 text-white">Save</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black opacity-30" onClick={closeDelete} aria-hidden="true" />
          <div className="relative z-50 w-full max-w-md">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="p-4 border-b">
                <h3 className="text-lg font-semibold">Cancel Booking</h3>
              </div>
              <div className="p-4">
                <p className="text-sm text-gray-700 mb-4">Are you sure you want to cancel booking <strong>{deleteBooking.id}</strong> for <strong>{deleteBooking.guest.firstName} {deleteBooking.guest.lastName}</strong>?</p>
                <div className="flex justify-end gap-3">
                  <button onClick={closeDelete} className="px-4 py-2 rounded border">No, keep</button>
                  <button onClick={confirmDelete} className="px-4 py-2 rounded bg-red-600 text-white">Yes, cancel</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
