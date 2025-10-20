import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Home, Gavel, Calendar, Luggage, ChevronLeft } from "lucide-react";
import Link from "next/link";

const propertyType = [
  { name: "Offer Rental", icon: "offered_property.svg" },
  { name: "Find Rental", icon: "find_property.svg" },
  
];

export default function PropertypostType({value, onSelect, onNext, onBack}) {

  return (
    <div className="p-6 flex flex-col gap-8 items-center text-center min-h-[250px]">
      <h2 className="text-2xl font-semibold max-w-[75%]">Are you looking to rent out a property or seeking for a property?</h2>

      <div className="flex flex-row items-center w-full lg:w-auto max-w-2xl gap-x-4">
        {propertyType.map((cat) => (
          <div
            key={cat.name}
            onClick={() => {onSelect(cat.name)}}
            className={`p-6 border w-[48%] lg:w-[250px] h-[160px] lg:h-[200px] rounded-2xl shadow-sm cursor-pointer transition flex flex-col items-center justify-center
              ${value === cat.name ? "border-[#EE436B] shadow-md bg-pink-50" : "border-gray-200 bg-white"}`}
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
