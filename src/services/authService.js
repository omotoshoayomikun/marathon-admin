// src/services/authService.js
import api from "../utils/api";

/**
 * login({ email, password })
 * Note: backend expects { username, password } where username is email.
 * Server will set an httpOnly cookie (token). Response contains user details.
 */
/**
 * Handles user login. Sends 'email' as 'username' to match backend schema.
 * @param {object} credentials - User credentials.
 * @param {string} credentials.email - The user's email.
 * @param {string} credentials.password - The user's password.
 * @returns {Promise<object>} The user details from the server response.
 */

export async function login({ email, password }) {
  const payload = { username: email, password };
  try {
    const res = await api.post("/api/auth/login", payload);
    // The backend sets the httpOnly cookie on a successful login
    return res.data;
  } catch (error) {
    throw error.response?.data || new Error('Login failed');
  }
}

/**
 * register(userData)
 * userData should match backend user model: { email, firstName, lastName, phone, password, ... }
 * Backend user model does not accept avatar/bio by default.
 */
export async function register(userData) {
  const res = await api.post("/api/auth/register", userData);
  return res.data;
}
