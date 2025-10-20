"use client";

import React, { useEffect, useRef, useState } from "react";
import api from "@/lib/axios";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa6";
import TravelCompanionCard from "./TravelCompanionCard";

export default function TravelCompanionRecommended() {
  const [recommendedPosts, setRecommendedPosts] = useState([]);
  const scrollContainerRef = useRef(null);

  const fetchRecommendedPosts = async () => {
    try {
      const response = await api.get("/api/v1/travel-companion/get");

      const data = response.data.data?.travelCompanions || [];

      setRecommendedPosts(data);
    } catch (error) {
      console.error("Error fetching recommended travel companions:", error);
    }
  };

  useEffect(() => {
    fetchRecommendedPosts();
  }, []);

  const scroll = (direction) => {
    const container = scrollContainerRef.current;
    const scrollAmount = 300; // Adjust this value based on card width

    if (container) {
      container.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="h-auto w-full bg-[#FEF2F2] py-8">
      <div className="w-[95%] mx-auto h-full relative">
        <h1 className="text-4xl pt-8 font-bold text-[#3C0508] italic">
          Recommended Posts
        </h1>

        {/* Arrow Buttons */}
        <div className="relative">
          <button
            onClick={() => scroll("left")}
            className="absolute left-0 top-1/2 transform w-[60px] h-[60px] items-center justify-center flex  -translate-y-1/2 z-10 bg-[#00000080] border border-gray-300 rounded-full p-2 shadow cursor-pointer"
          >
            <FaChevronLeft className="text-xl text-[#ffffff]" />
          </button>

          <button
            onClick={() => scroll("right")}
            className="absolute right-0 top-1/2 transform  w-[60px] h-[60px] items-center justify-center flex  -translate-y-1/2 z-10 bg-[#00000080] border border-gray-300 rounded-full p-2 shadow cursor-pointer"
          >
            <FaChevronRight className="text-xl text-[#ffffff]" />
          </button>

          {/* Scrollable Cards */}
          <div
            ref={scrollContainerRef}
            className="flex overflow-x-auto w-[90%] mx-auto gap-4 mt-8 pb-10 scroll-smooth no-scrollbar"
          >
            {recommendedPosts.length > 0 ? (
              recommendedPosts.map((item, index) => (
                <div key={index} className="min-w-[300px] mr-3 md:min-w-[320px]">
                  <TravelCompanionCard data={item} />
                </div>
              ))
            ) : (
              <div className="w-full flex flex-col items-center justify-center py-12 animate-fadeIn">
                <img
                  src="svg/noflight.png"
                  alt="No Recommendations"
                  className="w-32 h-32 mb-4 opacity-80"
                />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">
                  No recommended posts available
                </h3>
                <p className="text-sm text-gray-500 text-center max-w-[300px]">
                  We're sorry, but there are currently no recommended travel companions.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
