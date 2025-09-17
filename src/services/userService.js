// src/services/userService.js
import api from "../utils/api";

/**
 * userService
 * - getAllUsers -> GET /api/user
 * - updateUser  -> PUT /api/user/:id
 * - deleteUser  -> DELETE /api/user/:id
 *
 * Note: backend response shapes vary; these functions return res.data
 */

export async function getAllUsers() {
  const res = await api.get("/api/user");
  return res.data;
}

export async function createUser(payload) {
  // payload: { firstName, lastName, email, phone, password, isAdmin }
  // We call the auth register endpoint (that's what your backend exposes).
  const res = await api.post("/api/auth/register", payload);
  return res.data;
}

export async function updateUser(id, payload) {
  // payload is plain object with fields to update (e.g., { firstName, lastName, email, phone, isAdmin })
  const res = await api.put(`/api/user/${id}`, payload);
  return res.data;
}

export async function deleteUser(id) {
  const res = await api.delete(`/api/user/${id}`);
  return res.data;
}
