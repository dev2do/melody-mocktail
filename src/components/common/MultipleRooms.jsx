"use client";
import { BadgeCheck } from "lucide-react";
import { FaBed, FaHeart } from "react-icons/fa";
import { FaAngleLeft, FaAngleRight } from "react-icons/fa6";
import { IoIosBicycle, IoIosWalk } from "react-icons/io";
import { IoCarOutline } from "react-icons/io5";
import { BsPatchCheckFill } from "react-icons/bs";
import { useState } from "react";
import api from "@/lib/axios"; // Use your configured axios instance
import Cookies from "js-cookie";
import { useAuth2Store } from "@/store/useAuth2Store"; // Updated to your auth store
import Link from "next/link";

// 🆕 Import confirmation modal
import ConfirmWishlistRemove from "../Wishlist/ConfirmWishlistRemove";

const MulitipleRooms = ({ room }) => {
  const [liked, setLiked] = useState(room.is_wishlisted || false);
  const [showConfirm, setShowConfirm] = useState(false); // 🆕
  const [selectedId, setSelectedId] = useState(null); // 🆕

  const token = Cookies.get("userToken");

  // Use Zustand auth store for login popup and user login state
  const { setLoginPopupState, setIsUserLoogedIn } = useAuth2Store();

  // 🆕 Wishlist handler with confirmation logic
  const handleHeartClick = (id) => {
    if (!token) {
      setIsUserLoogedIn(false);
      setLoginPopupState(true);
      return;
    }

    if (liked) {
      setSelectedId(id);
      setShowConfirm(true);
    } else {
      addToWishlist(id);
    }
  };

  const addToWishlist = async (id) => {
    try {
      const response = await api.post(
        "/api/v1/wishlist",
        { property_id: id },
        {
          headers: { Authorization: token ? "Bearer " + token : "" },
        }
      );
      if (response.status === 201) setLiked(true);
      else if (response.status === 200) setLiked(false);
    } catch (error) {
      console.log("Wishlist error:", error);
    }
  };

  // 🆕 Confirm removal logic
  const confirmRemove = async () => {
    try {
      const response = await api.post(
        "/api/v1/wishlist",
        { property_id: selectedId },
        {
          headers: { Authorization: token ? "Bearer " + token : "" },
        }
      );
      if (response.status === 200) {
        setLiked(false);
      }
    } catch (error) {
      console.log("Wishlist removal error:", error);
    } finally {
      setShowConfirm(false);
      setSelectedId(null);
    }
  };

  // Determine rent display logic based on rental_type
  let rentDisplay = "";

  const currencySymbol =
    room.rent_currency === "USD"
      ? "$"
      : room.rent_currency === "INR"
      ? "₹"
      : room.rent_currency;

  if (room.rental_type === "entire_property") {
    rentDisplay = `${currencySymbol} ${room.rent_price} / ${room.payment_frequency}`;
  } else if (
    room.rental_type === "single_room" ||
    room.rental_type === "shared_room" ||
    room.rental_type === "multiple_rooms"
  ) {
    // Use the first room's rent details as representative
    const firstRoom = room.room_details?.[0];
    if (firstRoom) {
      rentDisplay = `${currencySymbol} ${firstRoom.rent_price} / ${firstRoom.payment_frequency}`;
    } else {
      rentDisplay = "Rent details unavailable";
    }
  } else {
    rentDisplay = "N/A";
  }

  return (
    <>
      <div className="flex flex-col xl:flex-row my-3 max-h-[601px] xl:max-h-[280px] bg-white rounded-xl max-w-[95%] xl:max-w-[1034px] overflow-hidden shadow-md relative">
        {/* Image section */}
        <div className="relative w-[100%] xl:w-[33%] rounded-t-[10px] xl:rounded-[0px] overflow-hidden">
          <img
            src="images/image1.png"
            alt="Rental"
            className="w-full h-[269px] md:max-h-[250px] lg:max-h-[280px] xl:h-[280px] object-cover"
          />
          {/* Slider dots */}
          <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex gap-1">
            <span className="w-1 h-1 bg-white rounded-full" />
            <span className="w-1 h-1 bg-gray-300 rounded-full" />
            <span className="w-1 h-1 bg-gray-300 rounded-full" />
            <span className="w-1 h-1 bg-gray-300 rounded-full" />
          </div>
          {/* Slider arrows */}
          <button className="absolute left-4 h-10 w-10 cursor-pointer hover:scale-104 transition-transform duration-300 transform hover:bg-[#000000de] top-1/2 -translate-y-1/2 bg-black/30 text-white flex items-center justify-center rounded-full">
            <FaAngleLeft />
          </button>
          <button className="absolute right-4 h-10 w-10 cursor-pointer hover:scale-104 transition-transform duration-300 transform hover:bg-[#000000de] top-1/2 -translate-y-1/2 bg-black/30 text-white flex items-center justify-center rounded-full">
            <FaAngleRight />
          </button>
        </div>

        {/* Content */}
        <div className="w-[100%] xl:w-[689px] my-2 flex flex-col justify-normal relative">
          {room.is_boosted && (
            <div className="absolute top-0 right-0 hidden xl:block bg-gradient-to-r from-yellow-400 to-orange-400 text-black text-xs px-4 py-2 rounded-bl-xl">
              Promoted
            </div>
          )}

          <h2 className="text-[1.12rem] font-semibold flex justify-between my-3 mx-4 lg:mx-6 text-gray-800">
            {room.title}
          </h2>
          <div className="text-xs font-semibold line-clamp-1 mx-4 lg:mx-6 text-gray-800">
            {room.overview}
          </div>

          <div className="text-[#333333] w-11/12 text-xs lg:mx-6 py-2 flex items-center">
            1.4 Min from City Center (
            <IoCarOutline size={18} className="ml-1" />
            13m.
            <IoIosBicycle size={18} className="ml-1" />
            22m.
            <IoIosWalk size={18} className="ml-1" />
            30m)
          </div>

          <div className="my-2 flex flex-row flex-wrap items-center lg:ml-4 h-[80px] line-clamp-2">
            {room?.amenities?.map((item, index) => {
              if (index > 5) {
                return null;
              }
              return (
                <span
                  key={index}
                  className="inline-flex items-center border px-3 py-1 lg:ml-2 rounded-full text-[0.75rem] border-gray-400"
                >
                  <FaBed className="text-lg text-[#EE436B] mr-2" />
                  {item}
                </span>
              );
            })}
          </div>

          <div className="text-[1rem] w-[93%] mx-4 mb-10 xl:mb-0 my-4 xl:my-0 text-gray-700 flex gap-x-3 gap-y-1 items-center justify-between">
            <div className="flex flex-row items-center pr-3">
              <div className="w-[50px] h-[50px] rounded-full bg-gray-400"></div>
              <BsPatchCheckFill
                color={"#0DA918"}
                size={15}
                className="-ml-2 mt-6 "
              />
              <div className="ml-2 flex flex-col">
                <a className="text-sm text-[#232E38]">Posted By:</a>
                <a className="text-[#232E38] font-semibold line-clamp-1">
                  {room.posted_by.name || "-"}
                </a>
              </div>
            </div>
            <span className="border-l text-xs pl-3 flex justify-center items-center h-[30px]">
              <p>
                <strong>{rentDisplay}</strong>
              </p>
              <br />
            </span>
            <span className="border-l pl-3 h-[30px]">
              <br />
            </span>

            {/* Heart + Button */}
            <span className="ml-2 hidden xl:block text-[2vh] text-[#F2222B] ">
              <FaHeart
                onClick={(e) => {
                  e.preventDefault();
                  handleHeartClick(room.id);
                }}
                color={liked ? "#EE436B" : "#ccc"}
                size={22}
                className="cursor-pointer transition duration-200 m-2"
              />
            </span>

            <Link
              href={`/rentalDetail/${room.id}`}
              className="ml-2 px-2 py-2 w-[26%] hidden xl:flex items-center justify-center bg-[#EE436B] text-white font-semibold text-[1rem] rounded-full hover:bg-[#e5386b] cursor-pointer hover:scale-104 transition-transform duration-300"
            >
              View Details
            </Link>
          </div>
        </div>
        <Link href={`/rentalDetail/${room.id}`}>
          <button className="w-[100%] py-3 md:py-2 text-[1rem] flex rounded-b-[20px] bg-[#f94680] xl:hidden justify-center items-center text-white font-semibold text-sm hover:bg-[#e5386b] transition">
            View Details
          </button>
        </Link>
      </div>

      <ConfirmWishlistRemove
        isOpen={showConfirm}
        onClose={() => {
          setShowConfirm(false);
          setSelectedId(null);
        }}
        onConfirm={confirmRemove}
      />
    </>
  );
};

export default MulitipleRooms;
