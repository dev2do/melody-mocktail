"use client";
import React, { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import RentalListingDetailImageCursol from "../rentallistingdetailpage/RentalListingDetailImageCursoal";
import AllCategorysOfRentalListingDetail from "../rentallistingdetailpage/AllCategorysOfRentalListingDetail";
import ExplorOurBlogs from "../common/ExploreOurBlogs";
import ExploreAreaOfRentalListingDetail from "../rentallistingdetailpage/ExploreAreaOfRentalListingDetail";
import RecommendedSection from "../rental/RecommendedSection";
import HelpfullLinksSection from "../rental/HelpfullLinksSection";
import Cookies from 'js-cookie';
import api from '@/lib/axios';  // Import the centralized API instance

export default function RentalDetailPage() {
  const { id } = useParams();
  const [property, setProperty] = useState(null);

  const getPropertyDetail = async () => {
    try {
      const token = Cookies.get('userToken'); 

      const response = await api.get(`/api/v1/property/${id}`);

      const propertyData = response.data.data.property;

      // Formatting room details
      if (propertyData.room_details && propertyData.room_details.length > 0) {
        propertyData.room_details = propertyData.room_details.map((room) => ({
          ...room,
          moveInDate: room.available_from_date
            ? new Date(room.available_from_date).toLocaleDateString()
            : null,
        }));
      }

      setProperty(propertyData);
    } catch (error) {
      console.log("Error in getPropertyDetail:", error.response?.data?.message || error.message);
    }
  };

  useEffect(() => {
    if (id) getPropertyDetail();
  }, [id]);

  const multipleroominfo = property
    ? [
        { label: "Starts", value: property.rent_starts_from },
        { label: "Total Shared Rooms", value: property.total_shared_rooms },
        { label: "Total Rooms", value: property.total_rooms },
        { label: "SQFT", value: property.property_size },
      ]
    : [];

  const entierproperty = property
    ? [
        { label: "Rent Per Month", value: property.rent_price },
        { label: "Stay", value: property.lease_duration },
        { label: "Beds", value: property.total_bedrooms },
        { label: "Baths", value: property.total_bathrooms },
        { label: "SQFT", value: property.property_size },
        {
          value: property?.available_from_date
            ? new Date(property.available_from_date).toLocaleDateString("en-GB") // shows DD/MM/YYYY
            : "10-1-2025",
        },
      ]
    : [];

  const singleroom = property
    ? [
        {
          label: "Rent Per Month",
          value: `${property.room_details?.[0]?.rent_price} ${property.room_details?.[0]?.currency}`
        },
        { label: "Stay", value: property.room_details?.[0]?.lease_duration },
        { value: property.room_details?.[0]?.bath_type },
        { label: "SQFT", value: property.room_details?.[0]?.room_size },
        {
          value: property?.room_details?.[0]?.available_from_date
            ? new Date(
                property.room_details?.[0]?.available_from_date
              ).toLocaleDateString("en-GB") // shows DD/MM/YYYY
            : "10-1-2025",
        },
      ]
    : [];

  const shearedRoom = property
    ? [
        {
          label: "Rent Per Month",
          value: property.room_details?.[0]?.rent_price,
        },
        { label: "Stay", value: property.room_details?.[0]?.lease_duration },
        {
          label: "Available Beds/Total Beds",
          value: `${property.room_details?.[0]?.available_beds ?? 0} / ${
            property.room_details?.[0]?.total_beds ?? 0
          }`,
        },
        { value: property.room_details?.[0]?.bath_type },
        { label: "SQFT", value: property.room_details?.[0]?.room_size },
        {
          value: property?.room_details?.[0]?.available_from_date
            ? new Date(
                property.room_details?.[0]?.available_from_date
              ).toLocaleDateString("en-GB") // shows DD/MM/YYYY
            : "10-1-2025",
        },
      ]
    : [];

  const LastPrefrencesForEntier = property
    ? [
        { label: "Furnished", value: property.preferences.furnished },
        { label: "Sublease", value: property.room_details?.[0] ? "Yes" : "No" },
        { label: "Pet Policy", value: property.preferences.pet_policy },
      ]
    : [];

  const tabTitles = [
    "Overview",
    "Common Amenities",
    "Additional Information",
    "Bills Included",
    "Explore Nighbourhood",
  ];

  const allRefs = useRef({
    overview: null,
    commonamenities: null,
    additionalInfo: null,
    billsIncluded: null,
    neighbourhood: null,
  });

  const sectionRefs = {
    overview: { current: allRefs.current.overview },
    commonamenities: { current: allRefs.current.commonamenities },
    additionalInfo: { current: allRefs.current.additionalInfo },
    billsIncluded: { current: allRefs.current.billsIncluded },
    neighbourhood: { current: allRefs.current.neighbourhood },
  };

  const handleScrollTo = (key) => {
    const element = sectionRefs[key]?.current;
    if (!element) return;

    const headerOffset = 150;
    const offsetTop =
      element.getBoundingClientRect().top + window.scrollY - headerOffset;

    window.scrollTo({
      top: offsetTop,
      behavior: "smooth",
    });
  };

  return (
    <>
      <RentalListingDetailImageCursol
        property={property}
        multipleroominfo={multipleroominfo}
        entierproperty={entierproperty}
        singleroom={singleroom}
        shearedRoom={shearedRoom}
      />

      <AllCategorysOfRentalListingDetail
        property={property}
        tabTitles={tabTitles}
        sectionRefs={sectionRefs}
        handleScrollTo={handleScrollTo}
        LastPrefrencesForEntier={LastPrefrencesForEntier}
      />

      <div ref={(el) => (allRefs.current.neighbourhood = el)}>
        <ExploreAreaOfRentalListingDetail
          latitude={property?.latitude}
          longitude={property?.longitude}
          sectionRefs={sectionRefs}
        />
      </div>

      <div className="w-full flex flex-col justify-center items-center lg:bg-[#FEF2F2]">
        <RecommendedSection />
      </div>

      <ExplorOurBlogs />
      <HelpfullLinksSection />
    </>
  );
}
