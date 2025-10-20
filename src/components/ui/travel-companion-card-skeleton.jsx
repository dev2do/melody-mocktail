"use client";

import React from "react";
import { MdFlight } from "react-icons/md";

// Specialized skeleton for travel companion cards
export const TravelCompanionCardSkeleton = ({ count = 6 }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="border-0 h-[280px] flex flex-col justify-between">
          {/* Top Section - Main Card */}
          <div className="relative w-[90%] min-w-[200px] h-[270px] lg:max-w-[440px] mt-2 bg-white mx-auto rounded-t-[15px] overflow-hidden font-sans text-black">
            {/* Wishlist placeholder - absolute top-left */}

              {/* Top Section - Traveler Info */}
            <div className="flex justify-between items-start mt-6 pb-3 bg-white">
              <div className="ml-4 pt-4">
                <div className="w-32 h-4 bg-gray-200 rounded mb-2"></div>
                <div className="w-40 h-5 bg-gray-200 rounded"></div>
              </div>

              {/* Promoted badge placeholder - absolute top-right */}
              <div className="bg-gradient-to-l absolute top-0 left-0 from-gray-300 to-gray-400 w-[80px] h-5 text-xs font-semibold px-5 py-2 rounded-tl-[16px] rounded-br-[10px] shadow-md"></div>
            </div>
            <div className="absolute top-2 right-2 w-6 h-6 bg-gray-200 rounded-full cursor-pointer"></div>

          

            {/* Dotted Divider */}
            <div className="border-t-1 border-dashed border-gray-300"></div>

            {/* Flight Info Section */}
            <div className="px-4 pt-4 pb-2">
              {/* Airport Codes and Flight Path */}
              <div className="flex w-[100%] justify-between items-center text-lg font-bold">
            
                <div className="flex justify-between w-[100%] items-center gap-1 text-gray-500 text-lg">
                  <div className="flex gap-3 text-sm">
                    <div className="w-12 h-4 bg-gray-200 rounded"></div>
               
                  </div>
                  <div className="mx-3 rotate-90 text-2xl">
                    <MdFlight className="text-gray-200" />
                  </div>
                  <div className="flex gap-3 text-sm">
                    <div className="w-12 h-4 bg-gray-200 rounded"></div>
        
                  </div>
                </div>
           
              </div>

              {/* Cities */}
              <div className="mt-2 flex justify-between text-lg font-semibold">
                <div className="w-24 h-5 bg-gray-200 rounded"></div>
                <div className="w-24 h-5 bg-gray-200 rounded"></div>
              </div>

              {/* Dates and Times */}
              <div className="mt-1 flex justify-between text-sm text-gray-500">
                <div className="w-36 h-4 bg-gray-200 rounded"></div>
                <div className="w-36 h-4 bg-gray-200 rounded"></div>
              </div>
            </div>

            {/* Bottom Dotted Divider */}
            <div className="border-t-1 border-dashed border-gray-300 mx-4"></div>
          </div>

          {/* Bottom Section - Posted By and Button */}
          <div className="w-[90%] min-w-[200px] mx-auto lg:max-w-[440px] pb-6 bg-white shadow-xl rounded-b-[15px] overflow-hidden font-sans text-black">
            <div className="flex items-center justify-between px-4 py-3 bg-white">
              <div className="flex items-center gap-2">
                {/* Avatar Placeholder */}
                <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
              
              </div>

              {/* View Details Button Placeholder */}
              <div className="w-28 h-8 bg-gray-200 rounded-full shadow-sm"></div>
            </div>
          </div>
        </div>
      ))}
    </>
  );
};

export default TravelCompanionCardSkeleton;
