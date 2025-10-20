"use client";
import React, { useEffect, useState } from "react";
import api from "@/lib/axios";
import RentalSeekingCard from "./RentalSeekingCards";

const RentalRequirementsList = ({ allCardsData }) => {
  const [wishlistIds, setWishlistIds] = useState(new Set());

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const response = await api.get("/api/v1/wishlist/list");

        const wishlistedItems = response.data?.data || [];

        // 👇 Correct key used here:
        const ids = new Set(wishlistedItems.map(item => item.propertySeeking_id));
        setWishlistIds(ids);
      } catch (error) {
        console.error("Failed to fetch wishlist list:", error);
      }
    };

    fetchWishlist();
  }, []);

  return (
    <>
      {allCardsData.map((cardData) => (
        <RentalSeekingCard
          key={cardData.id}
          data={cardData}
          isWishlisted={wishlistIds.has(cardData.id)} // ✅ Must match the format
        />
      ))}
    </>
  );
};

export default RentalRequirementsList;
