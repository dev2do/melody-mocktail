"use client";

import React, { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import {
  Plane,
  Handshake,
  Share2,
  CheckCircle,
  Calendar1,
  Users,
  Luggage,
  TicketsPlane
} from "lucide-react";
import WishlistHandler from "@/components/common/WishlistHandler";
import Cookies from "js-cookie";
import api from "@/lib/axios";
import { FaArrowRightLong } from "react-icons/fa6";
import TravelCompanionRecommended from "./TravelCompanionRecommended";
import ContactTravelerDialog from "./ContactTravelerDialog";
import { CiCalendarDate } from "react-icons/ci";

const DetailPage = () => {
  const { id } = useParams();
  const [companion, setCompanion] = useState(null);
  const [isContactDialogOpen, setIsContactDialogOpen] = useState(false);


  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const token = Cookies.get("userToken");
        const res = await api.get(
          `/api/v1/travel-companion/detail/${id}`,
          {
            headers: {
              Authorization: token ? `Bearer ${token}` : "",
            },
          }
        );
        setCompanion(res.data?.data?.travelCompanion);
      } catch (error) {
        console.error("Error fetching companion:", error);
      }
    };
    if (id) fetchDetails();
  }, [id]);

  if (!companion) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">
            Loading travel companion details...
          </p>
        </div>
      </div>
    );
  }

  const {
    passenger_name,
    age,
    gender,
    is_boosted,
    from,
    to,
    airline_name,
    flexible_airline,
    is_ticket_booked,
    companion_preferences,
    posted_by,
    is_wishlisted,
  } = companion;

  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <>
    <div
  
      className="min-h-screen mt-[2vh] md:mt-[10vh] xl:mt-[10vh] realtive bg-gradient-to-br from-background to-secondary/20 pt-20 px-4"
    >
      <div className="flex flex-col  lg:flex-row w-full mx-auto py-4 gap-6">
        {/* Left Section */}
        <div
          
          className="w-full lg:w-[65%] bg-card p-3 space-y-6"
        >
          {/* Header */}
          <div
          
            className="flex flex-col sm:flex-row justify-between items-start sm:items-center w-[80%] xl:w-[100%]"
          >
            <div className="mb-4 sm:mb-0">
              <h1 className="text-xl sm:text-2xl font-bold text-foreground mb-2">
                Looking for a Travel Companion
              </h1>
             
            </div>
          </div>

          {/* Passenger Info */}
          <div
           
            className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-secondary/50 rounded-lg"
          >
            <div className="flex items-center gap-3 mb-3 sm:mb-0">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-lg font-semibold text-foreground">
                  {passenger_name}, {age} ({gender?.[0]?.toUpperCase()})
                </p>
              </div>
            </div>
           
          </div>

          {/* Flight Route */}
          <div className="space-y-3">
            <div className="relative py-6">
              <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
                <div className="text-center bg-primary/10 p-4 rounded-lg w-full md:w-auto">
                  <p className="text-2xl font-bold text-foreground">
                    {from?.airport_code}
                  </p>
                  <p className="text-sm text-muted-foreground font-medium">
                    {from?.airport_name}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {from?.city}
                  </p>
                  <p className="text-xs text-primary font-medium mt-2">
                    {formatDate(from?.date)} {from?.time && `• ${from.time}`}
                  </p>
                </div>

                <div className=" top-1/2 left-0 transform -translate-y-1/2">
                  <FaArrowRightLong className="w-6 text-center h-6 text-primary" />
                </div>

                <div className="text-center bg-primary/10 p-4 rounded-lg w-full md:w-auto">
                  <p className="text-2xl font-bold text-foreground">
                    {to?.airport_code}
                  </p>
                  <p className="text-sm text-muted-foreground font-medium">
                    {to?.airport_name}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {to?.city}
                  </p>
                  <p className="text-xs text-primary font-medium mt-2">
                    {formatDate(to?.date)} {to?.time && `• ${to.time}`}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  Icon: Calendar1,
                  label: "Flexible Date",
                  value: from?.flexible_date,
                },
                {
                  Icon: Plane,
                  label: "Flexible Airline",
                  value: flexible_airline,
                },
                {
                  Icon: TicketsPlane,
                  label: "Ticket Booked",
                  value: is_ticket_booked,
                },
              ].map(({ Icon, label, value }, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 p-3 bg-secondary/30 rounded-lg"
                >
                  <Icon className="w-5 h-5 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">{label}</p>
                    <p className="font-medium">{value ? "Yes" : "No"}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {airline_name && (
            <div
              
              className="p-4 bg-accent/50 rounded-lg"
            >
              <p className="text-sm text-muted-foreground mb-1">
                Preferred Airline
              </p>
              <p className="font-semibold text-foreground">{airline_name}</p>
            </div>
          )}

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
            
              Companion Preferences
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { key: "share_luggage", label: "Share Luggage", icon: Luggage },
                {
                  key: "elderly_assistance",
                  label: "Elderly Assistance",
                  icon: Handshake,
                },
                {
                  key: "general_companionship",
                  label: "General Companionship",
                  icon: Users,
                },
                {
                  key: "checkin_transit_help",
                  label: "Check‑in / Transit Help",
                  icon: CheckCircle,
                },
              ].map(({ key, label, icon: Icon }) => (
                <div
                  key={key}
                  className="flex items-center gap-3 p-3 bg-secondary/30 rounded-lg"
                >
                  <Icon className="w-5 h-5 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">{label}</p>
                    <p className="font-medium">
                      {companion_preferences?.[key] ? "Yes" : "No"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
          
            className="p-6 bg-primary/5 rounded-xl border border-primary/20"
          >
            <h3 className="text-lg font-semibold text‑foreground mb-4">
              Preferred Companion
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Age Group:</span>
                <span className="font-medium">
                  {companion_preferences?.preferred_age_group || "Any"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Gender:</span>
                <span className="font-medium">
                  {companion_preferences?.preferred_gender || "Any"}
                </span>
              </div>
              {companion_preferences?.notes && (
                <div>
                  <span className="text-muted‑foreground">Notes:</span>
                  <p className="mt-1 text-sm">{companion_preferences.notes}</p>
                </div>
              )}
            </div>
          </div>

          <div
            
            className="pt-6 border-t border-border"
          >
            <p className="text-sm text-muted-foreground mb-2">Posted by:</p>
            <div className="w-[100%] flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <Users className="w-4 h-4 text-primary" />
                </div>
                <p className="font-medium text-foreground">
                  {posted_by?.name || "Not Defined"}
                  {posted_by?.user_status === "verified" && (
                    <CheckCircle className="w-4 h-4 text-green-500 inline ml-1" />
                  )}
                </p>
              </div>
              <div>
                <button 
                  onClick={() => setIsContactDialogOpen(true)}
                  className="w-full bg-[#EE436B] text-primary-foreground py-3 px-3 cursor-pointer rounded-lg font-medium  transition-colors hover:bg-[#d63c61]"
                >
                  Contact Traveler
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div
        
          className="w-full lg:w-[35%] bg-card p-3  text-center"
        >
          <div className="h-[100%] w-[100%] bg-gray-300"></div>
         
        </div>
      </div>

      <div className="flex items-center top-[14vh] md:top-[20vh] xl:top-[25vh] left-[80vw] xl:left-[58vw] absolute gap-3">
        <button className="w-[40px] h-[30px] border border-[#5B5B5B] text-[#EE436B] flex cursor-pointer items-center justify-center rounded-[15px]">
          <WishlistHandler
            idKey="travelCompanion_id"
            idValue={id}
            initialLiked={is_wishlisted || false}
          />
        </button>
        <button className="w-[40px] h-[30px] border-1 border-[#5B5B5B] flex items-center justify-center rounded-[15px] text-[#EE436B]">
          <Share2 className="w-4 h-4" />
        </button>
      </div>
    </div>
    <TravelCompanionRecommended/>
    
    <ContactTravelerDialog
      open={isContactDialogOpen}
      onOpenChange={setIsContactDialogOpen}
      companionId={id}
      travelerName={passenger_name}
    />
    
    </>
  );
};

export default DetailPage;
