"use client"
import React, { useEffect, useState } from "react";
import api from "@/lib/axios";
import { FaAngleDown } from "react-icons/fa6";
import TravelCompanionCard from "./TravelCompanionCard";
import { useTravelCompanionStore } from "@/store/useTravelCompanionStore";
import Cookies from "js-cookie";

const TravelCompanionLandingPageCards = () => {
  const { setPosts, getFilteredPosts } = useTravelCompanionStore();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const fetchTravelCompanions = async () => {
    try {
      const token = Cookies.get("userToken") || "";

      const response = await api.get(
        "/api/v1/travel-companion/get"
      );

      setPosts(response.data.data?.travelCompanions || []);
    } catch (error) {
      console.error("Error fetching travel companions:", error);
    }
  };

  useEffect(() => {
    fetchTravelCompanions();
  }, [setPosts]);

  const posts = getFilteredPosts();
  const totalPages = Math.ceil(posts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const visiblePosts = posts.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div className="bg-gradient-to-r from-[#FFE8AB33] to-[#ECC4C433] w-full py-6">
      <div className="travel-comp-gradient-bg flex flex-col lg:items-center">
        {/* Header */}
        <h2 className="text-xl lg:text-4xl font-bold text-[#000] px-4 text-center">
          Recently Uploaded Travel Companion Posts
        </h2>
        <p className="text-[15px] lg:text-lg text-[#000] mt-5 px-4 text-center">
          There are many variations of passages of Lorem Ipsum available
        </p>

        {/* Travel Companion Cards */}
        <div className="w-full overflow-x-scroll lg:overflow-hidden lg:w-[90%] max-w-[1400px] flex flex-row lg:flex-wrap gap-y-3 gap-x-3 lg:gap-x-[1%] py-6 px-5 lg:px-0">
          {visiblePosts.length > 0 ? (
            visiblePosts.map((item, index) => (
              <div key={index} className="lg:w-[32%]">
                <TravelCompanionCard data={item} />
              </div>
            ))
          ) : (
            <div className="w-full flex flex-col items-center justify-center py-20 animate-fadeIn">
              <img
                src="svg/noflight.png"
                alt="No Airports Available"
                className="w-48 h-48 mb-6 opacity-80"
              />
              <h3 className="text-xl lg:text-2xl font-semibold text-gray-700 mb-2">
                No airports available at this time
              </h3>
              <p className="text-sm lg:text-base text-gray-500 text-center max-w-[300px]">
                We're sorry, but there are currently no travel companions matching your criteria.
              </p>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center space-x-2 mt-6">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-1 border bg-[#ffffff] cursor-pointer rounded "
            >
              Prev
            </button>

            {Array.from({ length: totalPages }, (_, index) => (
              <button
                key={index + 1}
                onClick={() => handlePageChange(index + 1)}
                className={`px-3 py-1 border rounded ${currentPage === index + 1
                    ? "bg-[#EE436B] cursor-pointer text-white"
                    : "bg-white cursor-pointer text-black"
                  }`}
              >
                {index + 1}
              </button>

            ))}

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-1 border rounded cursor-pointer bg-[#ffffff]"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TravelCompanionLandingPageCards;
