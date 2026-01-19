// src/Admin/pages/Room/UpdateRoom.jsx
import React, { useEffect, useState, useMemo } from "react";
import Card from "../../../components/form/Card";
import { Input, TextArea } from "../../../components/form/Input";
import { Button, RoundFileButton } from "../../../components/form/Buttons";
import { updateRoom as updateRoomService } from "../../../services/roomService";
import { amenities as AMENITIES } from "../../../utils/data";
import { ROOM_TYPES as ROOM_TYPES } from "../../../utils/data";
import { IoClose } from "react-icons/io5"; // Importing IoClose icon for the close button
//IoClose } from "react-icons/io5";

/**
 * UpdateRoom component
 * Props:
 * - room: the room object from API
 * - handleToggle: function to close modal
 * - onSave: callback invoked after successful update
 */

export default function UpdateRoom({ room, handleToggle, onSave }) {
  const [roomState, setRoomState] = useState({
    title: room?.title || "",
    desc: room?.desc || "",
    roomType: room?.room_type || "room",
    price: Array.isArray(room?.price) ? room.price.join(", ") : String(room?.price ?? ""),
    maxPeople: room?.max_people ?? 1,
    selectedAmenities: room?.amenities || [],
    roomNumbers: (room?.room_numbers || []).map(rn => ({ number: rn.number, unavailableDates: rn.unavailableDates || [] })),
    existingImages: room?.images || [],
    newFiles: [],
  });

  const [imagesToDelete, setImagesToDelete] = useState([]);
  const [roomNumInput, setRoomNumInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const previews = useMemo(() => {
    return roomState.newFiles.map(f => URL.createObjectURL(f));
  }, [roomState.newFiles]);

  useEffect(() => {
    return () => {
      previews.forEach(url => URL.revokeObjectURL(url));
    };
  }, [previews]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setRoomState(prev => ({ ...prev, [name]: value }));
  };

  const toggleAmenity = (amenity) => {
    setRoomState(prev => {
      const exists = prev.selectedAmenities.find(a => a.name === amenity.name);
      const updatedAmenities = exists
        ? prev.selectedAmenities.filter(p => p.name !== amenity.name)
        : [...prev.selectedAmenities, amenity];
      return { ...prev, selectedAmenities: updatedAmenities };
    });
  };

  const addRoomNumber = () => {
    if (!roomNumInput) return;
    setRoomState(prev => ({
      ...prev,
      roomNumbers: [...prev.roomNumbers, { number: roomNumInput, unavailableDates: [] }]
    }));
    setRoomNumInput("");
  };

  const removeRoomNumber = (number) => {
    setRoomState(prev => ({
      ...prev,
      roomNumbers: prev.roomNumbers.filter(r => r.number !== number)
    }));
  };

  const handleFilesSelected = (e) => {
    const files = Array.from(e.target.files);
    setRoomState(prev => ({ ...prev, newFiles: [...prev.newFiles, ...files] }));
  };

  const handleAddImagesFile = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;
    setRoomState((prev) => ({
      ...prev,
      newFiles: [...prev.newFiles, ...selectedFiles],
    }));
  };

  const removeNewFileAt = (index) => {
    setRoomState(prev => ({
      ...prev,
      newFiles: prev.newFiles.filter((_, i) => i !== index)
    }));
  };

  const markExistingImageForDelete = (public_id) => {
    setImagesToDelete(prev => [...prev, public_id]);
    setRoomState(prev => ({
      ...prev,
      existingImages: prev.existingImages.filter(img => img.public_id !== public_id)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      // Pass the roomState directly to the service. The service now handles all data transformations.
      await updateRoomService(room._id, roomState, imagesToDelete);

      setSaving(false);
      if (typeof onSave === "function") await onSave();
      if (typeof handleToggle === "function") handleToggle();
    } catch (err) {
      console.error("UpdateRoom error:", err);
      const msg = err?.response?.data?.message || err?.message || "Update failed";
      setError(msg);
      setSaving(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Update Room</h2>
        <button
          onClick={() => handleToggle && handleToggle()}
          className="text-gray-500 hover:text-gray-800"
        >
          <IoClose size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Title
          </label>
          <Input
            name="title"
            type="text"
            value={roomState.title}
            onChange={handleChange}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          {typeof TextArea !== "undefined" ? (
            <TextArea
              name="desc"
              value={roomState.desc}
              onChange={handleChange}
            />
          ) : (
            <textarea
              name="desc"
              value={roomState.desc}
              onChange={handleChange}
              className="w-full border rounded p-2"
              rows={4}
            />
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <input name="roomType" value={roomState.roomType} onChange={handleChange} className="w-full border rounded p-2" />
          </div> */}
          <div>
            <label
              htmlFor="roomType"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Category
            </label>
            <select
              id="roomType"
              name="roomType"
              value={roomState.roomType}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 text-sm"
            >
              {ROOM_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Price (comma-separated)
            </label>
            <input
              name="price"
              value={roomState.price}
              onChange={handleChange}
              type="text"
              className="w-full border rounded px-3 py-2"
              placeholder="e.g. 700, 600"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Max People
            </label>
            <input
              name="maxPeople"
              value={roomState.maxPeople}
              onChange={handleChange}
              type="number"
              min={1}
              className="w-full border rounded p-2"
            />
          </div>
        </div>

        <div>
          <div className="font-semibold mb-2">Amenities</div>
          <div className="flex flex-wrap gap-2">
            {(AMENITIES || []).map((a) => {
              const selected = roomState.selectedAmenities.some(
                (s) => s.name === a.name
              );
              return (
                <button
                  key={a.name}
                  type="button"
                  onClick={() => toggleAmenity(a)}
                  className={`text-sm px-3 py-1 rounded-full border ${
                    selected
                      ? "bg-pink-600 text-white"
                      : "bg-white text-gray-700 border-gray-200"
                  }`}
                >
                  {a.name}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="mb-2 font-semibold">Room Numbers</div>
          <div className="flex gap-2 items-center mb-3">
            <input
              className="border rounded p-2"
              value={roomNumInput}
              onChange={(e) => setRoomNumInput(e.target.value)}
              placeholder="e.g. 101"
            />
            <Button
              type="button"
              text="Add"
              handleClick={addRoomNumber}
              styles={{ padding: "8px 10px" }}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {roomState.roomNumbers.map((rn) => (
              <div
                key={rn.number}
                className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded"
              >
                <div className="text-sm">{rn.number}</div>
                <button
                  type="button"
                  onClick={() => removeRoomNumber(rn.number)}
                  className="text-xs text-red-600"
                >
                  x
                </button>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="font-semibold mb-2">Images</div>
          {roomState.existingImages.length > 0 ? (
            <div className="flex gap-2 flex-wrap mb-3">
              {roomState.existingImages.map((img) => (
                <div
                  key={img.public_id}
                  className="relative w-28 h-20 border rounded overflow-hidden"
                >
                  <img
                    src={img.url}
                    alt="existing"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => markExistingImageForDelete(img.public_id)}
                    className="absolute top-1 right-1 bg-white/80 text-red-600 rounded-full p-1 shadow"
                    aria-label="Remove image"
                  >
                    <IoClose size={12} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-sm text-gray-500 mb-3">No existing images</div>
          )}

          <div className="mb-4">
            <RoundFileButton handleAddImagesFile={handleAddImagesFile} />
          </div>

          {roomState.newFiles.length > 0 && (
            <div className="flex gap-2 flex-wrap">
              {roomState.newFiles.map((f, i) => (
                <div
                  key={i}
                  className="relative w-28 h-20 border rounded overflow-hidden"
                >
                  <img
                    src={URL.createObjectURL(f)}
                    alt={f.name}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeNewFileAt(i)}
                    className="absolute top-1 right-1 bg-white/80 text-red-600 rounded-full p-1 shadow"
                    aria-label="Remove new file"
                  >
                    <IoClose size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {error && <div className="text-sm text-red-600">{error}</div>}

        <div className="flex justify-end gap-3">
          <Button
            type="button"
            text="Cancel"
            handleClick={() => handleToggle && handleToggle()}
            styles={{
              padding: "10px 14px",
              backgroundColor: "transparent",
              color: "#111",
            }}
          />
          <Button
            type="submit"
            text={saving ? "Saving..." : "Save changes"}
            styles={{
              padding: "10px 16px",
              backgroundColor: "#d81b60",
              color: "#fff",
            }}
            disabled={saving}
          />
        </div>
      </form>
    </Card>
  );
}