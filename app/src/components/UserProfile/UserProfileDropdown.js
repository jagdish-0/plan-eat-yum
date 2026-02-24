"use client";
import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../context/AuthContext";
import {
  IoPersonCircle,
  IoLogIn,
  IoLogOut,
  IoSettings,
  IoPersonAdd,
  IoChevronDown,
} from "react-icons/io5";
import LoginScreen from "../Login"; // Assuming this is correct path to your Login modal
import SignupScreen from "../Signup"; // Assuming this is correct path to your Signup modal
import Button from "../ui/button";

const UserProfileDropdown = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLoginSuccess = (userData) => {
    // This function will be called by Login/Signup screens on success
    // The AuthContext's login function is already handling setting the user.
    setShowLoginModal(false);
    setShowSignupModal(false);
    setIsOpen(false); // Close dropdown after successful login/signup
  };

  const handleLogout = () => {
    logout();
    setIsOpen(false); // Close dropdown after logout
  };

  const switchToSignup = () => {
    setShowLoginModal(false);
    setShowSignupModal(true);
  };

  const switchToLogin = () => {
    setShowSignupModal(false);
    setShowLoginModal(true);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        onClick={() => setIsOpen(!isOpen)}
        variant="primary"
        size="md"
        className="flex items-center gap-2"
      >
        <IoPersonCircle className="w-6 h-6" />
        <span className="hidden md:block font-medium">
          {isAuthenticated ? user.username || "Profile" : "Guest Account"}
        </span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <IoChevronDown className="w-4 h-4" />
        </motion.div>
      </Button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl py-2 z-50 ring-1 ring-black ring-opacity-5"
          >
            {isAuthenticated ? (
              <>
                <div className="px-4 py-2 text-sm text-gray-700 border-b border-gray-100">
                  <span className="block font-semibold">
                    {user.username || "User"}
                  </span>
                  <span className="block text-gray-500">{user.email}</span>
                </div>
                <button
                  onClick={() => {
                    /* Implement navigation to user profile */ setIsOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                >
                  <IoSettings className="w-5 h-5" /> Settings
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                >
                  <IoLogOut className="w-5 h-5" /> Logout
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => {
                    setShowLoginModal(true);
                    setIsOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                >
                  <IoLogIn className="w-5 h-5" /> Login
                </button>
                <button
                  onClick={() => {
                    setShowSignupModal(true);
                    setIsOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                >
                  <IoPersonAdd className="w-5 h-5" /> Sign Up
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showLoginModal && (
          <LoginScreen
            onClose={() => setShowLoginModal(false)}
            onSwitchToSignup={switchToSignup}
            onLoginSuccess={handleLoginSuccess}
          />
        )}
        {showSignupModal && (
          <SignupScreen
            onClose={() => setShowSignupModal(false)}
            onSwitchToLogin={switchToLogin}
            onLoginSuccess={handleLoginSuccess}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserProfileDropdown;
