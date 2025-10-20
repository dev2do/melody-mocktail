import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Home, Gavel, Calendar, Luggage, ChevronLeft } from "lucide-react";
import Link from "next/link";

const propertyType = [
  { name: "Entire Property", icon: "apartment.svg", key:"entire_property" }, 
  { name: "Single Room", icon: "condo.svg", key:"single_room" },
  { name: "Shared Rooms", icon: "single_family_house.svg", key:"shared_room" },
//   { name: "Town Home", icon: "town_house.svg" },
];

export default function PropertySeekType({value, onSelect, onNext, onBack}) {

  return (
    <div className="p-6 flex flex-col gap-8 items-center text-center min-h-[250px] ">
      <h2 className="text-2xl font-semibold">What type of property it is?</h2>

      <div className="flex flex-row flex-wrap justify-center items-center gap-2 lg:gap-4 w-full lg:max-w-[80%]">
        {propertyType.map((cat) => (
          <div
            key={cat.name}
            onClick={() => {onSelect(cat.key)}}
            className={`p-6 border w-[48%] lg:w-[240px] h-[160px] lg:h-[200px] rounded-2xl shadow-sm cursor-pointer transition flex flex-col items-center justify-center
              ${value === cat.key ? "border-[#EE436B] shadow-md bg-pink-50" : "border-gray-200 bg-white"}`}
          >
            <img
                src={`/svg/${cat.icon}`}
                className="w-12 h-12 object-contain"
            />
            <div className=" mt-2 font-semibold">{cat.name}</div>
          </div>
        ))}
      </div>

        <div className="flex flex-row items-center justify-center">
            {/* Removed Next button */}
        </div>
      
    </div>
  );
}
