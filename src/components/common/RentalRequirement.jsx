
"use client";

import React, { useState, useEffect, useRef } from "react";
import { FaAngleDoubleRight } from "react-icons/fa";
import RentalSeekingCards from "./RentalSeekingCards";
import api from "@/lib/axios";
import { FaAnglesRight } from "react-icons/fa6";
import Link from "next/link";
import Cookies from 'js-cookie';

const RentalRequirement = () => {
  const [posts, setPosts] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef(null);


 const fetchRentals = async () => {
  try {
    const token = Cookies.get('userToken'); // get token from cookie
    const res = await api.get("/api/v1/property-seeking/get");
    const propertySeekings = res.data?.data?.propertySeekings || [];

    const mappedPosts = propertySeekings.map((item) => ({
      id: item.id || item._id,
      promoted: item.isBoosted || false,
      title: item.title,
      locations: item.preferred_location || [],
      moveInDate: new Date(item.preferred_move_in_date).toLocaleDateString(),
      gender: item.preferred_gender || "Not specified",
      roomType: item.seeking_type,
      budget: `₹${item.rent_budget}`,
      people: item.preferred_no_of_people,
      leaseType: item.lease_duration,
      postedBy: item.posted_by?.name || "Unknown",
      postedOn: new Date(item.posted_on || item.seekingExpiryAt).toLocaleDateString(),
      is_wishlisted:item.is_wishlisted || false,
    }));

    setPosts(mappedPosts); // ✅ This part is good
  } catch (err) {
    console.error("Error fetching rentals:", err);
  } };
 useEffect(() => {
  fetchRentals();
}, []);


  const handleScroll = () => {
    const scrollX = scrollRef.current?.scrollLeft || 0;
    const width = scrollRef.current?.offsetWidth || 1;
    const index = Math.round(scrollX / width);
    setActiveIndex(index);
  };

  return (
    <div className="w-full px-3  bg-gradient-to-b bg-[#ffffff]">
      <div className="flex items-center justify-between xl:justify-center my-4">
        <h2 className="text-center text-[2.5vh] xl:text-[2.25rem] font-bold text-black mb-1">
          Rental Requirement Post
        </h2>
        <Link href={"/rental?type=wanted"} className="flex xl:hidden text-[#981B1B] text-[1rem] underline justify-center items-center cursor-pointer">
          See More{" "}
          <span>
            <FaAngleDoubleRight className="ml-1 mt-0.5" />
          </span>
        </Link>
      </div>

      <div className="flex md:hidden justify-center gap-2 my-6 mb-8">
        {posts.map((_, i) => (
          <span
            key={i}
            className={`w-[10px] h-[10px] rounded-full ${
              i === activeIndex ? "bg-black" : "border border-black"
            }`}
          ></span>
        ))}
      </div>

      {/* Mobile slider */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex gap-4 w-full  lg:hidden flex-row overflow-x-scroll  pb-5 scrollbar-hide scroll-smooth mb-6"
      >
        {posts.map((post, idx) => (
          <div key={idx} className="min-w-[100%] snap-center px-1">
            <RentalSeekingCards data={post} />
          </div>
        ))}
      </div>

      {/* Tablet Grid */}
      {/* <div className="hidden md:grid xl:hidden grid-cols-2 gap-6 justify-center mb-10">
        {posts.map((post, idx) => (
          <RentalCards key={idx} data={post} />
        ))}
      </div> */}

      {/* Desktop Grid */}
      <div className="hidden xl:flex flex-row flex-wrap w-[95%] gap-y-6 mb-10 mx-auto">
        {posts.slice(0,4).map((post, idx) => (
          <div key={idx} className="lg:w-[24%] ml-[1%]">
            <RentalSeekingCards key={idx} data={post} />
          </div>
        ))}
      </div>
     <Link
       href="/rental?type=wanted"
      >
      <div className=" w-[100%] xl:flex my-10 hidden  items-center">
        <div className=" w-[80vw] border-b-1 border-black  "></div>
        <div className=" w-[11vw] border-1 flex items-center justify-center border-[#BA0F17] px-4 py-2 text-[#BA0F17] text-[1rem]  transition-transform duration-300 hover:scale-103 cursor-pointer rounded-[20px] ">
          {" "}
          See More <span><FaAnglesRight className="ml-3 mt-1"/></span>
        </div>
        <div className=" w-[9vw] border-b-1 border-black  "></div>
      </div>
     </Link>
    </div>
  );
};

export default RentalRequirement;
