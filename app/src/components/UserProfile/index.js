import React from "react";

const UserProfile = ({ user, onLogout, onClose }) => (
  <div className="fixed top-0 right-0 h-full w-80 bg-white shadow-2xl z-50 transition-transform duration-300">
    <div className="flex justify-between items-center p-4 border-b">
      <h2 className="text-xl font-bold">User Profile</h2>
      <button
        onClick={onClose}
        className="text-gray-500 hover:text-gray-800 text-2xl"
      >
        &times;
      </button>
    </div>
    <div className="p-6">
      <div className="mb-4">
        <strong>Username:</strong> {user.username}
      </div>
      {user.email && (
        <div className="mb-4">
          <strong>Email:</strong> {user.email}
        </div>
      )}
      <button
        onClick={onLogout}
        className="mt-8 w-full px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-medium"
      >
        Logout
      </button>
      <button
        onClick={() => {
          onClose();
          // Assuming Next.js routing
          window.location.href = "/profile";
        }}
        className="mt-4 w-full px-4 py-2 border border-purple-500 text-purple-600 rounded-lg font-medium"
      >
        Go to Profile Page
      </button>
    </div>
  </div>
);

export default UserProfile;
