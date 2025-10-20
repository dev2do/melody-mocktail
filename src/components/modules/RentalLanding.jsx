"use client";
import FilterBar from "@/components/rental/FilterBar";
import FilterBarRight from "@/components/rental/FilterBarRight";
import ListView from "@/components/rental/ListView";
import OfferWantedToggle from "@/components/rental/OfferWantedToggle";
import SelectedFilter from "@/components/rental/SelectedFilter";
import SplitView from "@/components/rental/SplitView";
import api from '@/lib/axios';  // Import the centralized API instance
import React, { useEffect, useState } from "react";
import { GiSettingsKnobs } from "react-icons/gi";
import RecommendedSection from "../rental/RecommendedSection";
import HelpfullLinksSection from "../rental/HelpfullLinksSection";
import MobileFilterUI from "../common/MobileFilterUI";
import { useRentalStore } from "@/store/useRentalStore";
import WantedList from "../rental/WantedList";
import MapComponentMobile from "../rental/MapComponentMobile";
import { useSearchParams, useRouter } from "next/navigation";

const RentalLanding = () => {
  const {
    filters,
    setFilters,
    rentalType,
    setRentalType,
    offeredPropertyList,
    wantedPropertyList,
    setOfferedPropertyList,
    setWantedPropertylist,
    appliedFilters,
    setSelectedFilters,
  } = useRentalStore();

  const searchParams = useSearchParams();
  const router = useRouter();

 
  const [propertiesList, setPropertyList] = useState([]);
  const [splitView, setSplitView] = useState(true);
  const [mobileFilter, setMobileFilter] = useState(false);
  const ignoredKeys = ['view', 'list', 'page', 'limit', 'type'];

  useEffect(() => {
    const viewParam = searchParams.get("view");
    const typeParam = searchParams.get("type");

    let needsPush = false;
    const params = new URLSearchParams(searchParams.toString());

    if (!params.has("page")) params.set("page", "1");
    if (!params.has("limit")) params.set("limit", "10");

    getPropertyListing(params);

    // Handle rental type
    if (!typeParam) {
      params.set("type", "offered");
      setRentalType("offered");
      getPropertyListing(params);
      // getRecommendedPropertyListing();
      needsPush = true;
    } else if (typeParam === "wanted") {
      setRentalType("wanted");
      getWantedPropertyList(params);
      // getRecommendedSeekingPropertyList()
      // Remove view param if present
      if (params.has("view")) {
        params.delete("view");
        needsPush = true;
      }
    } else {
      setRentalType("offered");
      getPropertyListing(params);
      // getRecommendedPropertyListing();
    }

    // Handle view param only for "offered"
    if (typeParam !== "wanted") {
      if (!viewParam) {
        params.set("view", "split");
        setSplitView(true);
        needsPush = true;
      } else {
        setSplitView(viewParam === "split");
      }
    }

    if (needsPush) {
      router.replace(`/rental?${params.toString()}`);
    }
  }, [searchParams]);

  const getPropertyListing = async (queryParams) => {
    try {
      let filteredParams;
      if (queryParams) {
        filteredParams = new URLSearchParams();
        for (const [key, value] of queryParams.entries()) {
          if (!ignoredKeys.includes(key)) {
            filteredParams.append(key, value);
          }
        }
      } else {
        const params = new URLSearchParams(searchParams.toString());
        filteredParams = new URLSearchParams();
        for (const [key, value] of params.entries()) {
          if (!ignoredKeys.includes(key)) {
            filteredParams.append(key, value);
          }
        }
      }

      const response = await api.get('/api/v1/property/recently-uploaded', {
        params: filteredParams,
      });
      setOfferedPropertyList(response.data.data.properties);
    } catch (error) {
      console.log(error);
    }
  };

  const getRecommendedPropertyListing = async () => {
    try {
      const response = await api.get('/api/v1/property/recommended', {
        params: {
          latitude: 40.7128,
          longitude: -74.0060,
        },
      });
      setPropertyList(response.data.data.properties);
    } catch (error) {
      console.log(error);
    }
  };

  const getRecommendedSeekingPropertyList = async () => {
    try {
      const response = await api.get('/api/v1/property-seeking/recommended', {
        params: {
          latitude: 40.6782,
          longitude: -73.9442,
        },
      });
      setPropertyList(response.data.propertySeekings);
      console.log(response.data.propertySeekings);
    } catch (error) {
      console.log(error);
    }
  };

  const getWantedPropertyList = async (queryParams) => {
    try {
      let filteredParams;
      if (queryParams) {
        filteredParams = new URLSearchParams();
        for (const [key, value] of queryParams.entries()) {
          if (!ignoredKeys.includes(key)) {
            filteredParams.append(key, value);
          }
        }
      } else {
        const params = new URLSearchParams(searchParams.toString());
        filteredParams = new URLSearchParams();
        for (const [key, value] of params.entries()) {
          if (!ignoredKeys.includes(key)) {
            filteredParams.append(key, value);
          }
        }
      }

      const response = await api.get('/api/v1/property-seeking/get', {
        params: filteredParams,
      });
      const propertySeekings = response.data?.data?.propertySeekings || [];

      const mappedPosts = propertySeekings.map((item) => ({
        id: item.id || item._id,
        promoted: item.isBoosted || false,
        title: item.title,
        locations: item.preferred_location || [],
        moveInDate: item.preferred_move_in_date
          ? new Date(item.preferred_move_in_date).toLocaleDateString()
          : "N/A",
        gender: item.preferred_gender || "Not specified",
        roomType: item.seeking_type,
        budget: `₹${item.rent_budget}`,
        people: item.preferred_no_of_people,
        leaseType: item.lease_duration,
        postedBy: item.posted_by?.name || "Unknown",
        postedOn: new Date(item.posted_on || item.seekingExpiryAt).toLocaleDateString(),
        is_wishlisted: item.is_wishlisted || false
      }));

      setWantedPropertylist(mappedPosts); // ← update your state here
    } catch (err) {
      console.error("Error fetching rentals:", err);
    }
  };

  useEffect(() => {
    if (rentalType === "wanted") {
      const params = new URLSearchParams(searchParams.toString());
      getWantedPropertyList(params);
    }
  }, [rentalType]);

  const handleViewChange = (value) => {
    setSplitView(value);
    const params = new URLSearchParams(searchParams);
    params.set("view", value ? "split" : "list");
    router.push(`/rental?${params.toString()}`);
  };

  return (
    <div className="w-full min-h-[70vh] pt-[120px] md:pt-[160px] lg:pt-[180px] flex flex-col items-center">
      {mobileFilter ? (
        <div className="w-full flex md:hidden ">
          <MobileFilterUI
            open={mobileFilter}
            onChnageOpen={(val) => {
              setMobileFilter(val);
            }}
          />
        </div>
      ) : (
        <>
          <div className="flex flex-row w-[90%] lg:w-auto items-center justify-between ">
            <div
              className=" cursor-pointer flex lg:hidden"
              onClick={() => {
                setMobileFilter(true);
              }}
            >
              <GiSettingsKnobs className=" rotate-90" size={30} />
            </div>
            <OfferWantedToggle
              onChange={(type) => {
                const params = new URLSearchParams(searchParams.toString());

                if (type == "wanted") {
                  // Remove view from URL for "wanted"
                  params.set("type", "wanted");
                  params.delete("view");

                  getWantedPropertyList(params);
                } else {
                  // Add default view for "offered"
                  params.set("type", "offered");
                  if (!params.get("view")) params.set("view", "split");
                  getPropertyListing(params);
                  // getRecommendedPropertyListing();
                }

                router.push(`/rental?${params.toString()}`);
                setRentalType(type);
              }}
            />
          </div>

          <div className="w-[95%] flex flex-row justify-between items-start mt-5">
            <div className="flex flex-col">
              <FilterBar applyFilter={(filters) => {
                const params = new URLSearchParams(searchParams.toString());
                const typeParam = searchParams.get("type");
                if (typeParam === "wanted") {
                  getWantedPropertyList(params);
                }
                else {
                  getPropertyListing(params);
                }
              }} />
              <SelectedFilter />
            </div>
            <FilterBarRight
              rentaltype={rentalType}
              onViewChnage={handleViewChange}
              splitView={splitView} // ✅ passed to highlight active view
            />
          </div>
        </>
      )}

      {searchParams.get('mapView') === 'true' && <MapComponentMobile propertiesList={offeredPropertyList} />}

      {rentalType === "offered" ? (
        <div className="w-full hidden lg:flex">
          {splitView ? (
            <SplitView propertiesList={offeredPropertyList} />
          ) : (
            <ListView propertiesList={offeredPropertyList} />
          )}
        </div>
      ) : (
        <WantedList
          propertiesList={wantedPropertyList}
          onWishlistToggle={getWantedPropertyList}
        />
      )}

      {/* <div className="w-full flex lg:hidden">
        {rentalType === "offered" ? (
          <ListView propertiesList={offeredPropertyList} />
        ) : (
          <WantedList propertiesList={wantedPropertyList} />
        )}
      </div> */}

      <div className="w-full flex flex-col justify-center items-center lg:bg-[#FEF2F2]">
        <RecommendedSection propertyList={propertiesList} />
      </div>
      {/* <div className="w-full flex flex-col justify-center items-center lg:bg-[#FEF2F2]">
        <RecommendedSection  />
      </div> */}
      <HelpfullLinksSection />
    </div>
  );
};

export default RentalLanding;
