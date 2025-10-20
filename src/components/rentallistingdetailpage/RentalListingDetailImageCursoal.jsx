"use client";
import React, { useState,useEffect } from "react";
import { IoCarOutline } from "react-icons/io5";
import { IoIosBicycle, IoIosWalk } from "react-icons/io";
import { SlShare } from "react-icons/sl";
import { FaHeart } from "react-icons/fa";
import { MdVilla } from "react-icons/md";
import { FaRegHeart } from "react-icons/fa";
import Cookies from "js-cookie";
import { useAuthStore } from "@/store/useAuthStore";
import ConfirmWishlistRemove from "../Wishlist/ConfirmWishlistRemove"; 
import api from '@/lib/axios';  // Import the centralized API instance

// Dummy image array
const allImages = [
  "../images/image4.png",
  "../images/image2.png",
  "../images/image3.png",
  "../images/image4.png",
  "../images/image5.png",
  "../images/image6.png",
  "../images/image2.png",
  "../images/image3.png",
  "../images/image4.png",
  "../images/image5.png",
];

export default function RentalListingDetailImageCursol({
  property,
  multipleroominfo,
  entierproperty,
  singleroom,
  shearedRoom,
}) {
  const visibleImages = allImages.slice(0, 4);
  const remainingImages = allImages.slice(4);
  const [showPopup, setShowPopup] = useState(false);
  const [selectedPopupImage, setSelectedPopupImage] = useState(
    remainingImages[0]
  );

 const [liked, setLiked] = useState(property?.is_wishlisted || false);

useEffect(() => {
  setLiked(property?.is_wishlisted || false);
}, [property?.is_wishlisted]);

   const [showConfirm, setShowConfirm] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
  const token = Cookies.get("userToken");

  const {
    setLoginPopupState,
    setIsUserLoogedIn,
  } = useAuthStore();
 // Modified handleHeartClick to handle removal confirmation
  const handleHeartClick = (id) => {
    if (!token) {
      setIsUserLoogedIn(false);
      setLoginPopupState(true);
      return;
    }

    if (liked) {
      // Show confirmation modal before removal
      setSelectedId(id);
      setShowConfirm(true);
    } else {
      addToWishlist(id);
    }
  };

  const addToWishlist = async (id) => {
    try {
      const data = {
        property_id: id,
      };

      const response = await api.post('/api/v1/wishlist', data);

      if (response.status === 201) {
        setLiked(true);
      } else if (response.status === 200) {
        setLiked(false);
      }
    } catch (error) {
      console.log("Wishlist error:", error);
    }
  };

  // Confirm removal handler called from modal
  const confirmRemove = async () => {
    if (!selectedId) return;

    try {
      const data = {
        property_id: selectedId,
      };

      const response = await api.post('/api/v1/wishlist', data);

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

  const rentalTypeData = {
    single_room: singleroom,
    entire_property: entierproperty,
    shared_room: shearedRoom,
    multiple_rooms: multipleroominfo,
  };

  const selectedList = rentalTypeData[property?.rental_type] || [];

  const lastItem =
    selectedList.length > 0 ? selectedList[selectedList.length - 1] : null;

  return (
    <>
      <div className="flex flex-col items-center max-w-[1920px]  w-full xl:max-h-[699px] bg-[#EE436B08] border-t border-t-gray-300">
        {/* Top Bar */}
        <div className="w-full my-4 h-[40px] flex">
          <div
            className={`w-full xl:w-[90%] flex items-center mx-auto p-3 gap-3 ${
              property?.rental_type === "multiple_rooms"
                ? "justify-end"
                : "justify-between"
            }`}
          >
            {property?.rental_type !== "multiple_rooms" && (
              <div className="flex">
                <p>
                  <span className="text-[#EE436B]">Available from :</span>{" "}
                  {lastItem?.value || "10-1-2025"}
                </p>
              </div>
            )}

            <div className="flex gap-2 cursor-pointer">
              <p className="w-[40px] h-[30px] border-1 border-[#5B5B5B] flex items-center justify-center rounded-[15px] text-[#EE436B]">
                <SlShare />
              </p>
              
 <p
                 className="w-[40px] h-[30px] border-1 border-[#5B5B5B] flex cursor-pointer items-center justify-center rounded-[15px] text-[#EE436B]"
                 onClick={() => handleHeartClick(property.id)}
               >
                 {liked ? <FaHeart color="#EE436B" /> : <FaRegHeart />}
               
              </p>
            </div>
          </div>
        </div>

        {/* Image and Details */}
        <div className="max-w-[1720px] w-full xl:w-[90%] h-[100%] items-center justify-center max-h-[587px]">
          <div className="w-full h-[90%] flex">
            {/* Main Image */}
            <div className="w-full xl:w-[50%] h-[30vh] xl:h-full flex xl:p-1.5 justify-center items-center">
              <div className="w-full h-full xl:rounded-[10px] ">
                <img
                  src={allImages[5]}
                  alt="Main Rental"
                  className="w-full h-full object-cover rounded-[5px]"
                />
              </div>
            </div>

            {/* Thumbnail Grid */}
            <div className="w-[50%] h-full hidden xl:grid grid-cols-2 grid-rows-2 gap-3 p-1.5">
              {visibleImages.map((img, idx) => {
                if (idx === 3 && remainingImages.length > 0) {
                  return (
                    <div
                      key={idx}
                      className="w-full h-full relative cursor-pointer  rounded-[10px]"
                      onClick={() => setShowPopup(true)}
                    >
                      <img
                        src={img}
                        alt={`Thumbnail ${idx + 1}`}
                        className="bg-green-300 w-full h-full object-cover rounded-[10px]"
                      />
                      <div className="absolute top-0 left-0 w-full h-full bg-black/60 rounded-[10px] flex items-center justify-center text-white text-2xl font-bold">
                        +{remainingImages.length}
                      </div>
                    </div>
                  );
                }
                return (
                  <div key={idx} className="w-full h-full  rounded-[5px]">
                    <img
                      src={img}
                      alt={`Thumbnail ${idx + 1}`}
                      className=" w-full h-full object-cover rounded-[5px]"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Description */}
          <div className="w-full px-1.5 flex flex-col xl:flex-row">
            <div className="flex flex-col mx-auto w-full xl:w-[50%]">
              <div className="flex items-center gap-3">
                <h1 className="text-base font-medium line-clamp-3 w-[60%] text-black xl:text-[1.5rem] my-3 xl:my-0">
                  {property?.title}
                </h1>
                <div className="w-px h-[1.5rem] bg-gray-500" />
                <h1 className="text-sm xl:text-base text-black flex items-center justify-center gap-2">
                  <MdVilla className=" text-xl" />
                  {property?.property_type}
                </h1>
                <div className="w-px h-[1.5rem] bg-gray-500" />
              </div>

              <div className="flex flex-col xl:flex-row xl:items-center xl:gap-7 xl:text-sm text-sm text-[#5B5B5B]">
                <p>
                    {property?.address?.house_no},{" "}{property?.address?.address_details}
                  {property?.address?.street}, {property?.address?.city},{" "}
                  {property?.address?.state},{" "} {property?.address?.country}, {" "}{property?.address?.zip_code}
                </p>
                <div className=" text-[#5B5B5B] flex-wrap text-xs py-2 flex items-center">
                  Commute from City Center: (
                  <IoCarOutline size={18} className="ml-1" />
                  {property?.travel_info?.driving?.duration || "N/A"}
                  <IoIosBicycle size={18} className="ml-1 " />
                  {property?.travel_info?.bicycling?.duration || "N/A"}
                  <IoIosWalk size={18} className="ml-1 " />
                  {property?.travel_info?.walking?.duration || "N/A"})
                </div>
              </div>
            </div>

            {/* multipleroominfo */}
            <div className="flex  w-full xl:w-[50%] mt-5 xl:mt-1.5 justify-between">
              <div className="w-full xl:w-[90%] gap-4 flex flex-wrap xl:justify-between">
                {(property?.rental_type === "multiple_rooms"
                  ? selectedList
                  : selectedList.slice(0, -1)
                ).map((item, index) => (
                  <div
                    key={index}
                    className="h-[30px] px-2 py-1 rounded-[5px] justify-center cursor-pointer items-center border-1 text-sm bg-white xl:line-clamp-1"
                  >
                    <span className="font-bold text-sm mr-2">{item.value}</span>
                    {item.label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Popup Modal */}
      {showPopup && (
        <div
          className="fixed top-0 left-0 w-full h-full bg-[#000000af] z-50 flex items-center justify-center"
          onClick={() => setShowPopup(false)}
        >
          <div
            className="w-[80vw] h-[80vh] bg-white rounded-[5px] overflow-hidden flex"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Left: Remaining thumbnails */}
            <div className="w-[35%] bg-gray-100 p-4 overflow-y-auto flex justify-center items-center">
              <div className="grid grid-cols-2 gap-4">
                {remainingImages.map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    alt={`Popup Thumb ${idx + 1}`}
                    className="w-[30vw] h-[20vh] object-cover rounded-[5px] cursor-pointer"
                    onClick={() => setSelectedPopupImage(img)}
                  />
                ))}
              </div>
            </div>

            {/* Right: Selected Image */}
            <div className="w-[65%] bg-white flex items-center justify-center p-4">
              <img
                src={selectedPopupImage}
                alt="Selected Large"
                className="w-[80%] h-[90%] object-contain rounded-[5px]"
              />
            </div>
          </div>

          {/* Close button */}
          <button
            className="absolute top-4 right-4 text-white text-3xl font-bold"
            onClick={() => setShowPopup(false)}
          >
            &times;
          </button>
        </div>
        
      )}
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
}
