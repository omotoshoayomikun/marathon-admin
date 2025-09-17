// src/Admin/pages/Room/ManageRoom.jsx
import React, { useState } from "react";
import Card from "../../../components/form/Card";
import { Button } from "../../../components/form/Buttons";
import UpdateRoom from "./UpdateRoom";
import { getAllRooms, deleteRoom } from "../../../services/roomService";

/**
 * ManageRoom
 *
 * - Mobile-first, Tailwind-based layout
 * - Sample data used until backend is integrated
 * - Update uses existing UpdateRoom component (renders as modal)
 * - Delete uses an inline confirmation modal and removes from local state
 */

function ManageRoom() {
  // sample data (replace with API when backend is ready)
  const [rooms, setRooms] = useState([
    {
      id: "r_1_55757",
      title: "King Size Bed",
      description:
        "Large suite with king-size bed, private bathroom, and city view. Includes free Wi-Fi and breakfast.",
      category: "King Suite",
      price: 500000,
      images: [], // could be URLs or File objects depending on integration
    },
    {
      id: "r_2_99432",
      title: "Deluxe Double",
      description: "Comfortable double room with balcony and AC.",
      category: "Deluxe",
      price: 250000,
      images: [],
    },
  ]);

  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showUpdateModal, setShowUpdateModal] = useState(false);

  const [roomToDelete, setRoomToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Open update modal
  const openUpdate = (room) => {
    setSelectedRoom(room);
    setShowUpdateModal(true);
  };

  const closeUpdate = () => {
    setSelectedRoom(null);
    setShowUpdateModal(false);
  };

  // Open delete confirmation
  const openDeleteConfirm = (room) => {
    setRoomToDelete(room);
    setShowDeleteModal(true);
  };

  const closeDeleteConfirm = () => {
    setRoomToDelete(null);
    setShowDeleteModal(false);
  };

  // Confirm deletion (local state)
  const confirmDelete = () => {
    if (!roomToDelete) return;
    setRooms((prev) => prev.filter((r) => r.id !== roomToDelete.id));
    closeDeleteConfirm();
  };

  return (
    <div className="relative pt-10 px-4">
      <Card headTitle="Manage Rooms">
        {/* Table wrapper */}
        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr className="text-left text-sm text-gray-600">
                <th className="px-4 py-3 w-12">S/N</th>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Images</th>
                <th className="px-4 py-3 w-36">Actions</th>
              </tr>
            </thead>

            <tbody className="bg-white divide-y divide-gray-100">
              {rooms.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-6 text-center text-gray-500">
                    No rooms found. Add rooms via the Add Room page.
                  </td>
                </tr>
              )}

              {rooms.map((room, index) => (
                <tr key={room.id} className="text-sm">
                  <td className="px-4 py-4 align-top">{index + 1}</td>
                  <td className="px-4 py-4 align-top" title={room.id}>
                    {room.id.length > 8 ? `${room.id.slice(0, 8)}...` : room.id}
                  </td>
                  <td className="px-4 py-4 align-top">{room.title}</td>
                  <td className="px-4 py-4 align-top max-w-[300px]">
                    <div className="text-gray-700 line-clamp-2">{room.description}</div>
                  </td>
                  <td className="px-4 py-4 align-top">{room.category}</td>
                  <td className="px-4 py-4 align-top">₦{Number(room.price).toLocaleString()}</td>
                  <td className="px-4 py-4 align-top">
                    {room.images && room.images.length > 0 ? (
                      <div className="flex items-center gap-2">
                        {/* display at most 3 thumbnails */}
                        {room.images.slice(0, 3).map((img, i) => (
                          // img could be URL string or File — show placeholder if unknown
                          <div key={i} className="w-10 h-10 bg-gray-100 rounded overflow-hidden flex items-center justify-center text-xs text-gray-500">
                            img
                          </div>
                        ))}
                        {room.images.length > 3 && <span className="text-xs text-gray-500">+{room.images.length - 3}</span>}
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400">No images</span>
                    )}
                  </td>

                  <td className="px-4 py-4 align-top">
                    <div className="flex gap-2">
                      <Button
                        text="Update"
                        handleClick={() => openUpdate(room)}
                        styles={{ padding: "6px 10px", backgroundColor: "#059669", color: "#fff" }}
                      />
                      <Button
                        text="Delete"
                        handleClick={() => openDeleteConfirm(room)}
                        styles={{ padding: "6px 10px", backgroundColor: "transparent", color: "#111", border: "1px solid #e5e7eb" }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Update modal (renders your existing UpdateRoom component) */}
      {showUpdateModal && selectedRoom && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
          {/* backdrop */}
          <div
            className="absolute inset-0 bg-black opacity-40"
            onClick={closeUpdate}
            aria-hidden="true"
          />
          <div className="relative z-50 w-full max-w-3xl">
            {/* If UpdateRoom expects props, pass them. I'm sending handleClose and room */}
            <UpdateRoom room={selectedRoom} handleToggle={() => closeUpdate()} />
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {showDeleteModal && roomToDelete && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black opacity-30"
            onClick={closeDeleteConfirm}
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
                onClick={closeDeleteConfirm}
                className="px-4 py-2 rounded border border-gray-200 text-sm text-gray-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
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

export default ManageRoom;
