// src/Admin/pages/Auth/SignIn.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Card from "../../../components/form/Card";
import { Input } from "../../../components/form/Input";
import { Button } from "../../../components/form/Buttons";
import { IoEye, IoEyeOff } from "react-icons/io5";
import { useAuth } from "../../../contexts/AuthContext";

/**
 * Admin Sign-in page
 *
 * - Uses Tailwind CSS (mobile-first)
 * - Uses Card, Input and Button components for consistency
 * - Simulates an API call on submit; replace with your real auth endpoint
 */

export default function SignIn() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [values, setValues] = useState({
    email: "",
    password: "",
    remember: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const e = {};
    if (!values.email.trim()) e.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(values.email)) e.email = "Enter a valid email";
    if (!values.password) e.password = "Password is required";
    return e;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setValues((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      // use AuthContext login - which calls backend
      await login({ email: values.email, password: values.password, remember: values.remember });
      // on success, navigate to admin dashboard
      navigate("/admin/");
    } catch (err) {
      console.error("Login error:", err);
      // axios error shape -> err.response?.data?.message or err.message
      const msg = err?.response?.data?.message || err?.message || "Login failed";
      setServerError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-10 px-4">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        {/* Left: Branding / Illustration (visible on lg+) */}
        <div className="hidden lg:flex items-center justify-center bg-white rounded-lg shadow p-8">
          <div className="max-w-sm text-center">
            <img src="/images/M_LOGO_1.fw.png" alt="Logo" className="w-20 h-20 mx-auto mb-6 object-contain" />
            <h2 className="text-2xl font-bold text-gray-800 mb-3">Welcome to Marathon</h2>
            <p className="text-sm text-gray-600">
              Manage rooms, bookings and users from the admin dashboard. Sign in with your administrator account to continue.
            </p>
            <div className="mt-6">
              {/* <img src="/images/fingerprint.svg" alt="illustration" className="mx-auto w-full max-w-[260px]" /> */}
              {/* If you don't have the illustration file, remove the above img or replace with a suitable asset */}
            </div>
          </div>
        </div>

        {/* Right: Sign-in form */}
        <div className="flex items-center justify-center">
          <Card>
            <div className="w-full max-w-md mx-auto">
              <h1 className="text-2xl font-semibold mb-1 text-gray-800">Admin Sign in</h1>
              <p className="text-sm text-gray-500 mb-6">Enter your credentials to access the admin dashboard.</p>

              {serverError && (
                <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-100 p-3 rounded">
                  {serverError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={values.email}
                    onChange={handleChange}
                    placeholder="you@company.com"
                    aria-invalid={errors.email ? "true" : "false"}
                  />
                  {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                  <div className="relative">
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={values.password}
                      onChange={handleChange}
                      placeholder="Enter your password"
                      aria-invalid={errors.password ? "true" : "false"}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <IoEyeOff size={20} /> : <IoEye size={20} />}
                    </button>
                  </div>
                  {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
                </div>

                <div className="flex items-center justify-between">
                  <label className="inline-flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      name="remember"
                      checked={values.remember}
                      onChange={handleChange}
                      className="h-4 w-4 border-gray-300 rounded text-pink-600 focus:ring-pink-500"
                    />
                    <span className="text-gray-600">Remember me</span>
                  </label>

                  <div>
                    <a href="/admin/forgot-password" className="text-sm text-pink-600 hover:underline">Forgot password?</a>
                  </div>
                </div>

                <div>
                  <Button
                    type="submit"
                    text={submitting ? "Signing in..." : "Sign in"}
                    styles={{
                      backgroundColor: "#d81b60",
                      color: "#fff",
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: 6,
                    }}
                    disabled={loading}
                  />
                </div>
              </form>

              <div className="mt-6 text-center text-sm text-gray-500">
                <span>Don't have an account? </span>
                <a href="/admin/add-user" className="text-pink-600 hover:underline">Create one</a>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
