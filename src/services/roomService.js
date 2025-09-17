// src/services/roomService.js
import api from "../utils/api";

/**
 * buildRoomFormData
 * - Builds a multipart/form-data payload that aligns with the backend Mongoose schema.
 * - Use bracket notation for complex nested objects so the server can interpret them as embedded documents.
 */
function buildRoomFormData(roomState, imagesToDelete = []) {
  const form = new FormData();

  // Basic fields
  form.append("title", roomState.title ?? "");
  form.append("desc", roomState.desc ?? "");
  form.append("room_type", roomState.roomType ?? "room");

  // Price: append each price value separately so backend receives array
  // Accept either a comma-separated string ("700,600") or an array [700,600]
  let prices = [];
  if (Array.isArray(roomState.price)) {
    prices = roomState.price.map((p) => Number(p)).filter((n) => !Number.isNaN(n));
  } else if (typeof roomState.price === "string") {
    prices = roomState.price
      .split(",")
      .map((p) => Number(String(p).trim()))
      .filter((n) => !Number.isNaN(n));
  } else if (typeof roomState.price === "number") {
    prices = [roomState.price];
  }

  // If no price provided, send a single zero to avoid Mongoose "required" error
  if (prices.length === 0) {
    form.append("price", String(0));
  } else {
    prices.forEach((p) => form.append("price", String(p)));
  }

  form.append("max_people", String(roomState.maxPeople ?? 1));

  // Amenities: append as amenities[i][name], amenities[i][icon]
  const amenities = roomState.selectedAmenities ?? roomState.amenities ?? [];
  if (Array.isArray(amenities)) {
    amenities.forEach((a, idx) => {
      const name = a.name ?? a.label ?? a.title ?? "";
      const icon = a.icon ?? "";
      form.append(`amenities[${idx}][name]`, String(name));
      form.append(`amenities[${idx}][icon]`, String(icon));
    });
  }

  // Room numbers: append as room_numbers[i][number] (skip unavailableDates unless present as array)
  const roomNumbers = roomState.roomNumbers ?? roomState.roomNum ?? [];
  if (Array.isArray(roomNumbers)) {
    roomNumbers.forEach((r, idx) => {
      // r could be { number: "101", unavailableDates: [] } or just a string/number
      const num = typeof r === "string" || typeof r === "number" ? String(r) : String(r.number ?? "");
      form.append(`room_numbers[${idx}][number]`, num);
      // If there are unavailableDates and they are an array of ISO strings or dates, append them as repeated fields:
      if (Array.isArray(r.unavailableDates) && r.unavailableDates.length > 0) {
        r.unavailableDates.forEach((d) => {
          // append each date to this room's unavailableDates array
          form.append(`room_numbers[${idx}][unavailableDates][]`, String(d));
        });
      }
    });
  }

  // Images (File objects)
  const files = roomState.newFiles ?? roomState.images ?? roomState.newImages ?? [];
  if (Array.isArray(files) && files.length > 0) {
    files.forEach((file) => {
      if (file instanceof File) {
        form.append("images", file);
      }
    });
  }

  // imagesToDelete (send as JSON string; backend explicitly expects JSON for deletions)
  if (Array.isArray(imagesToDelete) && imagesToDelete.length > 0) {
    form.append("imagesToDelete", JSON.stringify(imagesToDelete));
  }

  return form;
}

export async function getAllRooms() {
  const res = await api.get("/api/room/");
  return res.data;
}

export async function getRoom(id) {
  const res = await api.get(`/api/room/${id}`);
  return res.data;
}

export async function createRoom(roomState) {
  const form = buildRoomFormData(roomState);
  const res = await api.post("/api/room/", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

export async function updateRoom(id, roomState, imagesToDelete = []) {
  const form = buildRoomFormData(roomState, imagesToDelete);
  const res = await api.put(`/api/room/${id}`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

export async function deleteRoom(id) {
  const res = await api.delete(`/api/room/${id}`);
  return res.data;
}
