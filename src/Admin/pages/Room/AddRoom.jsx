// src/Admin/pages/Room/AddRoom.jsx
import React, { useState } from "react";
import { Input, TextArea } from "../../../components/form/Input";
import { RoundFileButton, Button } from "../../../components/form/Buttons";
import { Badges } from "../../../components/form/Badges";
import ImageComponent from "../../components/ImageComponent";
import Card from "../../../components/form/Card";
import { amenities as AMENITIES } from "../../../utils/data";
import { ROOM_TYPES as ROOM_TYPES } from "../../../utils/data";
import { createRoom as createRoomService } from "../../../services/roomService";

/**
 * AddRoom (connected)
 *
 * - room_type is a dropdown sourced from backend enum (keeps exact values)
 * - price input accepts comma separated values (service will turn into array)
 * - images appended as `images` files in FormData
 * - room_numbers stored as { number, unavailableDates: [] }
 */

function AddRoom() {
  const [roomState, setRoomState] = useState({
    title: "",
    desc: "",
    roomType: "room",
    price: "", // comma-separated string or single number
    maxPeople: 1,
    selectedAmenities: [],
    newFiles: [], // File[]
    roomNumbers: [], // [{ number: "101", unavailableDates: [] }]
  });

  const [roomNumValue, setRoomNumValue] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleInput = (e) => {
    const { name, value } = e.target;
    setRoomState((p) => ({ ...p, [name]: value }));
  };

  // toggle amenity selection (store full object: { id, name, icon })
  const toggleAmenity = (data) => {
    setRoomState((prev) => {
      const exists = prev.selectedAmenities.some(
        (a) => a.id === data.id || a.name === data.name
      );
      return {
        ...prev,
        selectedAmenities: exists
          ? prev.selectedAmenities.filter(
              (a) => !(a.id === data.id || a.name === data.name)
            )
          : [
              ...prev.selectedAmenities,
              { id: data.id, name: data.name, icon: data.icon ?? "" },
            ],
      };
    });
  };

  const handleAddImagesFile = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;
    setRoomState((prev) => ({
      ...prev,
      newFiles: [...prev.newFiles, ...selectedFiles],
    }));
  };

  const handleAddRoomNum = () => {
    const trimmed = String(roomNumValue).trim();
    if (!trimmed) return;
    setRoomState((prev) => ({
      ...prev,
      roomNumbers: [
        ...prev.roomNumbers,
        { number: trimmed, unavailableDates: [] },
      ],
    }));
    setRoomNumValue("");
  };

  const removeRoomNum = (number) => {
    setRoomState((prev) => ({
      ...prev,
      roomNumbers: prev.roomNumbers.filter((r) => r.number !== number),
    }));
  };

  const validate = () => {
    if (!roomState.title.trim()) return "Title is required.";
    if (!roomState.desc.trim()) return "Description is required.";
    if (!roomState.price || !String(roomState.price).trim())
      return "At least one price is required.";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    const v = validate();
    if (v) {
      setError(v);
      return;
    }

    setSaving(true);
    try {
      // createRoomService expects keys matching buildRoomFormData:
      // - title, desc, roomType, price (string or array), maxPeople, selectedAmenities, roomNumbers, newFiles
      const payload = {
        title: roomState.title,
        desc: roomState.desc,
        roomType: roomState.roomType || "room",
        price: roomState.price, // e.g., "70000" or "70000, 65000"
        maxPeople: Number(roomState.maxPeople) || 1,
        selectedAmenities: roomState.selectedAmenities,
        roomNumbers: roomState.roomNumbers,
        newFiles: roomState.newFiles,
      };

      const res = await createRoomService(payload);
      if (res && res.success) {
        setSuccess(res.message || "Room created successfully.");
        // reset
        setRoomState({
          title: "",
          desc: "",
          roomType: "room",
          price: "",
          maxPeople: 1,
          selectedAmenities: [],
          newFiles: [],
          roomNumbers: [],
        });
      } else {
        setError(res?.message || "Failed to create room.");
      }
    } catch (err) {
      console.error("Failed to create room:", err);
      setError(
        err?.response?.data?.message || err?.message || "Failed to create room."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="px-4 py-8 w-full">
      <Card headTitle="Add Room Form">
        <form onSubmit={handleSubmit} className="w-full max-w-3xl mx-auto">
          {success && (
            <div className="mb-4 p-3 rounded bg-green-50 text-green-800">
              {success}
            </div>
          )}
          {error && (
            <div className="mb-4 p-3 rounded bg-red-50 text-red-800">
              {error}
            </div>
          )}

          {/* Title */}
          <div className="mb-6">
            <label
              htmlFor="title"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Title
            </label>
            <Input
              id="title"
              name="title"
              type="text"
              placeholder="e.g. King Size Suite"
              value={roomState.title}
              onChange={handleInput}
            />
          </div>

          {/* Description */}
          <div className="mb-6">
            <label
              htmlFor="desc"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Description
            </label>
            <TextArea
              id="desc"
              name="desc"
              value={roomState.desc}
              onChange={handleInput}
              placeholder="Describe the room, facilities..."
            />
          </div>

          {/* Category & Price */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div>
              <label htmlFor="roomType" className="block text-sm font-semibold text-gray-700 mb-2">
                Category
              </label>
              <select
                id="roomType"
                name="roomType"
                value={roomState.roomType}
                onChange={(e) => setRoomState((p) => ({ ...p, roomType: e.target.value }))}
                className="w-full border rounded px-3 py-2 text-sm"
              >
                {ROOM_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-1">
              <label
                htmlFor="price"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Price(s)
              </label>
              <Input
                id="price"
                name="price"
                type="text"
                placeholder="e.g. 50000 or 70000, 60000"
                value={roomState.price}
                onChange={handleInput}
              />
              <p className="text-xs text-gray-500 mt-1">
                Comma-separated for multiple price tiers; first value is main
                price.
              </p>
            </div>

            <div>
              <label
                htmlFor="maxPeople"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Max People
              </label>
              <Input
                id="maxPeople"
                name="maxPeople"
                type="number"
                placeholder="e.g. 2"
                value={roomState.maxPeople}
                onChange={handleInput}
                min={1}
              />
            </div>
          </div>

          {/* Amenities */}
          <div className="mb-6">
            <div className="font-semibold text-gray-800 mb-3">
              Select Room Amenities
            </div>
            <div className="flex flex-wrap gap-2">
              {AMENITIES.map((amenity) => {
                const selected = roomState.selectedAmenities.some(
                  (a) => a.id === amenity.id || a.name === amenity.name
                );
                return (
                  <Badges
                    key={amenity.id}
                    data={amenity}
                    select={selected}
                    addAmenities={() => toggleAmenity(amenity)}
                    removeAmenities={() => toggleAmenity(amenity)}
                  />
                );
              })}
            </div>

            {roomState.selectedAmenities.length > 0 && (
              <div className="mt-4 text-sm text-gray-700">
                <span className="font-semibold mr-2">Amenities selected:</span>
                <span>
                  {roomState.selectedAmenities.map((a) => a.name).join(", ")}
                </span>
              </div>
            )}
          </div>

          {/* Room numbers */}
          <div className="mb-6">
            <div className="font-semibold text-gray-800 mb-3">
              Add Room Number
            </div>
            <div className="flex gap-2 items-center">
              <input
                type="text"
                className="border rounded px-3 py-2 w-28 text-sm"
                value={roomNumValue}
                onChange={(e) => setRoomNumValue(e.target.value)}
                placeholder="e.g. 101"
              />
              <Button
                text="Add"
                handleClick={handleAddRoomNum}
                styles={{ padding: "8px" }}
              />
            </div>

            {roomState.roomNumbers.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2 items-center">
                <div className="font-semibold mr-2">Room Numbers Added:</div>
                <div className="flex flex-wrap gap-2">
                  {roomState.roomNumbers.map((r, index) => (
                    <div
                      key={index}
                      className="relative inline-flex items-center bg-gray-100 px-3 py-1 rounded"
                    >
                      <span className="text-sm">{r.number}</span>
                      <button
                        type="button"
                        onClick={() => removeRoomNum(r.number)}
                        className="ml-2 -mr-2 w-6 h-6 flex items-center justify-center rounded-full bg-red-600 text-white text-xs"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* File upload (images) */}
          <div className="mb-6">
            <div className="font-semibold text-gray-800 mb-3">Room Images</div>
            <div className="mb-4">
              <RoundFileButton handleAddImagesFile={handleAddImagesFile} />
            </div>

            {roomState.newFiles.length > 0 && (
              <div className="mt-2 overflow-x-auto">
                <div className="flex gap-3">
                  <ImageComponent data={{ images: roomState.newFiles }} />
                </div>
              </div>
            )}
          </div>

          {/* submit */}
          <div className="mt-8 flex justify-center">
            <Button
              text={saving ? "Submitting..." : "Submit Room"}
              type="submit"
              disabled={saving}
            />
          </div>
        </form>
      </Card>
    </div>
  );
}

export default AddRoom;
