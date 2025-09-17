// src/Admin/pages/Room/ManageRoom.jsx
import React, { useEffect, useState } from "react";
import Card from "../../../components/form/Card";
import { Button } from "../../../components/form/Buttons";
import UpdateRoom from "./UpdateRoom";
import { getAllRooms, deleteRoom } from "../../../services/roomService";

/**
 * ManageRoom - fetches rooms from backend and displays them
 * - Shows update modal overlay with backdrop
 * - Shows delete confirmation modal overlay with backdrop
 */
export default function ManageRoom() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [toggle, setToggle] = useState({
    update: false,
    delete: false,
  });

  const [activeRoom, setActiveRoom] = useState(null); // room to update
  const [roomToDelete, setRoomToDelete] = useState(null); // room to delete

  // Disable body scroll when any modal is open
  useEffect(() => {
    const modalOpen = toggle.update || toggle.delete;
    if (modalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [toggle.update, toggle.delete]);

  const fetchRooms = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getAllRooms();
      if (res && res.success) {
        setRooms(res.details || []);
      } else {
        setError("Failed to fetch rooms.");
      }
    } catch (err) {
      console.error("Failed to fetch rooms:", err);
      setError(err?.response?.data?.message || err.message || "Failed to fetch rooms.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const handleToggle = (action, room = null) => {
    switch (action) {
      case "update":
        setActiveRoom(room);
        setToggle((t) => ({ ...t, update: !t.update }));
        break;
      case "delete":
        setRoomToDelete(room);
        setToggle((t) => ({ ...t, delete: !t.delete }));
        break;
      default:
        break;
    }
  };

  const handleConfirmDelete = async () => {
    if (!roomToDelete) return;
    try {
      await deleteRoom(roomToDelete._id);
      await fetchRooms();
      setToggle((t) => ({ ...t, delete: false }));
      setRoomToDelete(null);
    } catch (err) {
      console.error("Delete room failed:", err);
      alert(err?.response?.data?.message || "Failed to delete room.");
    }
  };

  const onRoomUpdated = async () => {
    // called after UpdateRoom's onSave - refresh list
    await fetchRooms();
  };

  return (
    <div className="relative pt-10">
      <Card headTitle="Manage Rooms">
        <div className="mt-4">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm text-gray-600">{rooms.length} rooms</div>
            <div className="flex gap-2">
              <Button
                text="Refresh"
                handleClick={fetchRooms}
                styles={{ padding: "6px 10px" }}
              />
            </div>
          </div>

          {loading && <div className="text-center py-8 text-gray-500">Loading rooms...</div>}
          {error && <div className="text-center py-4 text-red-600">{error}</div>}

          {/* Mobile: card layout */}
          <div className="space-y-4 md:hidden">
            {rooms.map((room, idx) => (
              <div key={room._id || idx} className="bg-white border rounded-lg p-4 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-sm text-gray-500">Title</div>
                    <div className="text-base font-semibold">{room.title}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {room.desc ? room.desc.slice(0, 80) + (room.desc.length > 80 ? "..." : "") : ""}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-sm text-gray-500">Category</div>
                    <div className="font-medium">{room.room_type}</div>
                    <div className="text-xs text-gray-400 mt-2">
                      {Array.isArray(room.price) ? `₦${(room.price[0] || 0).toLocaleString()}` : room.price}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex gap-2 justify-end">
                  <Button
                    text="Update"
                    handleClick={() => handleToggle("update", room)}
                    styles={{ padding: "6px 8px", backgroundColor: "#059669", color: "#fff" }}
                  />
                  <Button
                    text="Delete"
                    handleClick={() => handleToggle("delete", room)}
                    styles={{ padding: "6px 8px" }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Desktop: table layout */}
          <div className="hidden md:block">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-left text-gray-600">
                    <th className="px-4 py-3">S/N</th>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Title</th>
                    <th className="px-4 py-3">Description</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Images</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {rooms.length === 0 && !loading && (
                    <tr>
                      <td colSpan={8} className="px-4 py-6 text-center text-gray-500">
                        No rooms found.
                      </td>
                    </tr>
                  )}

                  {rooms.map((room, idx) => (
                    <tr key={room._id || idx}>
                      <td className="px-4 py-4 align-top">{idx + 1}</td>
                      <td className="px-4 py-4 align-top" title={room._id}>
                        {room._id?.slice(0, 8) + (room._id?.length > 8 ? "..." : "")}
                      </td>
                      <td className="px-4 py-4 align-top"><div className="font-medium">{room.title}</div></td>
                      <td className="px-4 py-4 align-top">{room.desc ? room.desc.slice(0, 80) + (room.desc.length > 80 ? "..." : "") : ""}</td>
                      <td className="px-4 py-4 align-top">{room.room_type}</td>
                      <td className="px-4 py-4 align-top">{Array.isArray(room.price) ? `₦${(room.price[0] || 0).toLocaleString()}` : room.price}</td>
                      <td className="px-4 py-4 align-top">{Array.isArray(room.images) ? room.images.length : 0}</td>
                      <td className="px-4 py-4 align-top">
                        <div className="flex gap-2">
                          <Button text="Update" handleClick={() => handleToggle("update", room)} styles={{ padding: "6px 8px", backgroundColor: "#059669", color: "#fff" }} />
                          <Button text="Delete" handleClick={() => handleToggle("delete", room)} styles={{ padding: "6px 8px" }} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Card>

      {/* Update modal overlay */}
      {toggle.update && activeRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setToggle((t) => ({ ...t, update: false }))}
            aria-hidden="true"
          />
          <div className="relative z-50 w-full max-w-4xl">
            <UpdateRoom
              room={activeRoom}
              handleToggle={() => setToggle((t) => ({ ...t, update: false }))}
              onSave={async () => {
                setToggle((t) => ({ ...t, update: false }));
                await onRoomUpdated();
              }}
            />
          </div>
        </div>
      )}

      {/* Delete confirmation modal overlay */}
      {toggle.delete && roomToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/30"
            onClick={() => setToggle((t) => ({ ...t, delete: false }))}
            aria-hidden="true"
          />
          <div className="relative z-50 w-full max-w-md bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Delete Room</h3>
            <p className="text-sm text-gray-600 mb-6">
              Are you sure you want to delete the room <strong>{roomToDelete.title}</strong>? This action cannot be undone.
            </p>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setToggle((t) => ({ ...t, delete: false }))}
                className="px-4 py-2 rounded border border-gray-200 text-sm text-gray-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded bg-red-600 text-white text-sm"
              >
                Yes, delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
