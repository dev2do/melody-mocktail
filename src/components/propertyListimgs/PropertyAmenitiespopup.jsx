'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Star } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useUserStore } from "@/store/useUserStore";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useRentalStore } from "@/store/useRentalStore";

const amenitiesList = [
  { label: "Elevator", icon: "elevator.svg" },
  { label: "Fitness Center", icon: "fitnesscenter.svg" },
  { label: "Power Backup", icon: "powerBackup.svg" },
  { label: "Swimming Pool", icon: "swimmingpool.svg" },
  { label: "Club House", icon: "clubhouse.svg" },
  { label: "Garbage Disposal", icon: "garbagedisposal.svg" },
  { label: "Central Heating", icon: "centralheating.svg" },
  { label: "Visitors Parking", icon: "visitorparking.svg" },
];

export default function PropertyAmenitiespopup({}) {
  

  const {
    postingType, 
    postingstep, 
    setPostingType, 
    setpostingStep, 
    businessDetailPopupstate, 
    setBusinessDetailPopupState,
    propertyAmmenitiespopupState,
    billIncludedpopupState,
    setpropertyammenitiesPopupState,
    setBillIncludedPopupState,
    
  } = useUserStore();

  const {
    selectedAmenities,
    selectedBillsIncluded,
    propertyImage,
    propertyVideo,
    setSelectedAmenities,
    setSelectedBillsIncluded,
    setPropertyImage,
    setPropertyVideo,
  } = useRentalStore()

  const [selected, setSelected] = useState(selectedAmenities||[]);
  const [favorites, setFavorites] = useState([]);



  const toggleAmenity = (label) => {
    setSelected((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]
    );
  };

  const toggleFavorite = (label) => {
    setFavorites((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]
    );
  };

  return (
    <Dialog open={propertyAmmenitiespopupState} onOpenChange={(val)=>{setpropertyammenitiesPopupState(val)}} >
        {/* <DialogTrigger asChild>
          <Button variant="outline">Open Dialog</Button>
        </DialogTrigger> */}
        <DialogContent className="sm:max-w-[750px] h-[85vh] lg:h-auto lg:max-h-[85vh] p-4 overflow-y-scroll">
    <div className=" p-2 lg:p-4 max-w-3xl mx-auto">
      <h2 className="text-xl font-semibold mb-4 -mt-2">Property Amenities</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {amenitiesList.map(({ label, icon }) => (
          <Card
            key={label}
            className={cn(
              "relative flex h-[150px] flex-col items-center justify-center p-4 text-center border rounded-xl transition-all cursor-pointer",
              selected.includes(label) ? "border-[#EE436B] shadow-md" : "hover:border-gray-300"
            )}
            onClick={() => toggleAmenity(label)}
          >
            <div className=" mb-2">
              <img
                src={`/svg/${icon}`}
                className="h-12 object-contain"
              />
            </div>
            <div className="text-sm font-medium text-[#637381]">{label}</div>
            
            <Tooltip>
              <TooltipTrigger asChild>
              <Star
                className={cn(
                  "absolute top-2 right-2 h-5 w-5 transition-all",
                  favorites.includes(label) ? "text-[#EE436B] fill-[#EE436B]" : "text-[#EE436B]"
                )}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFavorite(label);
                  if(!selected.includes(label)){
                    toggleAmenity(label)
                  }
                  
                }}
              />
              </TooltipTrigger>
              <TooltipContent className={""}>
                {
                  favorites.includes(label)
                  ?
                  <p>Unmark as top feature</p>
                  :
                  <p>Mark as top feature</p>
                }
                
              </TooltipContent>
            </Tooltip>
          </Card>
        ))}
      </div>
      <div className="flex justify-end gap-2 mt-6">
      <div onClick={()=>{
        setpropertyammenitiesPopupState(false)
      }} className=" px-4 py-1 text-[#EE436B] hover:text-white hover:bg-[#EE436B] border-[1px] border-[#ee436ba1] cursor-pointer font-bold rounded-md items-center justify-center transition-all duration-300">
                Cancel
        </div>
        <div onClick={()=>{
          setSelectedAmenities(selected)
          setpropertyammenitiesPopupState(false)
        }} className=" px-3 py-1 text-white bg-[#EE436B] hover:opacity-80 rounded-md cursor-pointer flex items-center justify-center">
            Add
        </div>
      </div>
    </div>
    </DialogContent>
    </Dialog>
  );
}
