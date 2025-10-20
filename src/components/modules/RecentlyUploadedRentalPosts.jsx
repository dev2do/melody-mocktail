"use client";

import React, { useState, useEffect, useRef } from "react";
import { FaAngleDoubleRight } from "react-icons/fa";
import RentalPostCard from "../common/RentalPostCard";
import { FaAnglesRight } from "react-icons/fa6";
import Link from "next/link";
import { Skeleton } from "../ui/skeleton";
import { AiFillFolderOpen } from "react-icons/ai";
import Cookies from 'js-cookie';
import api from '@/lib/axios';  // Import the centralized API instance

const tabNames = [
  "Single Room",
  "Entire Property",
  "Shared Rooms",
  "Multiple Rooms",
];
const rentalTypes = [
  "single_room",
  "entire_property",
  "shared_room",
  "multiple_rooms",
];

export default function RecentlyUploadedRentalPosts() {
  const [activeTab, setActiveTab] = useState(0);
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });
  const [properties, setProperties] = useState([]);
  const desktopTabsRef = useRef([]);
  const [skeleton, setSkeleton] = useState(false);

  useEffect(() => {
    // Fetch the properties for the selected tab
    fetchProperties(rentalTypes[activeTab]);

    // Update the tab indicator style
    const activeTabEl = desktopTabsRef.current[activeTab];
    if (activeTabEl) {
      setIndicatorStyle({
        left: activeTabEl.offsetLeft,
        width: activeTabEl.clientWidth,
      });
    }
  }, [activeTab]);

const fetchProperties = async (type) => {
  try {
    const token = Cookies.get('userToken'); // 1. Get token from cookies

    const res = await api.get('/api/v1/property/recently-uploaded', {
      params: { rental_type: type },
    });

    setProperties(res.data.data.properties || []);
  } catch (error) {
    console.error("Error fetching data:", error.response?.data?.message || error.message);
  }
};

  return (
    <div className="w-full py-4 flex flex-col items-center pl-2">
      <h1 className="w-full text-[1.2rem] xl:text-[2rem] font-bold text-start md:text-center mb-4">
        Recently Uploaded Rental posts
      </h1>

      <p className=" text-[1rem] xl:text-[2vh] mb-4 ">
        There are many variations of passages of Lorem Ipsum available
      </p>

      {/* Desktop Tabs */}
      <div className=" w-[100%] md:w-[70%] xl:w-[100%] xl:max-w-[1920px] relative">
        <div className="flex items-start xl:items-center justify-between overflow-x-scroll  xl:justify-center gap-6 xl:gap-12 mb-4 xl:border-b-1 border-gray-300 relative">
          {tabNames.map((name, index) => (
            <button
              key={index}
              ref={(el) => (desktopTabsRef.current[index] = el)}
              className={`py-2 xl:px-4 text-center text-[1rem] xl:text-[1.2rem] cursor-pointer transition-colors duration-300 whitespace-nowrap 
      ${
        activeTab === index
          ? "text-[#EE436B] font-bold"
          : "text-black font-normal"
      } 
      ${index === 3 ? "inline-flex" : ""}
`} // Hide "Favorite's" on mobile/tab
              onClick={() => setActiveTab(index)}
            >
              {name}
            </button>
          ))}
          <div
            className="absolute bottom-0 h-0.5 bg-pink-500 hidden xl:block transition-all duration-300"
            style={indicatorStyle}
          />
        </div>
        {/* Mobile See More */}
        <Link
          href={"/rental?view=list"}
          className="w-full flex xl:hidden underline justify-end mb-2"
        >
          <p className="flex justify-center items-center text-[0.8rem] text-[#981B1B]">
            See More <FaAngleDoubleRight className="ml-2 mt-1" />
          </p>
        </Link>
      </div>

      {/* Rental Cards */}
      <div className="w-full ">
        {/* Mobile Slider */}
        {skeleton ? (
          <div className="flex md:hidden   space-x-3 xl:space-x-4 w-full  lg:hidden flex-row overflow-x-scroll pb-5  py-2 ">
            {[1, 2, 3, 4].map((item, index) => {
              return (
                <div key={index} className="snap-start min-w-[93%]  ">
                  <Skeleton
                    className={
                      "w-full min-w-[350px] lg:min-w-[440px] lg:max-w-[40%] xl:w-[28%] h-[400px]"
                    }
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex md:hidden   space-x-3 xl:space-x-4 w-full  lg:hidden flex-row overflow-x-scroll pb-5  py-2 ">
            {properties.slice(0, 6).map((item, index) => (
              <div key={index} className="snap-start min-w-[93%]  ">
                <RentalPostCard data={item} />
              </div>
            ))}
          </div>
        )}

        {/* Desktop Grid */}
        {skeleton ? (
          <div className="hidden md:flex flex-wrap w-full mx-auto justify-center items-center gap-[20px] xl:gap-3">
            {[1, 2, 3].map((item, index) => {
              return (
                <Skeleton
                  key={index}
                  className={
                    "w-full min-w-[350px] lg:min-w-[440px] lg:max-w-[40%] xl:w-[28%] h-[400px]"
                  }
                />
              );
            })}
          </div>
        ) : (
          <div className="hidden xl:flex flex-wrap w-[95%] mx-auto  items-center gap-[20px] xl:gap-x-4 xl:gap-y-4">
            {properties.slice(0, 6).map((item, index) => (
              <RentalPostCard key={index} data={item} />
            ))}
          </div>
        )}

        {!skeleton && properties?.length < 1 && (
          <div className="w-full flex flex-col items-center justify-center h-[300px] lg:h-[400px] ">
            <AiFillFolderOpen className="text-8xl text-[#EE436B]" />
            <a className="text-3xl text-black font-medium font-sans">
              No Data Available
            </a>
          </div>
        )}
      </div>

      <Link href="/rental?view=list">
        <div className=" w-[100%] xl:flex my-10 hidden  items-center">
          <div className=" w-[80vw] border-b-1 border-black  "></div>
          <div className=" w-[11vw] border-1 flex items-center justify-center border-[#BA0F17] px-4 py-2 text-[#BA0F17] text-[1rem]  transition-transform duration-300 hover:scale-103 cursor-pointer rounded-[20px] ">
            {" "}
            See More{" "}
            <span>
              <FaAnglesRight className="ml-3 mt-1" />
            </span>
          </div>
          <div className=" w-[9vw] border-b-1 border-black  "></div>
        </div>
      </Link>
    </div>
  );
}
