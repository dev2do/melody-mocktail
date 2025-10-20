import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Home, Gavel, Calendar, Luggage, ChevronLeft } from "lucide-react";
import Link from "next/link";

const propertyType = [
  { name: "Housing", icon: "Housing.svg" },
  { name: "Legal", icon: "Legal.svg" },
  { name: "Travel Companion", icon: "TravelCompanion.svg" },
  { name: "Events", icon: "Events.svg" },
];

export default function PostType({value, onSelect, onNext, onBack, propertyTitle, onChnageTitle}) {

  return (
    <div className="p-6 flex flex-col gap-8 items-center text-center h-[80vh] ">
        <Link href="/user/listings" className=" top-8 w-[96%] flex flex-row items-center text-[#000] cursor-pointer">
            <ChevronLeft />
            <span className="ml-1">Back</span>
        </Link>
      <h2 className="text-2xl font-semibold">What would you like to post today?</h2>

      <div className="flex flex-col max-w-[650px] w-[90%] ">
        <label className="text-sm font-medium w-full text-left text-[#1C252E]">Post Title</label>
        <input onChange={(e)=>{
          onChnageTitle(e.target.value)
        }} value={propertyTitle} placeholder="Eg: Luxury Penthouse in street xyz"  className="h-12 rounded-md border-[2px] border-[#f3f2f2] px-3"/>
      </div>


      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-2xl">
        {propertyType.map((cat) => (
          <div
            key={cat.name}
            onClick={() => {onSelect(cat.name)}}
            className={`p-6 border rounded-2xl shadow-sm cursor-pointer transition flex flex-col items-center justify-center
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
            <div onClick={()=>{onBack()}} className="mt-6 w-[50%] lg:w-[240px] px-12 py-3 text-[#EE436B] hover:text-white hover:bg-[#EE436B] border-[1px] border-[#EE436B] cursor-pointer rounded-md mr-6 hidden lg:flex items-center justify-center transition-all duration-300">
                Back
            </div>
            <div
                onClick={() => {
                  if (propertyTitle && value) {
                    onNext();
                  }
                }}
                className={`mt-6 w-[200px] lg:w-[240px] px-12 py-3 rounded-md flex items-center justify-center transition-all duration-300
                  ${propertyTitle && value ? "text-white bg-[#EE436B] hover:bg-[#cd5974] cursor-pointer" : "text-white bg-gray-300 cursor-not-allowed pointer-events-none"}`}
                style={{ pointerEvents: propertyTitle && value ? 'auto' : 'none' }}
            >
                Next
            </div>
        </div>
      
    </div>
  );
}
