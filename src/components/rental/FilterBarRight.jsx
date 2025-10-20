'use client';

import clsx from 'clsx';
import { useSearchParams, useRouter } from 'next/navigation';
import { useRentalStore } from "@/store/useRentalStore";
import { SlMap } from "react-icons/sl";

export default function FilterBarRight({
  onViewChnage,
  rentaltype,
  splitView,
}) {
  const { offeredListview, setOfferedListView } = useRentalStore();
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // Use splitView prop if passed, else fallback to URL params or Zustand state
  const urlView = searchParams.get('view');
  const currentView = splitView !== undefined ? (splitView ? "Split" : "List") : 
                    urlView ? urlView : offeredListview;
  
  const handleViewChange = (selectedView) => {
    if (currentView === selectedView) return;
    
    const params = new URLSearchParams(searchParams?.toString());
    params.set('view', selectedView);
    router.push(`?${params.toString()}`, { scroll: false });
    
    // Also update Zustand state for backward compatibility
    setOfferedListView(selectedView);
    
    if (onViewChnage) {
      onViewChnage(selectedView === 'Split');
    }
  };
  
  const toggleMapView = () => {
    const params = new URLSearchParams(searchParams?.toString());
    const currentMapView = params.get('mapView') === 'true';
    params.set('mapView', (!currentMapView).toString());
    router.push(`?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="flex justify-between w-full lg:w-auto items-center bg-[#f7fffb] lg:bg-[#fff] py-2 lg:py-0">
      {/* Save Search */}
      <div className="flex flex-row gap-3">
        <Button
          variant="outline"
          className="rounded-full font-normal flex items-center gap-2 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          Save Search
        </Button>

        {/* Search List */}
        <Button
          variant="outline"
          className="rounded-full font-normal flex items-center gap-2 cursor-pointer"
        >
          <LayoutList className="w-4 h-4" />
          Search List
        </Button>

        {/* Toggle Group: Split | List */}
        {rentaltype == "offered" && (
          <div className="hidden lg:flex rounded-full border border-gray-300 overflow-hidden">
            <div
              onClick={() => handleViewChange("Split")}
              className={clsx(
                "rounded-none px-4 py-2 cursor-pointer",
                currentView === "Split"
                  ? "text-[#EE436B] font-semibold border-r border-gray-300"
                  : "text-black font-medium"
              )}
            >
              Split
            </div>
            <div
              onClick={() => handleViewChange("List")}
              className={clsx(
                "rounded-none px-4 py-2 cursor-pointer",
                currentView === "List"
                  ? "text-[#EE436B] font-semibold border-l border-gray-300"
                  : "text-black font-medium"
              )}
            >
              List
            </div>
          </div>
        )}
      </div>

      {rentaltype === "offered" && (
        <div
          className="cursor-pointer flex lg:hidden"
          onClick={toggleMapView}
        >
          <SlMap size={30} />
        </div>
      )}
    </div>
  );
}
