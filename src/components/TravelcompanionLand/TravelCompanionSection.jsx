



"use client";
import React, { useEffect, useState } from "react";
import api from "@/lib/axios";
import TravelCompanionCard from "../TravelcompanionLand/TravelCompanionCard";
import Link from "next/link";
import { RxDoubleArrowRight } from "react-icons/rx";
import { FaAnglesRight } from "react-icons/fa6";
import Cookies from "js-cookie";

const TravelCompanionCards = () => {
  const [posts, setPosts] = useState([]);

const fetchTravelCompanions = async () => {
  try {
    const token = Cookies.get("userToken") || "";

    const response = await api.get("/api/v1/travel-companion/get");
    setPosts(response.data.data?.travelCompanions || []);
  } catch (error) {
    console.error("Error fetching travel companions:", error);
  }
};
  useEffect(() => {
    fetchTravelCompanions();
  }, []);

  return (
    <div className="bg-gradient-to-r from-[#FFE8AB33] to-[#ECC4C433] w-full py-6">
      <div className="travel-comp-gradient-bg flex flex-col lg:items-center">
        <p className="text-xl lg:text-4xl font-bold text-[#000] px-4">
          Recently Uploaded Travel Companion posts
        </p>
        <p className="text-[15px] lg:text-lg text-[#000] mt-5 px-4">
          There are many variations of passages of Lorem Ipsum available
        </p>

        <div className="flex lg:hidden w-[95%] justify-end">
          <Link href={"/travel-companion/seeking"} className="text-[#981B1B]  underline flex flex-row items-center">
            See More <RxDoubleArrowRight />
          </Link>
        </div>

        <div className="w-full overflow-x-scroll lg:overflow-hidden lg:w-[90%] max-w-[1400px] flex flex-row lg:flex-wrap gap-y-3 gap-x-3 lg:gap-x-[1%] py-6 px-5 lg:px-0">
          {posts.length > 0 ? (
            posts.slice(0, 6).map((item, index) => (
              <div key={index} className="lg:w-[32%]">
                <TravelCompanionCard data={item} />
              </div>
            ))
          ) : (
            <p className="text-center w-full">No matching results...</p>
          )}
        </div>
      </div>

      <Link href="/travel-companion/seeking">
        <div className="w-[100%] xl:flex my-10 hidden items-center">
          <div className="w-[74vw] border-b-1 border-black"></div>
          <div className="w-[11vw] border-1 flex items-center justify-center border-[#BA0F17] px-4 py-2 text-[#BA0F17] text-[1rem] transition-transform duration-300 hover:scale-103 cursor-pointer rounded-[20px]">
            See More <span><FaAnglesRight className="ml-3 mt-1" /></span>
          </div>
          <div className="w-[20vw] border-b-1 border-black"></div>
        </div>
      </Link>
    </div>
  );
};

export default TravelCompanionCards;
