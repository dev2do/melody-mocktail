"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import { GoHeartFill } from "react-icons/go";
import api from "@/lib/axios";
import Cookies from "js-cookie";
import ConfirmWishlistRemove from "./ConfirmWishlistRemove"; // Make sure this path is correct

export default function PropertySeeking({ data }) {
  const [cards, setCards] = useState(data || []);
  const [cardsPerPage, setCardsPerPage] = useState(100);

  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    setCards(data || []);
  }, [data]);

  const token = Cookies.get("userToken");

  const confirmRemove = async () => {
    if (!token || !selectedId) return;

    try {
      const response = await api.post(
        "/api/v1/wishlist",
        { propertySeeking_id: selectedId },
        { headers: { Authorization: token ? "Bearer " + token : "" } }
      );

      if (response.status === 200) {
        setCards((prev) => prev.filter((item) => (item.id || item._id) !== selectedId));
      }
    } catch (error) {
      console.error("Error removing from wishlist:", error);
    } finally {
      setShowConfirm(false);
      setSelectedId(null);
    }
  };

  if (!cards || cards.length === 0) {
    return <p className="mt-5 text-center w-full">No wishlisted items.</p>;
  }

  const visibleCards = cards.slice(0, cardsPerPage);

  return (
    <div className="w-full px-3 xl:px-5 py-3 flex flex-col">
      <div className="flex flex-wrap justify-start gap-x-[1%] ">
        {visibleCards.map((item, index) => {
          const isSold = item.status?.toLowerCase() === "disabled";
          const isExpired = item.status?.toLowerCase() === "expired"; // ✅ FIXED LINE
          const itemId = item.id || item._id;
          const liked = true; // Since these are already wishlisted
          const cardOpacityClass = isExpired ? "opacity-40 pointer-events-none" : "";

          return (
            <div
              key={itemId || index}
              className={`relative bg-white my-1.5 rounded-xl shadow-md  cursor-pointer pt-0 overflow-hidden w-[100%] md:w-[48%] xl:w-[32.5%] ${cardOpacityClass}`}
            >
              <div className="w-[120px] absolute top-0 right-0 flex justify-between items-center xl:bg-[#EE436B08] bg-[#009dff00]">
                {item.isBoosted !== true && (
                  <div className="bg-gradient-to-r w-[120px] text-center from-yellow-400 to-orange-400 text-black text-[13px] mt-0 xl:text-[14px] px-3 py-1 rounded-bl-xl">
                    Promoted
                  </div>
                )}
              </div>
              {isExpired && (
                <div className="absolute z-10 w-[100px] flex justify-center items-center left-0 text-[10px] text-white font-semibold px-2 py-1 rounded-br-[14px] rounded-tl-[8px] shadow-md bg-gradient-to-r from-[#FF5A5A] to-[#FF0000]">
                  Expired
                </div>
              )}

              <div className="absolute bottom-[60%] right-2">
                <GoHeartFill
                  onClick={() => {
                    setSelectedId(itemId);
                    setShowConfirm(true);
                  }}
                  color={liked ? "#EE436B" : "#ccc"}
                  size={22}
                  className="cursor-pointer transition duration-200"
                />
              </div>

              <div className="w-[100%] h-[198px] flex items-center justify-center xl:bg-[#EE436B08] bg-[#009CFF33]">
                <div className="py-4 w-[81%] mx-auto border-gray-200">
                  <h3 className="text-base xl:text-[0.87rem] font-semibold text-black mb-1 mt-2 xl:mt-0 line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="text-sm xl:text-[0.87rem] leading-[30px] xl:mt-2 font-semibold text-[#000000]">
                    Preferred Locations:
                  </p>
                  <p className="text-base xl:text-[0.87rem] pt-1 xl:pt-0 text-[#3C0508] font-semibold leading-[30px] line-clamp-1">
                    {item.preferred_location || "N/A"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-y-2 w-[83%] mx-auto my-5 text-[2vh] text-gray-700">
                {[
                  ["/svg/moveinform.svg", "Move in From", item.preferred_move_in_date
                    ? new Date(item.preferred_move_in_date).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })
                    : "N/A"],
                  ["/svg/gender.svg", "Preferred Gender", item.preferred_gender || "Any"],
                  ["/svg/room.svg", "Room", typeof item.seeking_type === 'string' ? item.seeking_type.replace("_", " ") : (item.seeking_type || "N/A")],
                  ["/svg/Group.svg", "Budget", "₹" + item.rent_budget || "N/A"],
                  ["/svg/room.svg", "No of People", "N/A"], // Not available
                  ["/svg/Group.svg", "Lease Duration", "N/A"], // Not available
                ].map(([icon, label, value], index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="mt-1 h-[5vh] flex items-center">
                      <Image src={icon} alt="icon" width={29} height={28} />
                    </div>
                    <div>
                      <p className="text-sm font-medium xl:text-[0.75rem]">{label}</p>
                      <p className="font-medium text-sm text-black xl:text-[0.75rem]">{value}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between px-5 pb-4 text-[0.75rem] text-gray-700">
                <div>
                  <p className="text-[0.62rem]">Posted on:</p>
                  <p className="text-[#EE436B] font-semibold text-[0.87rem]">
                    {item.posted_on
                      ? new Date(item.posted_on).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-[0.62rem]">Expires on:</p>
                  <p className="text-[#EE436B] font-semibold text-[0.87rem]">
                    {item.seeking_expiry_at
                      ? new Date(item.seeking_expiry_at).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : "N/A"}
                  </p>
                </div>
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

      {/* Confirmation Modal */}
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
