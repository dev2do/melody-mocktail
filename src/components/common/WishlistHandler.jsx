"use client";

import React, { useState } from "react";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import api from "@/lib/axios"; // Use your configured axios instance
import Cookies from "js-cookie";
import { useAuth2Store } from "@/store/useAuth2Store"; // Updated to your auth store
import ConfirmWishlistRemove from "../Wishlist/ConfirmWishlistRemove";

const WishlistHandler = ({ idKey, idValue, initialLiked = false, onToggle }) => {
  const [liked, setLiked] = useState(initialLiked);
  const [showConfirm, setShowConfirm] = useState(false);

  const token = Cookies.get("userToken");

  // Use Zustand auth store for login popup and user login state
  const { setLoginPopupState, setIsUserLoogedIn } = useAuth2Store();

  // Called on heart icon click
  const handleHeartClick = () => {
    if (!token) {
      setIsUserLoogedIn(false);
      setLoginPopupState(true);
      return;
    } 
    

    if (liked) {
      setShowConfirm(true); // Show confirm modal before removal
    } else {
      addToWishlist();
    }
  };

  // Add item to wishlist
  const addToWishlist = async () => {
    try {
      const payload = { [idKey]: idValue };

      const response = await api.post("/api/v1/wishlist", payload, {
        headers: { Authorization: token ? `Bearer ${token}` : "" },
        maxBodyLength: Infinity,
      });

      if (response.status === 201 || response.status === 200) {
        setLiked(response.status === 201);
        onToggle?.(); // ✅ force re-fetch if provided
      }
    } catch (error) {
      console.error("Wishlist add error:", error);
    }
  };

  // Confirm removal from wishlist
  const confirmRemove = async () => {
    try {
      const payload = { [idKey]: idValue };

      const response = await api.post("/api/v1/wishlist", payload, {
        headers: { Authorization: token ? `Bearer ${token}` : "" },
        maxBodyLength: Infinity,
      });

      if (response.status === 201 || response.status === 200) {
        setLiked(response.status === 201);
        onToggle?.(); // ✅ force re-fetch if provided
      }
    } catch (error) {
      console.error("Wishlist remove error:", error);
    } finally {
      setShowConfirm(false);
    }
  };

  return (
    <>
      <div onClick={handleHeartClick} className="cursor-pointer">
        {liked ? (
          <FaHeart color="#EE436B" size={18} />
        ) : (
          <FaRegHeart color="#EE436B" size={18} />
        )}
      </div>

      <ConfirmWishlistRemove
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={confirmRemove}
      />
    </>
  );
};

export default WishlistHandler;
