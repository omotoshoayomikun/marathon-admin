// src/components/form/Input.jsx
import React from "react";

/**
 * Input (named export)
 *
 * Props:
 *  - id, name, type, label, value, onChange, placeholder, className, required, min, max, step, disabled
 *  - labelHidden (boolean) — hides the label visually but keeps it for accessibility
 *
 * Usage:
 *  import { Input, TextArea } from "./components/form/Input"
 */

export function Input(props) {
  const {
    id,
    name,
    type = "text",
    label,
    value,
    onChange,
    placeholder,
    className = "",
    required = false,
    labelHidden = false,
    min,
    max,
    step,
    disabled = false,
    ...rest
  } = props;

  const inputId = id || name;

  return (
    <div className={`w-full ${className}`}>
      {label ? (
        <label
          htmlFor={inputId}
          className={`block text-sm font-medium text-gray-700 mb-1 ${labelHidden ? "sr-only" : ""}`}
        >
          {label}{required ? " *" : ""}
        </label>
      ) : null}

      <input
        id={inputId}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        className="w-full px-3 py-2 border rounded text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-300"
        {...rest}
      />
    </div>
  );
}

/**
 * TextArea (named export)
 *
 * Props:
 *  - id, name, value, onChange, placeholder, rows, className, label, required
 */
export function TextArea(props) {
  const {
    id,
    name,
    value,
    onChange,
    placeholder,
    rows = 4,
    className = "",
    label,
    required = false,
    labelHidden = false,
    disabled = false,
    ...rest
  } = props;

  const textId = id || name;

  return (
    <div className={`w-full ${className}`}>
      {label ? (
        <label
          htmlFor={textId}
          className={`block text-sm font-medium text-gray-700 mb-1 ${labelHidden ? "sr-only" : ""}`}
        >
          {label}{required ? " *" : ""}
        </label>
      ) : null}

      <textarea
        id={textId}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        disabled={disabled}
        className="w-full px-3 py-2 border rounded text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-300 resize-vertical"
        {...rest}
      />
    </div>
  );
}

export default Input; // default export for backward compatibility (some files import default)
