"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { IoIosClose } from "react-icons/io";
import { GiSettingsKnobs } from "react-icons/gi";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";

import { useTravelCompanionStore } from "@/store/useTravelCompanionStore";
import AirportSelect from "./AirportSelect";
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

const filterCategories = [
  "Gender",
  "Age",
  "From Airport",
  "To Airport",
  "From Date",
  "To Date",
];

export default function MobileTravelCompanionFilterUI({ onClose }) {
  const [activeCategory, setActiveCategory] = useState("Gender");

  const {
    selectedGender,
    selectedAge,
    fromDate,
    toDate,
    fromAirport,
    toAirport,
    setSelectedGender,
    setSelectedAge,
    setFromDate,
    setToDate,
    setFromAirport,
    setToAirport,
    clearAll,
  } = useTravelCompanionStore();

  const appliedFilters = [
    ...(selectedGender ? [selectedGender] : []),
    ...(selectedAge ? [selectedAge] : []),
    ...(fromAirport ? [`From: ${fromAirport.city}`] : []),
    ...(toAirport ? [`To: ${toAirport.city}`] : []),
    ...(fromDate ? [`From: ${formatDate(fromDate)}`] : []),
    ...(toDate ? [`To: ${formatDate(toDate)}`] : []),
  ];

  const handleRemove = (item) => {
    if (item === selectedGender) setSelectedGender("");
    else if (item === selectedAge) setSelectedAge("");
    else if (item.includes("From:") && fromAirport?.city === item.split(": ")[1])
      setFromAirport(null);
    else if (item.includes("To:") && toAirport?.city === item.split(": ")[1])
      setToAirport(null);
    else if (item.includes("From:") && item.includes("/")) setFromDate(null);
    else if (item.includes("To:") && item.includes("/")) setToDate(null);
  };

  const renderOptions = () => {
    switch (activeCategory) {
      case "Gender":
        return ["Male", "Female", "Other"].map((g) => (
          <Button
            key={g}
            variant={selectedGender === g ? "default" : "outline"}
            className="text-sm"
            onClick={() => setSelectedGender(g)}
          >
            {g}
          </Button>
        ));

      case "Age":
        return ["18+", "30+"].map((age) => (
          <Button
            key={age}
            variant={selectedAge === age ? "default" : "outline"}
            className="text-sm"
            onClick={() => setSelectedAge(age)}
          >
            {age}
          </Button>
        ));

      case "From Airport":
        return (
          <AirportSelect
            placeholder="Select From Airport"
            selected={fromAirport}
            onSelect={setFromAirport}
          />
        );

      case "To Airport":
        return (
          <AirportSelect
            placeholder="Select To Airport"
            selected={toAirport}
            onSelect={setToAirport}
          />
        );

      case "From Date":
        return (
          <DayPicker
            mode="single"
            selected={fromDate}
            onSelect={(date) => setFromDate(date)}
          />
        );

      case "To Date":
        return (
          <DayPicker
            mode="single"
            selected={toDate}
            onSelect={(date) => setToDate(date)}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="p-4 w-full h-auto bg-white flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <GiSettingsKnobs className="rotate-90" size={30} />
        <X size={30} className="cursor-pointer" onClick={() => onClose(false)} />
      </div>

      {/* Applied Filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        {appliedFilters.map((item, idx) => (
          <span
            key={idx}
            className="bg-pink-100 text-black px-3 py-1 rounded-full text-sm flex items-center"
          >
            {item}
            <IoIosClose
              className="ml-1 cursor-pointer"
              onClick={() => handleRemove(item)}
            />
          </span>
        ))}
        {appliedFilters.length > 0 && (
          <Button variant="outline" onClick={clearAll}>
            <GiSettingsKnobs className="mr-1" />
            Clear All
          </Button>
        )}
      </div>

      {/* Split Layout */}
      <div className="flex-1 overflow-y-auto grid grid-cols-[auto_1fr] gap-6">
        {/* Left: Category Buttons */}
        <div className="flex flex-col gap-2 text-sm text-gray-700">
          {filterCategories.map((cat) => (
            <Button
              key={cat}
              variant={cat === activeCategory ? "default" : "ghost"}
              className="justify-start w-full"
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>

        {/* Right: Options Panel */}
        <div className="flex flex-col gap-4">
          <h2 className="font-semibold text-base mb-2">{activeCategory}</h2>
          <div className="flex flex-wrap gap-2">{renderOptions()}</div>
        </div>
      </div>
    </div>
  );
}
