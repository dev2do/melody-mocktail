"use client";

import React, { useState } from "react";
import { IoSwapHorizontalSharp } from "react-icons/io5";
import { IoIosClose, IoIosArrowDown } from "react-icons/io";
import { FaSearch, FaSave, FaListUl } from "react-icons/fa";
import { PiAirplaneTilt } from "react-icons/pi";
import { VscClearAll } from "react-icons/vsc";
import { LuCalendarDays } from "react-icons/lu";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { GiSettingsKnobs } from "react-icons/gi";
import { useTravelCompanionStore } from "@/store/useTravelCompanionStore";
import MobileTravelCompanionFilterUI from "./MobileTravelCompanionFilterUI"; // 🆕
import AirportSelect from "./AirportSelect";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

function formatDate(date) {
  if (!date) return "Select Date";
  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default function TravelCompanionFilterBar() {
  const [showMobileFilter, setShowMobileFilter] = useState(false); // 🆕 toggle

  const {
    selectedGender,
    selectedAge,
    fromDate,
    toDate,
    openPicker,
    setSelectedGender,
    setSelectedAge,
    setFromDate,
    setToDate,
    setOpenPicker,
    clearAll,
    fromAirport,
    toAirport,
    setFromAirport,
    setToAirport,
  } = useTravelCompanionStore();

  const renderTag = (label, clearFunc) => (
    <span className="bg-[#EE436B1A] text-[#000000] px-3 py-2 rounded-full text-xs flex items-center">
      {label}
      <IoIosClose
        className="ml-1 cursor-pointer h-[24px] w-[24px] text-[#BA0F17]"
        onClick={clearFunc}
      />
    </span>
  );

  return (
    <>
      {/* 🆕 Mobile Filter Overlay */}
      <div
        className={
          showMobileFilter
            ? "bg-white mt-[12vh] xl:mt-[18vh]"
            : "mt-[13vh] xl:mt-[20vh]"
        }
      >
        {showMobileFilter && (
          <MobileTravelCompanionFilterUI
            onClose={() => setShowMobileFilter(false)}
          />
        )}
      </div>

      {/* Filter Bar */}
      <div className="flex   flex-wrap items-center xl:justify-between gap-2 p-4 ">
        {!showMobileFilter && (
          <Button
            variant="outline"
            className="xl:hidden text-sm py-2"
            onClick={() => setShowMobileFilter(true)}
          >
            <GiSettingsKnobs className="rotate-90" size={30} />
          </Button>
        )}
        <div className="xl:flex gap-3 flex-wrap items-center hidden">
          {/* 🆕 Mobile Filter Toggle Button */}

          {/* From / To Airport Inputs */}
          <div className="border border-gray-300 flex gap-2 items-center text-sm px-4 rounded-full w-[130px] xl:w-auto">
            <PiAirplaneTilt className=" text-xl xl:text-2xl" />
            <AirportSelect
              placeholder=" From "
              selected={fromAirport}
              onSelect={setFromAirport}
            />
          </div>

          <div
            className="w-[50px] h-[30px] rounded-full border border-gray-300 flex items-center justify-center cursor-pointer"
            onClick={() => {
              const temp = fromAirport;
              setFromAirport(toAirport);
              setToAirport(temp);
            }}
          >
            <IoSwapHorizontalSharp className="text-[#525252] w-[24px] h-[24px]" />
          </div>

          <div className="border border-gray-300 flex gap-2 items-center text-sm px-4 rounded-full w-[130px] xl:w-auto">
            <PiAirplaneTilt className=" text-xl xl:text-2xl" />
            <AirportSelect
              placeholder=" To "
              selected={toAirport}
              onSelect={setToAirport}
            />
          </div>

          {["from", "to"].map((type) => (
            <div key={type} className="relative">
              <div
                className="border border-gray-300 flex gap-2 items-center text-[#00000066] text-sm px-4 py-2 rounded-full xl:w-auto"
                onClick={() => setOpenPicker(openPicker === type ? null : type)}
              >
                <LuCalendarDays />
                {formatDate(type === "from" ? fromDate : toDate)}
              </div>
              {openPicker === type && (
                <div className="absolute top-14 z-10 bg-white shadow-xl rounded-xl p-4">
                  <DayPicker
                    mode="single"
                    selected={type === "from" ? fromDate : toDate}
                    onSelect={(date) => {
                      type === "from" ? setFromDate(date) : setToDate(date);
                      setOpenPicker(null);
                    }}
                  />
                </div>
              )}
            </div>
          ))}

          {/* Gender Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="border border-gray-300 text-sm px-4 py-2 rounded-full w-[140px] justify-between text-[#00000066] font-normal"
              >
                {selectedGender || "Gender"}{" "}
                <IoIosArrowDown className="ml-2 text-black h-[16px] w-[16px]" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {["Male", "Female", "Other"].map((g) => (
                <DropdownMenuItem
                  key={g}
                  onSelect={() => setSelectedGender(g)}
                  className="text-sm"
                >
                  {g}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Age Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="border border-gray-300 text-sm px-4 py-2 rounded-full w-[140px] justify-between text-[#00000066] font-normal"
              >
                {selectedAge || "Age"}{" "}
                <IoIosArrowDown className="ml-2 text-black h-[16px] w-[16px]" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {["18+", "30+"].map((age) => (
                <DropdownMenuItem
                  key={age}
                  onSelect={() => setSelectedAge(age)}
                  className="text-sm"
                >
                  {age}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Right Buttons */}
        <div className="hidden xl:flex gap-3 items-center">
          <button className="flex items-center gap-2 border border-gray-300 px-4 py-2 w-auto rounded-full text-sm">
            <FaSave className="text-gray-500" /> Save Search
          </button>
          <button className="flex items-center gap-2 border border-gray-300 px-4 py-2 w-auto rounded-full text-sm">
            <FaListUl className="text-gray-500" /> Search List
          </button>
        </div>
      </div>

      {/* Tags Section */}
      {(selectedGender ||
        selectedAge ||
        fromDate ||
        toDate ||
        fromAirport ||
        toAirport) && (
        <div className="xl:flex items-center gap-3 ml-4 mb-4 cursor-pointer flex-wrap hidden">
          {selectedGender &&
            renderTag(selectedGender, () => setSelectedGender(""))}
          {selectedAge && renderTag(selectedAge, () => setSelectedAge(""))}
          {fromDate &&
            renderTag(`From: ${formatDate(fromDate)}`, () => setFromDate(null))}
          {toDate &&
            renderTag(`To: ${formatDate(toDate)}`, () => setToDate(null))}
          {fromAirport &&
            renderTag(
              `From: ${fromAirport.city} (${fromAirport.airport_code})`,
              () => setFromAirport(null)
            )}
          {toAirport &&
            renderTag(`To: ${toAirport.city} (${toAirport.airport_code})`, () =>
              setToAirport(null)
            )}

          {/* Clear All */}
          <span
            className="text-[#525252] border border-[#DDDDDD] gap-2 text-sm flex items-center px-3 py-2 rounded-full"
            onClick={clearAll}
          >
            <VscClearAll /> Clear All
          </span>
        </div>
      )}
    </>
  );
}
