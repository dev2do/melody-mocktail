
"use client";
import React, { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";

// Separate array for tab names (headings)
const tabNames = [
  "Rooms Nearby Cities",
  "Others Metro Areas",
  "Rental Metro Areas",
  "Roommate Metro Areas",
  "University In New York Metro Area",
  "Nearby Rooms",
];

// Separate array for content arrays (each corresponds to a tab)
const tabContents = Array.from({ length: tabNames.length }, () =>
  Array.from({ length: 30 }, () => "Rooms for Rent in Sunnyside, NY")
);

export default function RoomsAndRoommates() {
  const [activeTab, setActiveTab] = useState(0);
  const [isToggleOpen, setIsToggleOpen] = useState(false);
  const tabsRef = useRef([]);
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });
  const [itemsToShow, setItemsToShow] = useState(10);

  useEffect(() => {
    const updateLayout = () => {
      if (typeof window !== "undefined") {
        setItemsToShow(window.innerWidth < 1025 ? 10 : 30);
      }

      if (tabsRef.current[activeTab]) {
        const activeTabEl = tabsRef.current[activeTab];
        setIndicatorStyle({
          left: activeTabEl.offsetLeft,
          width: activeTabEl.clientWidth,
        });
      }
    };

    updateLayout(); // Initial call
    window.addEventListener("resize", updateLayout);

    return () => window.removeEventListener("resize", updateLayout);
  }, [activeTab]);

  const toggleDropdown = () => {
    setIsToggleOpen(!isToggleOpen);
  };

  return (
    <div className="w-full p-5 flex flex-col items-center">
      <h1 className="w-full text-[1.5rem] lg:text-[2.25rem] font-bold text-center mb-4">
        Roommates & Rooms for Rent in Popular Locations
      </h1>

      {/* Mobile & Tablet Version - Toggle for Tab Names */}
      <div className="block xl:hidden w-full">
        <button
          onClick={toggleDropdown}
          className="w-[70%] mx-auto my-4 px-6 cursor-pointer py-2 text-[2vh] font-semibold text-[#3C0508] border-2 border-pink-500 rounded-4xl flex justify-between items-center">
          Rooms Nearby Citys
          <ChevronDown className={`text-[#232E38] transition-transform ${isToggleOpen ? 'rotate-180' : ''}`} />
        </button>

        {isToggleOpen && (
          <div className="mt-2 px-4 space-y-2 bg-gray-100 rounded-md p-2">
            {tabNames.map((name, index) => (
              <p
                key={index}
                className="text-gray-700 text-[1.31rem] px-2 py-1 cursor-pointer hover:bg-pink-100 rounded"
                onClick={() => {
                  setActiveTab(index);
                  setIsToggleOpen(false);
                }}>
                {name}
              </p>
            ))}
          </div>
        )}
      </div>

      {/* Desktop Version - Normal Tabs with Pink Indicator */}
      <div className="hidden xl:block w-[90%] relative">
        <div className="flex items-center justify-center gap-2 mb-4 border-b-1 border-gray-300 relative">
          {tabNames.map((name, index) => (
            <button
              key={index}
              ref={(el) => (tabsRef.current[index] = el)}
              className={`py-2 px-4 text-center text-[2.5vh] cursor-pointer font-semibold transition-colors duration-300 whitespace-nowrap ${
                activeTab === index ? "text-black" : "text-bold"
              }`}
              onClick={() => setActiveTab(index)}>
              {name}
            </button>
          ))}
          <div
            className="absolute bottom-0 h-0.5 bg-pink-500 transition-all duration-300"
            style={{ left: indicatorStyle.left, width: indicatorStyle.width }}
          />
        </div>
      </div>

      {/* Content Display (Always visible) */}
      <div className="grid w-[100%] xl:w-[90%] grid-cols-1 xl:grid-cols-3 gap-4 mt-4">
        {tabContents[activeTab].slice(0, itemsToShow).map((item, index) => (
          <p key={index} className="text-gray-700 text-center text-[2.5vh]">
            {item}
          </p>
        ))}
      </div>
    </div>
  );
}
