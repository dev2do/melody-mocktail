
"use client";
import React, { useEffect, useRef } from "react";
import { TbBed } from "react-icons/tb";
import { FiWifi } from "react-icons/fi";
import { RiGroupLine } from "react-icons/ri";
import { CiCircleCheck } from "react-icons/ci";
import { CgTrees } from "react-icons/cg";

import GoogleMapBox from "./GoogleMapBox";
import { useExploreAreaStore } from "../../store/useExploreAreaStore";

const iconSet = [TbBed, FiWifi, RiGroupLine, CiCircleCheck, CgTrees];

export default function ExploreAreaOfRentalListingDetail({
  latitude,
  longitude,
  sectionRefs,
}) {
  const {
    selectedIndex,
    activeTab,
    activeText,
    property,
    places,
    categories,
    activeMarker,
    hoverId,
    selectedAmenity,
    amenities,

    setSelectedIndex,
    setActiveTab,
    setActiveText,
    setActiveMarker,
    setHoverId,
    setSelectedAmenity,
    fetchPropertyByType,
    setPlaces,
  } = useExploreAreaStore();

  useEffect(() => {
    fetchPropertyByType(latitude, longitude, "school");
  }, [latitude, longitude, fetchPropertyByType]);

  // Derived markers for GoogleMapBox
  const markers = places
    .filter((place) => {
      const lat = place.location?.lat;
      const lng = place.location?.lng;
      return typeof lat === "number" && typeof lng === "number";
    })
    .map((place, idx) => ({
      id: place.place_id || `${place.name}-${idx}`,
      title: place.name,
      rent_price: place.rating,
      latitude: place.location.lat,
      longitude: place.location.lng,
      address: {
        street: place.address,
        city: "",
      },
    }));

  return (
    <>
      <div
        ref={sectionRefs.neighbourhood}
        className=" w-[100%] max-w-[1920px] xl:max-h-[873px] flex my-3  "
      >
        <div className="w-[100%]  mx-auto flex flex-col">
          <div className=" w-[100%]   items-center justify-center flex flex-col ">
            <h2 className=" w-[100%] text-center xl:block hidden text-[1.5rem] font-bold ">
              Explore the area around [location]
            </h2>

            <h2 className=" text-[1.2rem] xl:hidden font-bold flex  ">
              Neighborhood Info
            </h2>
            <div className=" flex w-[100%]  ">
              <div className=" w-full flex flex-wrap overflow-hidden items-center justify-center ">
                <div className="overflow-x-auto whitespace-nowrap xl:hidden scrollbar-hide flex gap-6 my-5 mx-2">
                  {amenities.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => {
                        setSelectedAmenity(item);
                        fetchPropertyByType(latitude, longitude, item.type);
                        setActiveText(idx);
                      }}
                      className={`flex items-center text-[1rem] justify-center cursor-pointer border-b-[4px] text-[#525252] pb-2 ${
                        activeText === idx
                          ? "border-[#EE436B] text-[#EE436B] font-bold"
                          : "border-transparent"
                      }`}
                    >
                      <span className="ml-1">{item.label}</span>
                    </div>
                  ))}
                </div>

                <div className="xl:flex hidden flex-wrap gap-8 items-center my-6 justify-center w-[90%] py-3">
                  {amenities.map((item, idx) => {
                    const Icon = iconSet[idx % iconSet.length];
                    const isSelected = selectedAmenity?.label === item.label;

                    return (
                      <div
                        key={idx}
                        onClick={() => {
                          setSelectedAmenity(item);
                          fetchPropertyByType(latitude, longitude, item.type);
                        }}
                        className={`flex cursor-pointer items-center space-x-2 px-2 py-1 h-[25px] rounded-full border border-[#807F7F80] text-[12px] ${
                          isSelected ? "bg-[#DDDDDD]" : ""
                        }`}
                      >
                        <Icon color="#EE436B" size={18} />
                        <span className="ml-1">{item.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="w-[100%] flex  flex-col-reverse  xl:flex-row">
            <div className=" w-[100%] xl:w-[50%] xl:h-[100%] justify-center items-end flex flex-col">
              <div className=" w-[100%] xl:w-[90%] ">
                <div className=" flex flex-col px-3 mt-4  ">
                  <div className=" text-xl font-bold mb-6">
                    {selectedAmenity.label}
                  </div>
                  <div className=" text-base text-[#411B26] font-bold  ">
                    Learn About {selectedAmenity.label} Near This Property
                  </div>

                  <div className="flex justify-start gap-8 mt-7 overflow-x-auto whitespace-nowrap scrollbar-hide relative items-center w-[100%]">
                    {categories.length > 0 && (
                      <>
                        <p
                          onClick={() => {
                            setActiveTab(0);
                            const allData = categories
                              .filter((category) => category !== "Non-school")
                              .reduce((acc, category) => {
                                const placesForCategory =
                                  property.categorized[category] || [];
                                return acc.concat(placesForCategory);
                              }, []);
                            setPlaces(allData);
                          }}
                          className={`flex items-center text-[1.1rem] justify-center cursor-pointer border-b-[2px] ${
                            activeTab === 0
                              ? "border-[#EE436B] text-[#EE436B] font-medium"
                              : "border-transparent"
                          }`}
                        >
                          All
                        </p>

                        {categories
                          .filter((category) => category !== "Non-school")
                          .map((category, idx) => (
                            <p
                              key={idx + 1}
                              onClick={() => {
                                setActiveTab(idx + 1);
                                setPlaces(property.categorized[category] || []);
                              }}
                              className={`flex items-center text-[1.1rem] justify-center cursor-pointer border-b-[2px] ${
                                activeTab === idx + 1
                                  ? "border-[#EE436B] text-[#EE436B] font-medium"
                                  : "border-transparent"
                              }`}
                            >
                              {category}
                            </p>
                          ))}
                      </>
                    )}
                  </div>
                </div>

                <div className="h-[320px] xl:h-[344px]  my-10  mx-auto xl:mx-0 w-[95%] xl:w-[100%] flex flex-col xl:flex-none xl:grid grid-cols-2 gap-4 overflow-y-auto xl:pr-10 custom-scroll">
                  {places.map((place, idx) => (
                    <div
                      key={idx}
                      onClick={() => setSelectedIndex(idx)}
                      className={`bg-white rounded-xl shadow-sm h-[] flex flex-col max-h-[180px] justify-between p-4 border cursor-pointer transition-all duration-300 ${
                        selectedIndex === idx
                          ? "border-[#EE436B] shadow-md"
                          : "border-gray-200"
                      }`}
                    >
                      <h3 className="font-semibold text-base text-[#232E38] mb-1 line-clamp-1">
                        {place.name}
                      </h3>
                      <p className="text-sm text-gray-600 mb-1 line-clamp-1">
                        {place.address}
                      </p>
                      <p className="text-sm text-gray-600 mb-3"></p>
                      <div className="flex justify-between items-center pt-1 border-t border-gray-100">
                        <div className="flex items-center justify-center gap-1 mt-2">
                          <p className="text-[#E09400] text-[29px] leading-none flex items-center justify-center">
                            ★
                          </p>
                          <p className="text-gray-800 text-sm flex items-center mt-2">
                            {place.rating || "0"}
                          </p>
                        </div>
                        <span className="text-sm text-gray-500 mt-2">
                          {place.reviews || "0 Reviews"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ✅ Injected MapComponent below */}
            <div className="w-[100%] xl:w-[50%] h-[40vh] xl:h-[100%] border-1 ml-1 border-black ">
              <GoogleMapBox
                markers={markers}
                hoverId={hoverId}
                setHoverId={setHoverId}
                setActiveMarker={setActiveMarker}
                activeMarker={activeMarker}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
