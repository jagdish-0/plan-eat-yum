"use client";
import React from "react";
import { motion, AnimatePresence } from "framer-motion";

const FormInput = ({
  label,
  id,
  type = "text",
  name,
  value,
  onChange,
  onBlur,
  error,
  touched,
  placeholder,
  icon: Icon,
  className = "",
  ...props
}) => {
  return (
    <div className="space-y-1">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2"
      >
        {Icon && <Icon className="w-5 h-5 text-purple-600" />}
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          className={`
            w-full px-4 py-3 rounded-lg border transition-all
            ${
              error && touched
                ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                : "border-gray-200 focus:border-purple-500 focus:ring-purple-500"
            }
            focus:outline-none focus:ring-2 focus:ring-offset-2
            ${className}
          `}
          {...props}
        />
        <AnimatePresence>
          {error && touched && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute -bottom-6 left-0 text-sm text-red-500 flex items-center gap-1"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              {error}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default FormInput;
