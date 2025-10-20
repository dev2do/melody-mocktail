"use client";

import React from "react";
import {
  Plane,
  Handshake,
  CheckCircle,
  Calendar1,
  Users,
  Luggage,
  TicketsPlane,
  User,
  FileText,
} from "lucide-react";
import WishlistComponent from "@/components/wishlist-new/wishlist"; // 👈 NEW: Import for wishlist functionality (replaces WishlistHandler)
import ShareIcon from "@/components/share/share-icon.js";
import ContactTravelerCTA from "@/components/CTA/travel/contact-traveler-cta";
import { FaArrowRightLong } from "react-icons/fa6";
import DetailSection from "@/components/ui/detail-section";
import DetailInfoCard from "@/components/ui/detail-info-card";

const TravelCompanionSeekingDetailCard = ({
  transformedData,
  companionSeekingId,
  isRequestSent = false,
  status = null,
  apiResponse,
  dashboard = false,
  onWishlistToggle = () => {}, 
}) => {

  if (!transformedData) {
    return null; 
  }


  const {
    travelerName,
    age,
    gender,
    from,
    to,
    airlineName,
    flexibleAirline,
    isTicketBooked,
    companionPreferences,
    postedBy,
    isWishlisted,
    shareUrl,
    title,
    user_id,
  } = transformedData;

  const iconClasses = "size-8 p-3.5";
  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const verified =
    apiResponse?.data?.travelCompanion?.posted_by?.idvStatus === "verified"; 

  
  const handleWishlistSuccess = () => {
    onWishlistToggle(); 
    console.log(
      "Wishlist success in TravelCompanionSeekingDetailCard - calling parent callback"
    );
  };

  return (
    <>
      <article className="bg-white rounded-lg overflow-hidden w-full min-h-[400px]">
        {/* Header Section */}
        <div className="p-2 border-b border-gray-100">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h1 className="text-[1rem] sm:text-[1.125rem] font-semibold text-gray-900 mb-2 leading-tight">
                {title}
              </h1>
              <div className="flex items-center gap-2 text-gray-600">
                <Plane className="h-4 w-4 flex-shrink-0" />
                <span className="text-[0.8125rem] truncate">
                  {from?.city} → {to?.city}
                </span>
              </div>
            </div>

            {/* Action buttons */}

            {!dashboard && (
              <div className="flex gap-2 self-start">
                <ShareIcon
                  shareUrl={shareUrl}
                  title={title}
                  className={iconClasses}
                />
      
                <WishlistComponent
                  id={companionSeekingId}
                  itemType="travelCompanion_id"
                  isWishlisted={isWishlisted}
                  title={title}
                  size="large"
                  className={iconClasses}
                  onSuccess={handleWishlistSuccess}
                  postOwnerId={user_id}
                />
              </div>
            )}
          </div>
        </div>


        <div className="flex flex-row">
          {/* Information Section - 30% */}
          <div className="p-2 border-b border-gray-100 w-[30%] flex flex-col">
            <h2 className="text-[0.875rem] font-semibold text-gray-900 mb-2">
              Information
            </h2>
            <div className="flex-1 flex items-center">
              <div className="bg-white rounded-lg p-2 border border-gray-200 transition-all duration-300 ease-in-out hover:bg-gradient-to-r hover:from-pink-0 hover:to-pink-100 cursor-pointer h-full justify-center flex flex-col w-full">
                <div className="min-w-0">
                  <p className="text-[0.7rem] font-medium text-gray-500 mb-0.5">
                    Name & Age
                  </p>
                  <p className="text-[0.75rem] font-semibold text-gray-900">
                    {travelerName}, {age} ({gender?.[0]?.toUpperCase()})
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Route Section - 70% */}
          <div className="p-2 border-b border-gray-100 w-[70%]">
            <h2 className="text-[0.875rem] font-semibold text-gray-900 mb-2">
              Route
            </h2>
            <div className="flex justify-between items-center gap-3">
              {/* Origin */}
              <div className="text-center p-2 rounded-lg border border-gray-200 flex flex-col justify-center min-h-[80px] flex-1">
                <p className="text-[0.875rem] font-bold text-gray-900">
                  {from?.airport_code}
                </p>
                <p className="text-[0.625rem] text-gray-500 font-medium">
                  {from?.airport_name}
                </p>
                <p className="text-[0.5625rem] text-gray-500 mt-1">
                  {from?.city}
                </p>
                <p className="text-[0.5625rem] text-[#EE436B] font-medium mt-1">
                  {formatDate(from?.date)} {from?.time && `• ${from.time}`}
                </p>
              </div>

              {/* Arrow */}
              <div className="flex justify-center mx-2">
                <FaArrowRightLong className="w-4 h-4 text-[#EE436B]" />
              </div>

              {/* Destination */}
              <div className="text-center p-2 rounded-lg border border-gray-200 flex flex-col justify-center min-h-[80px] flex-1">
                <p className="text-[0.875rem] font-bold text-gray-900">
                  {to?.airport_code}
                </p>
                <p className="text-[0.625rem] text-gray-500 font-medium">
                  {to?.airport_name}
                </p>
                <p className="text-[0.5625rem] text-gray-500 mt-1">
                  {to?.city}
                </p>
                <p className="text-[0.5625rem] text-[#EE436B] font-medium mt-1">
                  {formatDate(to?.date)} {to?.time && `• ${to.time}`}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: Travel Preferences - 100% width */}
        <DetailSection
          title="Travel Preferences"
          gridClassName="mb-4"
          items={[
            {
              key: "flexible_date",
              label: "Flexible Date",
              icon: Calendar1,
              value: from?.flexible_date,
            },
            {
              key: "flexible_airline",
              label: "Flexible Airline",
              icon: Plane,
              value: flexibleAirline,
            },
            {
              key: "ticket_booked",
              label: "Ticket Booked",
              icon: TicketsPlane,
              value: isTicketBooked,
            },
            ...(airlineName
              ? [
                  {
                    key: "preferred_airline",
                    label: "Preferred Airline",
                    icon: Plane,
                    value: airlineName,
                    isText: true,
                  },
                ]
              : []),
          ]}
        />

        {/* Row 3: Companion Preferences - 100% width */}
        <DetailSection
          title="Companion Preferences"
          items={[
            {
              key: "share_luggage",
              label: "Share Luggage",
              icon: Luggage,
              value: companionPreferences?.share_luggage,
            },
            {
              key: "elderly_assistance",
              label: "Elderly Assistance",
              icon: Handshake,
              value: companionPreferences?.elderly_assistance,
            },
            {
              key: "general_companionship",
              label: "General Companionship",
              icon: Users,
              value: companionPreferences?.general_companionship,
            },
            {
              key: "checkin_transit_help",
              label: "Check-in / Transit Help",
              icon: CheckCircle,
              value: companionPreferences?.checkin_transit_help,
            },
          ]}
        />

        {/* Row 4: Preferred Companion - 100% width */}
        <div className="p-2 border-b border-gray-100 w-full">
          <h2 className="text-[0.875rem] font-semibold text-gray-900 mb-2">
            Preferred Companion
          </h2>
          <div className="grid grid-cols-4 gap-3 w-full mb-4">
            {/* Age Group - 1 column */}
            <DetailInfoCard
              icon={User}
              label="Age Group"
              value={companionPreferences?.preferred_age_group || "Any"}
              isText={true}
            />

            {/* Gender - 1 column */}
            <DetailInfoCard
              icon={Users}
              label="Gender"
              value={companionPreferences?.preferred_gender || "Any"}
              isText={true}
            />

            {/* Notes - remaining 2 columns */}
            {companionPreferences?.notes && (
              <div className="col-span-2">
                <DetailInfoCard
                  icon={FileText}
                  label="Notes"
                  value={companionPreferences.notes}
                  isText={true}
                />
              </div>
            )}
          </div>
        </div>

        {!dashboard && (
          <div className="p-2 border-b border-gray-100 px-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                  <User className="h-5 w-5 text-gray-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-[0.6875rem] text-gray-500">Posted By:</p>
                  <div className="flex items-center gap-1">
                    <p className="text-[0.75rem] font-medium text-gray-900 truncate">
                      {postedBy || "Anonymous"}
                    </p>

                    {verified && (
                      <CheckCircle className="h-4 w-4 text-emerald-500" />
                    )}
                  </div>
                </div>
              </div>

              <ContactTravelerCTA
                companionId={companionSeekingId}
                travelerName={travelerName}
                className="w-full sm:w-auto"
                disabled={isRequestSent}
                size="lg"
                status={status}
                currentStatus={transformedData.status}
              />
            </div>
          </div>
        )}
      </article>
    </>
  );
};

export default TravelCompanionSeekingDetailCard;
