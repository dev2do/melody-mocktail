"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import RentalPostCard from "../common/RentalPostCard";
import RentalSeekingCards from "../common/RentalSeekingCards";
import { useRentalStore } from "@/store/useRentalStore";
import { useSearchParams } from "next/navigation";
import Cookies from "js-cookie";
import api from '@/lib/axios';  // Import the centralized API instance

export default function RecommendedSection({
  latitude = 41.93009,
  longitude = -87.7086,
  limit = 10,
}) {
  const scrollRef = useRef(null);
  const [propertyList, setPropertyList] = useState([]);
  const [type, setType] = useState("offered");

  const {
    filters,
    setFilters,
    rentalType,
    setRentalType,
    offeredPropertyList,
    wantedPropertyList,
    setOfferedPropertyList,
    setWantedPropertylist,
    appliedFilters,
    setSelectedFilters,
  } = useRentalStore();

  const searchParams = useSearchParams();

  const scroll = (direction) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: direction === "left" ? -400 : 400,
        behavior: "smooth",
      });
    }
  };

  const getRecommendedPropertyListing = async () => {
    try {
      const token = Cookies.get("userToken");

      const response = await api.get('/api/v1/property/recommended', {
        params: { latitude, longitude, limit },
      });

      setPropertyList(response.data.data.properties || []);
    } catch (error) {
      console.log("Error fetching recommended properties:", error);
    }
  };

const getRecommendedSeekingPropertyList = async () => {
  try {
    const token = Cookies.get("userToken");

    const res = await api.get('/api/v1/property-seeking/recommended', {
      params: {
        latitude: 40.6782,
        longitude: -73.9442,
      },
    });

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
    }));

    setPropertyList(mappedPosts);
  } catch (error) {
    console.error("Error fetching property seeking data:", error);
  }
};

useEffect(() => {
    const typeParam = searchParams.get("type");

    if (typeParam === "offered") {
      setType("offered");
      getRecommendedPropertyListing();
    } else if (typeParam === "wanted") {
      setType("wanted");
      getRecommendedSeekingPropertyList();
    } else {
      setType("offered");
      getRecommendedPropertyListing();
    }
  }, [searchParams]);


  // if (!propertyList.length) return null;

  return (
    <div className="w-full flex overflow-x-auto flex-col py-6 lg:bg-[#FEF2F2] pb-5">
      <h2 className="text-2xl lg:text-3xl font-semibold lg:font-normal lg:ml-[3%] mb-6 text-center lg:text-start lg:w-[96%] lg:text-[#3C0508] lg:italic lg:font-serif">
        Recommended Posts
      </h2>

      <div className="relative">
        {/* Scroll Arrows */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute left-0 top-1/2 z-10 -translate-y-1/2 bg-[#00000080] text-[#fff] hidden lg:flex items-center justify-center rounded-full h-[50px] w-[50px]"
          onClick={() => scroll("left")}
        >
          <ChevronLeft size={35} />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-0 top-1/2 z-10 -translate-y-1/2 bg-[#00000080] text-[#fff] hidden lg:flex rounded-full h-[50px] w-[50px] items-center justify-center"
          onClick={() => scroll("right")}
        >
          <ChevronRight size={35} />
        </Button>

        {/* Scrollable Cards */}
        {type === "offered" ? (
          <div
            ref={scrollRef}
            className="flex overflow-x-auto gap-2 px-4 lg:px-10 scroll-smooth snap-x snap-mandatory pb-5"
          >
            {propertyList.map((property, idx) => (
              <RentalPostCard key={idx} data={property} />
            ))}
          </div>
        ) : type === "wanted" ? (
          <div
            ref={scrollRef}
            className="flex overflow-x-auto w-[95%] mx-auto gap-4 px-4 scroll-smooth snap-x snap-mandatory pb-5 whitespace-nowrap"
          >
            {propertyList.map((property, idx) => (
              <div
                key={idx}
                className="w-[100%] md:w-[48%] xl:w-[23%] snap-start shrink-0"
              >
                <RentalSeekingCards data={property} />
              </div>
            ))}
          </div>
        ) : null}

      
      </div>
    </div>
  );
}
