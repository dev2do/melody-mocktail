"use client";

import { useState, useEffect } from "react";
import { FaHeart } from "react-icons/fa";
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
import Cookies from "js-cookie";
import { useAuthStore } from "@/store/useAuthStore";
import api from "@/lib/axios";
import ConfirmWishlistRemove from "../Wishlist/ConfirmWishlistRemove"; // Adjust path if needed

const iconSet = [TbBed, FiWifi, RiGroupLine, CiCircleCheck, CgTrees];

const sliderImages = [
  "https://melodymocktail.blob.core.windows.net/website%2FmmAwsImagesBucket/3f1d8c0d017193ab9030af2bf43675a3a118c604-1747296660774.png",
];

export default function PropertyListing({ data }) {
  const [cards, setCards] = useState(data || []);
  const [cardsPerPage, setCardsPerPage] = useState(9);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const token = Cookies.get("userToken");

  useEffect(() => {
    setCards(data || []);
  }, [data]);

  const confirmRemove = async () => {
    if (!token || !selectedId) return;

    try {
      const response = await api.post(
        "/api/v1/wishlist",
        { property_id: selectedId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.status === 200) {
        setCards((prev) =>
          prev.filter((item) => (item.id || item._id) !== selectedId)
        );
      }
    } catch (error) {
      console.error("Error removing from wishlist:", error);
    } finally {
      setShowConfirm(false);
      setSelectedId(null);
    }
  };

  const getRentPrice = (data) => {
    switch (data?.rental_type) {
      case "single_room":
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
      case "shared_room":
        return data.room_details?.[0]?.payment_frequency;
      case "entire_property":
      case "multiple_rooms":
        return data.payment_frequency;
      default:
        return null;
    }
  };

  const getCurrencySymbol = (currencyCode) => {
    const currencySymbols = {
      'USD': '$',
      'EUR': '€',
      'GBP': '£',
      'CAD': 'C$',
      'AUD': 'A$',
      'INR': '₹',
      'JPY': '¥',
      'CNY': '¥',
      'AED': 'د.إ',
      'SAR': 'ر.س',
      'MXN': '$',
      'BRL': 'R$',
      'ZAR': 'R',
      'CHF': 'Fr',
      'SEK': 'kr',
      'NOK': 'kr',
      'DKK': 'kr',
      'PLN': 'zł',
      'THB': '฿',
      'MYR': 'RM',
      'SGD': 'S$',
      'HKD': 'HK$',
      'NZD': 'NZ$',
      'KRW': '₩',
      'PHP': '₱'
    };
    return currencySymbols[currencyCode] || currencyCode || '$';
  };

  const visibleCards = cards.slice(0, cardsPerPage);

  if (!cards || cards.length === 0) {
    return (
      <div className="w-full px-3 xl:px-5 py-3 flex justify-center items-center text-gray-500">
        No properties found.
      </div>
    );
  }

  return (
    <div className="w-full px-3 xl:px-5 py-3 flex flex-col">
      <div className="flex flex-wrap w-full justify-start gap-3">
        {visibleCards.map((data, idx) => {
          const rentPrice = getRentPrice(data);
          const paymentFrequency = getPaymentFrequency(data);

          const isExpired = data.status?.toLowerCase() === "expired";
          const cardOpacityClass = isExpired
            ? "opacity-40 pointer-events-none"
            : "";

          return (
            <div
              key={data.id || data._id || idx}
              className={`w-full sm:w-[48%] lg:w-[32.3%] bg-white shadow-xl flex flex-col items-center rounded-md my-2 md:my-0 cursor-pointer ${cardOpacityClass}`}
            >
              {/* IMAGE SLIDER */}
              <div className="relative w-full h-[200px] rounded-t-[12px] overflow-hidden">
                {data?.is_boosted && (
                  <div className="absolute z-10 w-[100px] flex justify-center items-center right-0 bg-gradient-to-r from-yellow-300 to-orange-400 text-[10px] text-[#000000] font-semibold px-2 py-1 rounded-bl-[14px] rounded-tr-[8px] shadow-md">
                    Promoted
                  </div>
                )}

                {/* STATUS LABEL */}
                {isExpired && (
                  <div className="absolute z-10 w-[100px] flex justify-center items-center left-0 text-[10px] text-white font-semibold px-2 py-1 rounded-br-[14px] rounded-tl-[8px] shadow-md bg-gradient-to-r from-[#FF5A5A] to-[#FF0000]">
                    Expired
                  </div>
                )}

                <div className="min-w-full h-[200px] relative">
                  <Image
                    src={sliderImages[0]}
                    alt="Slide"
                    fill
                    className="object-cover w-full rounded-t-md"
                  />
                </div>
              </div>

              {/* TITLE + HEART */}
              <div className="flex w-11/12 justify-between py-1 mt-1">
                <Link href={`/rentalDetail/${data.id}`}>
                  <h2 className="line-clamp-2 max-w-[85%] text-[15px] font-semibold text-[#232E38]">
                    {data.title}
                  </h2>
                </Link>
                <FaHeart
                  onClick={() => {
                    setSelectedId(data.id);
                    setShowConfirm(true);
                  }}
                  color="#EE436B"
                  size={18}
                  className="cursor-pointer transition duration-200 mr-1"
                  title="Remove from wishlist"
                />
              </div>

              {/* OVERVIEW */}
              <p className="text-[#333333] w-11/12 text-[12px] py-1 line-clamp-2">
                <Link href={`/rentalDetail/${data.id}`}>
                  <span>{data.overview}</span>
                </Link>
              </p>

              {/* DISTANCE */}
              <div className="text-[#333333] w-11/12 text-[11px] py-2 flex items-center">
                1.4 Mile from City Center (
                <IoCarOutline size={16} className="ml-1" />
                13m.
                <IoIosBicycle size={16} className="ml-1" />
                22m.
                <IoIosWalk size={16} className="ml-1" />
                30m)
              </div>

              {/* AMENITIES */}
              <div className="flex flex-wrap max-h-[8vh] overflow-hidden gap-1.5 w-11/12 py-2">
                {(data.rental_type === "multiple_rooms"
                  ? data.common_amenities
                  : data.amenities
                )
                  ?.slice(0, 6)
                  .map((text, i) => {
                    const Icon = iconSet[i % iconSet.length];
                    return (
                      <div
                        key={i}
                        className="flex items-center space-x-1.5 px-2 py-1 h-[22px] rounded-full border border-[#807F7F80] text-[11px]"
                      >
                        <Icon color="#EE436B" size={16} />
                        <span>{text}</span>
                      </div>
                    );
                  })}
              </div>

              {/* POSTED BY + PRICE + BUTTON */}
              <div className="w-11/12 flex justify-between items-center text-[#232E38] pt-2 pb-4">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-full bg-gray-400 relative">
                    <BsFillPatchCheckFill
                      color="#0DA918"
                      className="absolute -right-1 -bottom-1"
                      size={12}
                    />
                  </div>
                  <div className="text-[11px]">
                    <div>Posted by:</div>
                    <div>{data.posted_by?.name || "Unknown"}</div>
                  </div>
                </div>
                <div className="w-px h-5 bg-gray-300" />
                <div className="text-xs">
                  <strong>{getCurrencySymbol(data.rent_currency)}{getRentPrice(data)}</strong>/
                  {getPaymentFrequency(data) && (
                    <span> {getPaymentFrequency(data)}</span>
                  )}
                </div>
                <div className="w-px h-3 bg-gray-300" />
                <Link href={`/rentalDetail/${data.id}`}>
                  <Button className="bg-[#EE436B] text-xs px-2 py-1">
                    View Details
                  </Button>
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      {/* <div className="flex justify-end gap-3 items-center mt-6 px-2">
        <div className="flex items-center gap-2 text-sm text-[#1C252E]">
          Cards per page:
          <select
            className="px-1 py-1 rounded"
            value={cardsPerPage}
            onChange={(e) => setCardsPerPage(parseInt(e.target.value))}
          >
            {[3, 6, 9, 100].map((num) => (
              <option key={num} value={num}>
                {num}
              </option>
            ))}
          </select>
        </div>
        <div className="text-sm text-[#1C252E]">
          {Math.min(cardsPerPage, cards.length)} of {cards.length}
        </div>
        <Image src="/svg/prev.svg" alt="Previous" width={104} height={24} />
      </div> */}

      {/* Remove confirm modal */}
      <ConfirmWishlistRemove
        isOpen={showConfirm}
        onClose={() => {
          setShowConfirm(false);
          setSelectedId(null);
        }}
        onConfirm={confirmRemove}
      />
    </div>
  );
}
