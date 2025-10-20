
"use client";

import { MdFlight } from "react-icons/md";
import Link from 'next/link';
import React from "react";

import WishlistHandler from "@/components/common/WishlistHandler"; // Adjust the import path!

const TravelCompanionCard = ({ data, isWishlisted = false }) => {
  if (!data) return null;

  const {
    passenger_name = "",
    gender = "",
    age = "",
    from = {},
    to = {},
    is_boosted = false,
    posted_by = {},
    id,
    is_wishlisted,
  } = data;

  const displayGender = gender === "female" ? "F" : "M";

  const formatDate = (isoString) => {
    if (!isoString) return "";
    const date = new Date(isoString);
    const options = { month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  return (
    <>
      <div className="border-0">
        <div className="relative w-[90%] min-w-[340px] lg:max-w-[440px] mt-2 bg-white mx-auto rounded-[15px] overflow-hidden font-sans text-black">
          <div className="absolute top-2 left-2 cursor-pointer">
            <WishlistHandler
              idKey="travelCompanion_id"
              idValue={id}
              initialLiked={isWishlisted || is_wishlisted || false}
            />
          </div>
          {/* Top Section */}
          <div className="flex justify-between items-start mt-6 pb-3 bg-white">
            <div className='ml-4 pt-4'>
              <p className="text-sm text-gray-500">Traveler Name</p>
              <p className="text-lg font-bold text-black">
                {passenger_name}, <span className="font-normal">{age} {displayGender}</span>
              </p>
            </div>

            {is_boosted && (
              <div className="bg-gradient-to-r absolute top-0 right-0  from-yellow-400 to-orange-500 text-xs text-[#ffffff] font-semibold px-5 py-2 rounded-bl-[16px] rounded-tr-[10px] shadow-md">
                Promoted
              </div>
            )}
          </div>

          {/* Dotted Divider */}
          <div className="border-t-1 border-dashed border-gray-300"></div>

          {/* Flight Info */}
          <Link href="/travel-companion/seeking">
            <div className="px-4 pt-4 pb-2 cursor-pointer">
              <div className="flex justify-between items-center text-lg font-bold">
                <span>({from?.airport_code})</span>
                <div className="flex items-center gap-1 text-gray-500 text-lg">
                  <p className='flex gap-3 text-sm'><span>{">>>"}</span> <span>{">>>"}</span></p>
                  <span className="text-black mx-3 rotate-90 text-2xl"><MdFlight /></span>
                  <p className='flex gap-3 text-sm'><span>{">>>"}</span> <span>{">>>"}</span></p>
                </div>
                <span>({to?.airport_code})</span>
              </div>

              <div className="mt-2 flex justify-between text-lg font-semibold">
                <p>{from?.city}</p>
                <p>{to?.city}</p>
              </div>

              <div className="mt-1 flex justify-between text-sm text-gray-500">
                <p>{formatDate(from?.date)} , {from?.time}</p>
                <p>{formatDate(to?.date)} , {to?.time}</p>
              </div>
            </div>
          </Link>

          {/* Dotted Divider */}
          <div className="border-t-1 border-dashed border-gray-300 mx-4"></div>
        </div>

        {/* Bottom Section */}
        <div className="w-[90%] min-w-[340px] mx-auto lg:max-w-[440px] bg-white shadow-xl rounded-[15px] overflow-hidden font-sans text-black">
          <div className="flex items-center justify-between px-4 py-3 bg-white">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gray-200 rounded-full">
                <img src="../svg/user.svg" alt="" className='w-[100%] h-[100%] object-cover' />
              </div>
              <div>
                <p className="text-xs text-gray-400">Posted By:</p>
                <p className="text-sm font-semibold">{posted_by?.name}</p>
              </div>
            </div>

       <Link href={`/travel-companion/seeking/${id}`}>
              <button className="bg-[#ed426a] text-white font-semibold text-sm px-5 py-1 rounded-full shadow-sm transition-transform duration-300 transform hover:scale-104 cursor-pointer">
                 View Details
              </button>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default TravelCompanionCard;
