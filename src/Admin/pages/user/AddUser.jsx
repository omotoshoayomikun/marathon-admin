// src/Admin/pages/user/AddUser.jsx
import React, { useState } from "react";
import Card from "../../../components/form/Card";
import { Button } from "../../../components/form/Buttons";
import { Input } from "../../../components/form/Input";
import { createUser as createUserService } from "../../../services/userService";

/**
 * AddUser (connected)
 * - Only uses fields present in backend User model:
 *    firstName, lastName, email, phone, password, isAdmin
 * - Avatar, bio and other non-backed fields are removed/commented out.
 */

export default function AddUser() {
  const [values, setValues] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    role: "staff", // UI friendly role; we convert to isAdmin boolean when submitting
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const errs = {};
    if (!values.firstName.trim()) errs.firstName = "First name is required";
    if (!values.lastName.trim()) errs.lastName = "Last name is required";
    if (!values.email.trim()) errs.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(values.email)) errs.email = "Enter a valid email";
    if (!values.phone.trim()) errs.phone = "Phone is required";
    if (!values.password) errs.password = "Password is required";
    else if (values.password.length < 6) errs.password = "Password must be at least 6 characters";
    if (values.password !== values.confirmPassword) errs.confirmPassword = "Passwords do not match";
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      // Backend expects: password and otherDetails (including email, firstName, lastName, phone, isAdmin)
      const payload = {
        email: values.email,
        password: values.password,
        firstName: values.firstName,
        lastName: values.lastName,
        phone: values.phone,
        isAdmin: values.role === "admin",
      };

      await createUserService(payload);

      // Reset form on success
      setValues({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        role: "staff",
        password: "",
        confirmPassword: "",
      });
      setErrors({});
      alert("User added successfully.");
    } catch (err) {
      console.error("Failed to create user:", err);
      const msg = err?.response?.data?.message || err?.message || "Failed to add user.";
      alert(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full px-4 py-8">
      <Card headTitle="Add User">
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">First name</label>
              <Input id="firstName" name="firstName" type="text" value={values.firstName} onChange={handleChange} placeholder="First name" />
              {errors.firstName && <p className="mt-1 text-xs text-red-600">{errors.firstName}</p>}
            </div>

            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">Last name</label>
              <Input id="lastName" name="lastName" type="text" value={values.lastName} onChange={handleChange} placeholder="Last name" />
              {errors.lastName && <p className="mt-1 text-xs text-red-600">{errors.lastName}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <Input id="email" name="email" type="email" value={values.email} onChange={handleChange} placeholder="admin@example.com" />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <Input id="phone" name="phone" type="tel" value={values.phone} onChange={handleChange} placeholder="+234 801 234 5678" />
              {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <select id="role" name="role" value={values.role} onChange={handleChange} className="w-full px-3 py-2 border rounded text-sm">
                <option value="staff">Staff</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div />
          </div>

          {/* Passwords */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <Input id="password" name="password" type="password" value={values.password} onChange={handleChange} placeholder="Create password" />
              {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">Confirm password</label>
              <Input id="confirmPassword" name="confirmPassword" type="password" value={values.confirmPassword} onChange={handleChange} placeholder="Confirm password" />
              {errors.confirmPassword && <p className="mt-1 text-xs text-red-600">{errors.confirmPassword}</p>}
            </div>
          </div>

          {/* NOTE: Avatar / Bio removed - backend doesn't accept these fields. */}

          {/* Actions */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <button
                type="button"
                onClick={() =>
                  setValues({
                    firstName: "",
                    lastName: "",
                    email: "",
                    phone: "",
                    role: "staff",
                    password: "",
                    confirmPassword: "",
                  })
                }
                className="px-4 py-2 rounded border text-sm"
                disabled={submitting}
              >
                Reset
              </button>
            </div>

            <div>
              <Button text={submitting ? "Saving..." : "Create User"} type="submit" styles={{ padding: "10px 16px" }} />
            </div>
          </div>
        </form>
      </Card>
    </div>
  );
}
