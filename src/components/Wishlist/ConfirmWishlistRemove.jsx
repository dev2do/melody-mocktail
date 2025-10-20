"use client";
import React from "react";
import { GoHeartFill } from "react-icons/go";
import { motion, AnimatePresence } from "framer-motion";

export default function ConfirmWishlistRemove({ isOpen, onClose, onConfirm }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white rounded-xl w-[90%] max-w-md p-6 shadow-2xl"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            <div className="flex items-center gap-3 mb-4">
              <GoHeartFill className="text-[#EE436B] w-6 h-6" />
              <h2 className="text-lg font-semibold text-[#1C252E]">
                Remove from Wishlist?
              </h2>
            </div>

            <p className="text-[#4B5563] text-sm mb-6">
              Are you sure you want to remove this property from your wishlist? 
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 bg-[#F4F6F8] text-[#1C252E] cursor-pointer rounded-md hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                className="px-4 py-2 bg-[#EE436B] text-white cursor-pointer rounded-md hover:bg-[#d63259] transition-colors"
              >
                Remove
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
