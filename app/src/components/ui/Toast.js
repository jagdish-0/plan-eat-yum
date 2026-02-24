import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IoCheckmarkCircle,
  IoWarning,
  IoInformationCircle,
  IoCloseCircle,
} from "react-icons/io5";

const Toast = ({ message, type = "success", onClose, duration = 3000 }) => {
  const icons = {
    success: <IoCheckmarkCircle className="w-5 h-5" />,
    error: <IoCloseCircle className="w-5 h-5" />,
    warning: <IoWarning className="w-5 h-5" />,
    info: <IoInformationCircle className="w-5 h-5" />,
  };

  const colors = {
    success: "bg-green-50 text-green-800 border-green-200",
    error: "bg-red-50 text-red-800 border-red-200",
    warning: "bg-yellow-50 text-yellow-800 border-yellow-200",
    info: "bg-blue-50 text-blue-800 border-blue-200",
  };

  React.useEffect(() => {
    if (duration) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.3 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
        className={`fixed bottom-4 right-4 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg border ${colors[type]} z-50`}
      >
        <span className="flex-shrink-0">{icons[type]}</span>
        <p className="text-sm font-medium">{message}</p>
        <button
          onClick={onClose}
          className="ml-4 flex-shrink-0 hover:opacity-70 transition-opacity"
        >
          <IoCloseCircle className="w-5 h-5" />
        </button>
      </motion.div>
    </AnimatePresence>
  );
};

export default Toast;
