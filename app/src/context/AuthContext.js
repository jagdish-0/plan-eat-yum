"use client";
import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import axios from "axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // To check if user is already logged in

  useEffect(() => {
    const checkAuthStatus = async () => {
      // Check for user data in localStorage on initial load
      const storedUserData = localStorage.getItem("user");
      if (storedUserData) {
        try {
          const parsedUser = JSON.parse(storedUserData);
          // In a real application, you would also send this token/user data
          // to your backend for validation to ensure the session is still active.
          // For now, we'll assume if it's in localStorage, it's valid.
          setUser(parsedUser);
        } catch (e) {
          console.error("Failed to parse user data from localStorage", e);
          localStorage.removeItem("user"); // Clear corrupted data
        }
      }
      setLoading(false);
    };
    checkAuthStatus();
  }, []);

  const login = useCallback(async (userData) => {
    // Store user data in localStorage on successful login
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    // Remove user data from localStorage on logout
    localStorage.removeItem("user");
    setUser(null);
    // Optionally, redirect to login page or home page
  }, []);

  const value = {
    user,
    isAuthenticated: !!user,
    loading,
    login,
    logout,
    setUser, // Allows updating user data if needed later
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
