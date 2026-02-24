"use client";

import React, { useEffect, useRef, useState } from "react";

export default function FancySelect({
  label,
  options,
  value,
  onChange,
  className = "",
  placeholder = "Select",
}) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (!menuRef.current || !buttonRef.current) return;
      if (
        !menuRef.current.contains(e.target) &&
        !buttonRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const selected = options.find((o) => o.value === value);

  return (
    <div className={`inline-block ${className}`}>
      {label && (
        <div className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">
          {label}
        </div>
      )}
      <div className="relative">
        <button
          type="button"
          ref={buttonRef}
          onClick={() => setOpen((v) => !v)}
          className="w-56 md:w-64 bg-white border border-gray-200 rounded-xl py-2.5 pl-3 pr-10 text-left text-gray-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition flex items-center justify-between"
        >
          <span className="truncate">
            {selected ? selected.label : placeholder}
          </span>
          <span className="ml-3 text-gray-500">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M6 9l6 6 6-6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </button>

        {open && (
          <div
            ref={menuRef}
            className="absolute z-20 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden"
          >
            <ul className="max-h-64 overflow-auto py-1">
              {options.map((opt) => (
                <li key={opt.value}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 hover:bg-purple-50 ${
                      value === opt.value
                        ? "bg-purple-100 text-purple-800"
                        : "text-gray-800"
                    }`}
                  >
                    {opt.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
