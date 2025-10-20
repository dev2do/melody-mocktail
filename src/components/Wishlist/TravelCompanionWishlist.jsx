"use client";
import React, { useState, useEffect } from "react";
import api from "@/lib/axios";
import Cookies from "js-cookie";
import ConfirmWishlistRemove from "./ConfirmWishlistRemove"; // Adjust the path
import TravelCompanionCard from "../TravelcompanionLand/TravelCompanionCard"; // Adjust path
import { Plane, Heart } from "lucide-react"; // Import icons

export default function TravelCompanionWishlist({ data }) {
  const [cards, setCards] = useState(data || []); // Initialize with passed data or empty array
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(false);  // <-- Add loading state

  const token = Cookies.get("userToken");

  useEffect(() => { setCards(data) }, [data]);
  const confirmRemove = async () => {
    if (!token || !selectedId) return;

    try {
      const res = await api.post(
        "/api/v1/wishlist",
        {
          travelCompanion_id: selectedId,
          type: "travelCompanion",
        },
        {
          headers: { Authorization: token ? "Bearer " + token : "", },
        }
      );

      if (res.status === 200) {
        setCards((prev) => prev.filter((item) => (item._id || item.id) !== selectedId));
      }
    } catch (error) {
      console.error("Error removing from wishlist:", error.response?.data || error.message);
    } finally {
      setShowConfirm(false);
      setSelectedId(null);
    }
  };

  const EmptyTravelWishlist = () => (
    <div className="text-center py-20">
      <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full mb-6">
        <Plane className="w-10 h-10 text-blue-500" />
      </div>
      
      <h3 className="text-lg font-medium text-gray-900 mb-2">
        Your Travel Companion Wishlist is Empty
      </h3>
      
      <p className="text-gray-500 text-sm max-w-md mx-auto">
        Start exploring travel companion profiles and save the ones you'd like to travel with
      </p>
      
      <div className="mt-6 flex items-center justify-center gap-2 text-sm text-gray-400">
        <Heart className="w-4 h-4" />
        <span>Save companions by clicking the heart icon</span>
      </div>
    </div>
  );

  if (loading) {
    return <p className="mt-5 text-center w-full">Loading...</p>;  // <-- Loading message
  }

  if (!cards || cards.length === 0) {
    return <EmptyTravelWishlist />; // Use the new empty state component
  }

  return (
    <div className="w-full px-3 xl:px-5 py-3 flex justify-center items-center xl:justify-start  bg-gray-100 ">
      <div className="flex xl:flex-wrap overflow-x-auto gap-6  xl:mt-5">
        {cards.map((item) => {
          const itemId = item._id || item.id;

          return (
            <TravelCompanionCard
              key={itemId}
              data={item}
              isWishlisted={true}
              onWishlistClick={() => {
                setSelectedId(itemId);
                setShowConfirm(true);
              }}
            />
          );
        })}
      </div>

      {/* Confirmation Modal */}
      <ConfirmWishlistRemove
        isOpen={showConfirm}
        onClose={() => {
          setShowConfirm(false);
          setSelectedId(null);
        }}
        onConfirm={confirmRemove}
      />
    </div>
  );
}
