import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Home, Gavel, Calendar, Luggage, ChevronLeft } from "lucide-react";
import Link from "next/link";

const propertyType = [
  { name: "Apartment", icon: "apartment.svg", key:"apartment" }, 
  { name: "Condo", icon: "condo.svg", key:"condo" },
  { name: "Single family House", icon: "single_family_house.svg", key:"single_family_home" },
  { name: "Town Home", icon: "town_house.svg", key:"townhouse" },
];

export default function PropertySeeksubType({value, onSelect, onNext, onBack, onChnageTitle, propertyTitle}) {

  return (
    <div className="p-6 flex flex-col gap-8 items-center text-center min-h-[250px] ">
      <h2 className="text-2xl font-semibold">What type of property it is?</h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-2xl">
        {propertyType.map((cat) => (
          <div
            key={cat.name}
            onClick={() => {onSelect(cat.key)}}
            className={`p-6 border rounded-2xl shadow-sm cursor-pointer transition flex flex-col items-center justify-center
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
