
"use client";

import { useState } from "react";
import { IoCarOutline } from "react-icons/io5";
import {
  IoIosBicycle,
  IoIosWalk,
  IoIosArrowBack,
  IoIosArrowForward,
} from "react-icons/io";
import { TbBed } from "react-icons/tb";
import { FiWifi } from "react-icons/fi";
import { RiGroupLine } from "react-icons/ri";
import { CiCircleCheck } from "react-icons/ci";
import { CgTrees } from "react-icons/cg";
import { BsFillPatchCheckFill } from "react-icons/bs";
import Image from "next/image";
import { Button } from "../ui/button";
import Link from "next/link";



import WishlistHandler from "../common/WishlistHandler"; // <-- import the reusable wishlist handler here

const iconSet = [TbBed, FiWifi, RiGroupLine, CiCircleCheck, CgTrees];

const sliderImages = [
  "https://melodymocktail.blob.core.windows.net/website%2FmmAwsImagesBucket/3f1d8c0d017193ab9030af2bf43675a3a118c604-1747296660774.png",
  "https://melodymocktail.blob.core.windows.net/website%2FmmAwsImagesBucket/3f1d8c0d017193ab9030af2bf43675a3a118c604-1747296660774.png",
  "https://melodymocktail.blob.core.windows.net/website%2FmmAwsImagesBucket/3f1d8c0d017193ab9030af2bf43675a3a118c604-1747296660774.png",
  "https://melodymocktail.blob.core.windows.net/website%2FmmAwsImagesBucket/3f1d8c0d017193ab9030af2bf43675a3a118c604-1747296660774.png",
];

export default function RentalPostCard({ data }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const getRentPrice = (data) => {
    switch (data?.rental_type) {
      case "single_room":
        return data.room_details?.[0]?.rent_price;
      case "shared_room":
        return data.room_details?.[0]?.rent_price;
      case "entire_property":
      case "multiple_rooms":
        return data.rent_price;
      default:
        return null;
    }
  };

  const getPaymentFrequency = (data) => {
    switch (data?.rental_type) {
      case "single_room":
        return data.room_details?.[0]?.payment_frequency;
      case "shared_room":
        return data.room_details?.[0]?.payment_frequency;
      case "entire_property":
      case "multiple_rooms":
        return data.payment_frequency;
      default:
        return null;
    }
  };

  const rentPrice = getRentPrice(data);
  const paymentFrequency = getPaymentFrequency(data);

  const prevSlide = () => {
    setCurrentIndex((prev) =>
      prev === 0 ? sliderImages.length - 1 : prev - 1
    );
  };

  const nextSlide = () => {
    setCurrentIndex((prev) =>
      prev === sliderImages.length - 1 ? 0 : prev + 1
    );
  };

  const goToSlide = (index) => {
    setCurrentIndex(index);
  };

  return (
    <div className="w-full   ml-2 lg:max-w-[40%] h-[550px] xl:w-[31%] bg-white shadow-xl flex flex-col items-center rounded-md my-2 md:my-0 cursor-pointer ">
      {/* IMAGE SLIDER SECTION */}
      <div className="relative w-full max-w-[450px] h-[270px] rounded-t-[15px] overflow-hidden ">
        {data?.is_boosted && (
          <div className="absolute z-10 w-[120px] flex justify-center items-center right-0 bg-gradient-to-r from-yellow-300 to-orange-400 text-xs text-[#000000] font-semibold px-3 py-2 rounded-bl-[16px] rounded-tr-[10px] shadow-md">
            Promoted
          </div>
        )}

        <div
          className="flex transition-transform duration-500 ease-in-out"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {sliderImages.map((src, idx) => (
            <div key={idx} className="min-w-full h-[270px] relative">
              <Image
                src={src}
                alt={`Slide ${idx}`}
                fill
                className="object-cover w-full  rounded-t-md"
              />
            </div>
          ))}
        </div>

        {/* Left Arrow */}
        <button
          onClick={prevSlide}
          className="absolute top-1/2 left-2 transform -translate-y-1/2 bg-[#00000080] rounded-full p-2 shadow-md z-10"
        >
          <IoIosArrowBack size={24} className="text-[#ffffff]" />
        </button>

        {/* Right Arrow */}
        <button
          onClick={nextSlide}
          className="absolute top-1/2 right-2 transform -translate-y-1/2 bg-[#00000080] rounded-full p-2 shadow-md z-10"
        >
          <IoIosArrowForward size={24} className=" text-[#ffffff]" />
        </button>

        {/* Dots */}
        <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex gap-2">
          {sliderImages.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-[10px] h-[10px] rounded-full ${
                index === currentIndex ? "bg-[#ffffff]" : "bg-gray-300"
              }`}
            />
          ))}
        </div>
      </div>

      {/* TITLE + WISHLIST HEART */}
      <div className="flex w-11/12 justify-between py-2 mt-2 items-center">
        <Link href={`/rentalDetail/${data.id}`} className="max-w-[85%]">
          <h2 className="line-clamp-1 text-lg font-semibold text-[#232E38]">
            {data.title}
          </h2>
        </Link>

        <div className="flex-shrink-0">
          <WishlistHandler
            idKey="property_id"
            idValue={data.id}
            initialLiked={data.is_wishlisted || false}
          />
        </div>
      </div>

      {/* OVERVIEW */}
      <p className="text-[#333333] w-11/12 text-sm py-1 line-clamp-2">
        <Link href={`/rentalDetail/${data.id}`}>
          <span> {data.overview}</span>
        </Link>
      </p>

      {/* DISTANCE */}
      <div className="text-[#333333] w-11/12 text-[12px] py-2 flex items-center">
        1.4 Mile from City Center (
        <IoCarOutline size={18} className="ml-1" />
        13m.
        <IoIosBicycle size={18} className="ml-1" />
        22m.
        <IoIosWalk size={18} className="ml-1" />
        30m)
      </div>

      {/* AMENITIES */}
      <div className="flex flex-wrap h-[10vh]  overflow-hidden gap-2 w-11/12 py-3">
        {(data.rental_type === "multiple_rooms"
          ? data.common_amenities
          : data.amenities
        )
          ?.slice(0, 6)
          .map((text, idx) => {
            const Icon = iconSet[idx % iconSet.length];
            return (
              <div
                key={idx}
                className="flex items-center space-x-2 px-2 py-1 h-[25px] rounded-full border border-[#807F7F80] text-[12px]"
              >
                <Icon color="#EE436B" size={18} />
                <span>{text}</span>
              </div>
            );
          })}
      </div>

      {/* POSTED BY + PRICE + BUTTON */}
      <div className="w-11/12 flex justify-between items-center text-[#232E38] pt-3 pb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-gray-400 relative">
            <BsFillPatchCheckFill
              color="#0DA918"
              className="absolute -right-1 -bottom-1"
            />
          </div>
          <div className="text-xs">
            <div>Posted by:</div>
            <div>{data.posted_by?.name || "Unknown"}</div>
          </div>
        </div>
        <div className="w-px h-5 bg-gray-300" />
        <div className="flex items-center justify-center space-x-4">
          <div className="text-sm">
            <strong>${rentPrice}</strong>/{" "}
            {paymentFrequency && `/${paymentFrequency}`}
          </div>
        </div>

        <div className="w-px h-5 bg-gray-300" />
        <Link href={`/rentalDetail/${data.id}`}>
          <Button className="bg-[#EE436B] hover:bg-[#EE436B] hover:scale-102 text-white px-4 py-2 rounded-md cursor-pointer">
            View Details
          </Button>
        </Link>
      </div>
    </div>
  );
}
