"use client";
import React, { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import Button from "../ui/button";
import FormInput from "../ui/FormInput";
import { useToast } from "../../context/ToastContext";
import { useFormValidation } from "../../hooks/useFormValidation";
import { useAuth } from "../../context/AuthContext";
import { IoPerson, IoLockClosed, IoMail } from "react-icons/io5";
import { createPortal } from "react-dom";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000";

const SignupScreen = ({ onClose, onSwitchToLogin, onLoginSuccess }) => {
  const { addToast } = useToast();
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  React.useEffect(() => {
    setIsMounted(true);
    return () => setIsMounted(false);
  }, []);

  React.useEffect(() => {
    if (typeof document === "undefined") return;

    const onEscape = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onEscape);

    return () => {
      document.body.style.overflow = "unset";
      document.removeEventListener("keydown", onEscape);
    };
  }, [onClose]);

  const validationSchema = {
    username: [
      { name: "required" },
      { name: "username" },
      { name: "minLength", value: 3 },
      { name: "maxLength", value: 20 },
    ],
    email: [{ name: "required" }, { name: "email" }, { name: "maxLength", value: 254 }],
    password: [{ name: "required" }, { name: "password" }],
    confirmPassword: [
      { name: "required" },
      (value) => ({
        isValid: value === values.password,
        message: "Passwords do not match",
      }),
    ],
  };

  const {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    validateForm,
    resetForm,
  } = useFormValidation(
    {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    validationSchema,
  );

  const handleSignup = async () => {
    if (!validateForm()) {
      addToast("Please fix the form errors", "warning");
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post("/api/account/signup", {
        username: values.username,
        email: values.email,
        password: values.password,
      });

      if (response && response.data) {
        addToast("Registration successful! You are now logged in.", "success");
        login(response.data.user || response.data);
        if (onLoginSuccess) onLoginSuccess(response.data.user || response.data);
        if (onClose) onClose();
        resetForm();
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || error.response?.data?.error || "Failed to register. Please try again.";
      addToast(errorMessage, "error");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isMounted || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-[11000]"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ type: "spring", duration: 0.5 }}
        className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-sm md:max-w-md lg:max-w-lg"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <motion.h2
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent flex items-center gap-2"
          >
            <IoPerson className="w-8 h-8 text-purple-600" />
            Join Us!
          </motion.h2>
          <motion.button
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </motion.button>
        </div>

        <div className="space-y-6">
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <FormInput
              label="Username"
              id="username"
              name="username"
              type="text"
              value={values.username}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.username}
              touched={touched.username}
              placeholder="Choose a username"
              icon={IoPerson}
            />
          </motion.div>

          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <FormInput
              label="Email"
              id="email"
              name="email"
              type="email"
              value={values.email}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.email}
              touched={touched.email}
              placeholder="Enter your email"
              icon={IoMail}
            />
          </motion.div>

          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <FormInput
              label="Password"
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={values.password}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.password}
              touched={touched.password}
              placeholder="Create a password"
              icon={IoLockClosed}
            />
            <div className="mt-1 flex justify-end">
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-sm text-gray-600 hover:text-gray-800 transition-colors"
              >
                {showPassword ? "Hide password" : "Show password"}
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            <FormInput
              label="Confirm Password"
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              value={values.confirmPassword}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.confirmPassword}
              touched={touched.confirmPassword}
              placeholder="Confirm your password"
              icon={IoLockClosed}
            />
            <div className="mt-1 flex justify-end">
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="text-sm text-gray-600 hover:text-gray-800 transition-colors"
              >
                {showConfirmPassword ? "Hide password" : "Show password"}
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="flex flex-col gap-4"
          >
            <Button
              onClick={handleSignup}
              isLoading={isLoading}
              fullWidth
              variant="primary"
            >
              Sign Up
            </Button>

            <div className="text-center text-sm text-gray-600">
              Already have an account?{" "}
              <button
                onClick={onSwitchToLogin}
                className="text-purple-600 hover:text-purple-700 font-medium"
              >
                Log In
              </button>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
};

export default SignupScreen;
