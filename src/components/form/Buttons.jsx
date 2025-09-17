// src/components/form/Buttons.jsx
import React, { useRef } from "react";

/**
 * Button (named export)
 *
 * Props:
 *  - text (string or node)
 *  - type ('button'|'submit'|'reset')
 *  - handleClick (function) — click handler for 'button' type
 *  - styles (object) — inline style override (keeps Tailwind as primary)
 *  - className (string) — additional Tailwind classes
 *  - disabled (bool)
 *
 * Note: many pages in the project passed `styles` as an object (backgroundColor, padding),
 * so this component merges them into the element's style attribute while preserving Tailwind classes.
 */
export function Button({
  text,
  type = "button",
  handleClick,
  styles = {},
  className = "",
  disabled = false,
  ...rest
}) {
  const baseClasses =
    "inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-1";

  // sensible defaults that match previous designs (neutral button)
  const defaultBg = styles.backgroundColor ? {} : { backgroundColor: "#F3F4F6" }; // gray-100
  const defaultColor = styles.color ? {} : { color: "#111827" }; // gray-900

  const mergedStyle = { ...defaultBg, ...defaultColor, ...styles };

  return (
    <button
      type={type}
      onClick={handleClick}
      disabled={disabled}
      className={`${baseClasses} ${className}`}
      style={mergedStyle}
      {...rest}
    >
      {text}
    </button>
  );
}

/**
 * RoundFileButton
 *
 * A circular, visually-friendly file input trigger that keeps a hidden <input type="file" />
 * Props:
 *  - id, name, accept, multiple (bool), handleAddImagesFile (fn) - called with the native event
 *  - label (optional) - if present it renders text next to the round button
 */
export function RoundFileButton({
  id,
  name,
  accept = "image/*",
  multiple = true,
  handleAddImagesFile,
  label,
  className = "",
}) {
  const inputRef = useRef(null);

  const onTrigger = () => {
    if (inputRef.current) inputRef.current.click();
  };

  const onChange = (e) => {
    if (typeof handleAddImagesFile === "function") {
      handleAddImagesFile(e);
    }
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <button
        type="button"
        onClick={onTrigger}
        className="w-12 h-12 rounded-full flex items-center justify-center border border-dashed border-gray-300 hover:bg-gray-50 focus:outline-none"
        aria-label="Upload files"
      >
        {/* simple + icon */}
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-600" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
        </svg>
      </button>

      {label && <div className="text-sm text-gray-600">{label}</div>}

      <input
        ref={inputRef}
        id={id}
        name={name}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={onChange}
        className="hidden"
      />
    </div>
  );
}

/**
 * FileButton
 *
 * A rectangular file input button (useful when you want a labelled button)
 * Props:
 *  - text (string|node)
 *  - accept, multiple, handleFiles
 */
export function FileButton({ text = "Upload", accept = "*", multiple = false, handleFiles, className = "", ...rest }) {
  const inputRef = useRef(null);

  const onClick = () => inputRef.current && inputRef.current.click();

  const onChange = (e) => {
    if (typeof handleFiles === "function") handleFiles(e.target.files ? Array.from(e.target.files) : []);
  };

  return (
    <div className={`inline-block ${className}`}>
      <button type="button" onClick={onClick} className="px-3 py-2 border rounded text-sm">
        {text}
      </button>
      <input ref={inputRef} type="file" accept={accept} multiple={multiple} onChange={onChange} className="hidden" {...rest} />
    </div>
  );
}

export default Button; // default export for backward compatibility
