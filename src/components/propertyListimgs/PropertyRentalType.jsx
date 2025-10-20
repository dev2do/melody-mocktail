import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Home, Gavel, Calendar, Luggage, ChevronLeft } from "lucide-react";
import Link from "next/link";

const propertyType = [
  { name: "Entire Property", icon: "entire_property.svg", val:"entire_property" }, 
  { name: "Multiple Rooms", icon: "multiroom.svg", val:"multiple_rooms" },
  { name: "Single Room", icon: "single_room.svg", val:"single_room" },
  { name: "Shared Rooms", icon: "shared_room.svg", val:"shared_room" },
];

export default function RentalType({value, onSelect}) {

  return (
    <div className="p-6 flex flex-col gap-8 items-center text-center min-h-[250px] ">
      <h2 className="text-2xl font-semibold">What is your rental type?</h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-2xl">
        {propertyType.map((cat) => (
          <div
            key={cat.name}
            onClick={() => {onSelect(cat.val)}}
            className={`p-6 border rounded-2xl shadow-sm cursor-pointer transition flex flex-col items-center justify-center
              ${value === cat.val ? "border-[#EE436B] shadow-md bg-pink-50" : "border-gray-200 bg-white"}`}
          >
            <img
                src={`/svg/${cat.icon}`}
                className="w-12 h-12 object-contain"
            />
            <div className=" mt-2 font-semibold">{cat.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
