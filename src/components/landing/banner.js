"use client";
import React, { useState } from "react";
import {
  Marquee,
  MarqueeContent,
  MarqueeItem,
} from "@/components/ui/shadcn-io/marquee";
import { MoveUpRight } from "lucide-react";
import AdvertisePopup from "./AdvertisePopup";

const Banner = () => {
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const bannerData = [
    {
      text: "Edumocktail : Practical Cyber Security Workshop",
      link: "https://www.edumocktail.com/webinar",
      isExternal: true,
    },
    {
      text: "Advertise on Melodymocktail",
      isAdvertise: true,
    },
  ];

  const handleAdvertiseClick = (e) => {
    e.preventDefault();

    setIsPopupOpen(true);
  };

  const handleClosePopup = () => {
    setIsPopupOpen(false);
  };

  return (
    <>
      <div className="w-full bg-gradient-to-r from-[#0D0047] via-[#250046] to-[#450038] text-white overflow-hidden">
        <div className="flex h-6 md:h-7 items-center text-[10px] sm:text-[11px]  px-2 sm:px-0">
          <Marquee className="w-full">
            <MarqueeContent speed={40}>
              {bannerData.map((item, index) => (
                <MarqueeItem key={index}>
                  {item.isAdvertise ? (
                    <span
                      onClick={handleAdvertiseClick}
                      className="hover:text-gray-200 transition-colors cursor-pointer whitespace-nowrap mx-6 sm:mx-8 flex items-center gap-1 sm:gap-2"
                    >
                      {item.text}
                      <MoveUpRight size={12} />
                    </span>
                  ) : (
                    <a
                      href={item.link}
                      target={item.isExternal ? "_blank" : "_self"}
                      rel={item.isExternal ? "noopener noreferrer" : undefined}
                      className="hover:text-gray-200 transition-colors cursor-pointer whitespace-nowrap mx-6 sm:mx-8 flex items-center gap-1 sm:gap-2"
                    >
                      {item.text}
                      <MoveUpRight size={12} />
                    </a>
                  )}
                </MarqueeItem>
              ))}
            </MarqueeContent>
          </Marquee>
        </div>
      </div>

      <AdvertisePopup isOpen={isPopupOpen} onClose={handleClosePopup} />
    </>
  );
};

export default Banner;
