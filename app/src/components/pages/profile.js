"use client";
import React, { useEffect, useState } from "react";

const ProfilePage = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user"); // Read as string first
    console.log("Read from localStorage (raw):", storedUser); // <-- Add this line
    if (storedUser) {
      const userData = JSON.parse(storedUser); // Parse if it exists
      console.log("Parsed user from localStorage:", userData); // <-- Add this line
      setUser(userData);
    } else {
      console.log("No user found in localStorage."); // <-- Add this line
    }
  }, []); // Dependency array is empty, so runs once on mount

  if (!user) {
    return <div className="p-8">Please log in to view your profile.</div>;
  }

  return (
    <div className="max-w-xl mx-auto mt-10 bg-white rounded-2xl shadow-2xl p-8">
      <h2 className="text-2xl font-bold mb-4">Profile Page</h2>
      <div className="mb-2">
        <strong>Username:</strong> {user.username}
      </div>
      {user.email && (
        <div className="mb-2">
          <strong>Email:</strong> {user.email}
        </div>
      )}
      {/* Add more profile details here */}
    </div>
  );
};

export default ProfilePage;
