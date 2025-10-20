"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { SlMap } from "react-icons/sl";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export default function FilterBarRight({ onViewChnage }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const rentaltype = searchParams.get("rental_type") || "offered";
  const currentView = searchParams.get("view") || "split";

  const handleViewChange = (selectedView) => {
    if (!selectedView || currentView === selectedView) return;

    const params = new URLSearchParams(searchParams?.toString());
    params.set("view", selectedView);
    router.push(`?${params.toString()}`, { scroll: false });

    if (onViewChnage) {
      onViewChnage(selectedView === "split");
    }
  };

  const toggleMapView = () => {
    const params = new URLSearchParams(searchParams?.toString());
    const currentMapView = params.get("mapView") === "true";
    params.set("mapView", (!currentMapView).toString());
    router.push(`?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="flex rounded-full   w-fit">
      {/* Toggle Group: Split | List */}
      {/* {rentaltype === "offered" && ( */}
      <ToggleGroup
        type="single"
        value={currentView}
        onValueChange={handleViewChange}
        className="hidden lg:flex h-8 rounded-full border shadow-none overflow-hidden "
      >
        <ToggleGroupItem
          value="split"
          className={`cursor-pointer h-8 px-3 py-1 text-sm rounded-none first:rounded-l-full last:rounded-r-full transition-colors border-gray-300 data-[state=on]:bg-[#EE436B]/5 data-[state=on]:text-[#EE436B] hover:bg-gray-50 ${
            currentView === "split"
              ? "!bg-[#EE436B]/5 !text-[#EE436B]"
              : "bg-white"
          }`}
        >
          Split
        </ToggleGroupItem>
        <ToggleGroupItem
          value="list"
          className={`cursor-pointer h-8 px-3 py-1 text-sm rounded-none first:rounded-l-full last:rounded-r-full transition-colors border-gray-300 data-[state=on]:bg-[#EE436B]/5 data-[state=on]:text-[#EE436B] hover:bg-gray-50 ${
            currentView === "list"
              ? "!bg-[#EE436B]/5 !text-[#EE436B]"
              : "bg-white"
          }`}
        >
          List
        </ToggleGroupItem>
      </ToggleGroup>
      {/* )} */}

      {/* Map toggle - show on mobile/tablet, hide on desktop (lg+) where split view shows map */}
      <div className="cursor-pointer flex lg:hidden" onClick={toggleMapView}>
        <SlMap size={24} color="#EE436B" />
      </div>
    </div>
  );
}
