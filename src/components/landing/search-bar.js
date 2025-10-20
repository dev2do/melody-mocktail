"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { IoSearch, IoClose } from "react-icons/io5";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { MapPin, GraduationCap, BedDouble } from "lucide-react";
import { BorderBeam } from "@/components/magicui/border-beam";
import SearchModalPortal from "./search-modal-portal";
import { useRouter } from "next/navigation";
import api from '@/lib/axios';

// Custom hook for debouncing values
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
};

const SearchBar = ({
  placeholder = "Enter the key words to search",
  onCategorySelect,
  onSearch,
  showBorderBeam = false,
  borderBeamProps = {},
}) => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [searchResults, setSearchResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("rental");
  const searchInputRef = useRef(null);
  const containerRef = useRef(null);
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Tab configuration
  const tabs = [
    { id: "rental", label: "Find Rentals" },
    { id: "seeking", label: "Rental Seeking" },
    { id: "companion", label: "Travel Companions" },
  ];


  const handleCategorySelect = (category) => {
    setSearchQuery(category);
    setLoading(true);
    setIsOpen(true);
    onCategorySelect?.(category);
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    if (debouncedSearchQuery.trim()) {
      setLoading(true);
      handleSearch(tabId);
    }
  }
  const handleClearSearch = () => {
    setSearchQuery("");
    setSearchResults(null);
    setLoading(false);
  };
  const handleSearch = useCallback(
    async (tabType = activeTab) => {
      if (!debouncedSearchQuery.trim()) {
        setSearchResults(null);
        return;
      }

      setLoading(true);
      try {
        const response = await api.get('/api/v1/search', {
          params: {
            type: tabType,
            q: debouncedSearchQuery
          }
        });

        setSearchResults(response.data);
        setIsOpen(true);
        onSearch?.(debouncedSearchQuery, tabType);
      } catch (error) {
        console.error("Error fetching search results:", error);
        setSearchResults({ error: true });
      } finally {
        setLoading(false);
      }
    },
    [debouncedSearchQuery, onSearch, activeTab]
  );

  const handleSearchInputChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);

    if (!value.trim()) {
      setSearchResults(null);
      setLoading(false);
    } else {
      setLoading(true);
      setIsOpen(true);
    }
  };

  // Navigation handlers
  const handleItemClick = (item, type) => {
    let route = '';
    switch (type) {
      case 'rental':
        route = `/rentals/posting/${item.id}`;
        break;
      case 'seeking':
        route = `/rentals/seeking/${item.id}`;
        break;
      case 'companion':
        route = `/travel-companion/seeking/${item.id}`;
        break;
    }
    router.push(route);
    setIsOpen(false);
  };


  const handleLocationUniversityClick = (item, locationType) => {
    const locationName = (item.name || item).toLowerCase().replace(/\s+/g, '_');
    let paramKey = '';
    if (locationType === 'city') {
      paramKey = 'city';
    } else if (locationType === 'university') {
      paramKey = 'university';
    } else if (locationType === 'airport') {
      paramKey = 'airport';
    }

    let route = '';
    if (activeTab === 'rental') {
      route = `/rentals/posting?view=list&${paramKey}=${locationName}`;
    } else if (activeTab === 'seeking') {
      route = `/rentals/seeking?${paramKey}=${locationName}`;
    } else if (activeTab === 'companion') {
      route = `/travel-companion?${paramKey}=${locationName}`;
    }

    router.push(route);
    setIsOpen(false);
  };

  // Companion-specific location click handler
  const handleCompanionLocationClick = (locationValue, paramType) => {
    const locationName = locationValue.toLowerCase().replace(/\s+/g, '_');
    const route = `/travel-companion/seeking?${paramType}=${locationName}`;
    router.push(route);
    setIsOpen(false);
  };

  // Click outside and escape key handling
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Check if click is inside a search modal portal
      const isInsideSearchModal = event.target.closest('[data-search-modal-portal]');

      if (
        containerRef.current &&
        !containerRef.current.contains(event.target) &&
        !isInsideSearchModal
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Perform search when debounced query changes
  useEffect(() => {
    if (debouncedSearchQuery.trim()) {
      handleSearch();
    } else {
      setSearchResults(null);
    }
  }, [debouncedSearchQuery, handleSearch]);

  // Sample data (memoized to avoid recreating arrays on every render)
  const topCities = [
    "New York",
    "San Francisco / San Jose (Bay Area)",
    "Los Angeles",
    "Chicago",
    "Houston",
    "Dallas–Fort Worth",
    "Washington, D.C.",
    "Philadelphia",
    "Atlanta",
    "Boston"
  ];
  const topUniversities = [
    "New York University (NYU)",
    "Columbia University",
    "University of Southern California (USC)",
    "University of California Los Angeles (UCLA)",
    "Arizona State University (ASU)",
    "University of Houston",
    "University of Illinois at Chicago (UIC)",
    "Illinois Institute of Technology (IIT Chicago)",
    "University of Texas at Arlington (UTA)",
    "University of North Texas"
  ];
  const topAirports = [
    "Delhi – Indira Gandhi International Airport (DEL)",
    "Mumbai – Chhatrapati Shivaji Maharaj International Airport (BOM)",
    "Bengaluru – Kempegowda International Airport (BLR)",
    "Hyderabad – Rajiv Gandhi International Airport (HYD)",
    "Chennai – Chennai International Airport (MAA)"
  ];

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-full isolate z-40"
    >
      {/* Search Input */}
      <motion.div
        className={cn(
          "flex justify-between w-full items-center rounded-full px-2 sm:px-3 md:px-4 h-10 cursor-text bg-white border-[1px] border-[#DDDDDD] relative",
          isOpen
            ? "md:opacity-0 md:pointer-events-none"
            : "border border-gray-200"
        )}
        onClick={() => {
          setIsOpen(true);
          setTimeout(() => searchInputRef.current?.focus(), 0);
        }}
      >
        <input
          type="text"
          value={searchQuery}
          onChange={handleSearchInputChange}
          placeholder={placeholder}
          className="h-full w-full text-xs md:text-base text-gray-700 px-1 bg-transparent focus:outline-none"
        />
        {searchQuery ? (
          <button
            onClick={handleClearSearch}
            className="ml-auto p-1 hover:bg-gray-100 rounded-full transition-colors"
          >
            <IoClose color="#EE436B" className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        ) : (
          <IoSearch color="#EE436B" className="ml-auto w-5 h-5 md:w-6 md:h-6" />
        )}
        {showBorderBeam && (
          <BorderBeam
            duration={8}
            size={60}
            reverse={false}
            colorFrom="#EE436B"
            colorTo="transparent"
            borderWidth={1}
            initialOffset={4}
            {...borderBeamProps}
          />
        )}
      </motion.div>

      {/* Mobile Search Modal Portal */}
      <SearchModalPortal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        searchQuery={searchQuery}
        onSearchInputChange={handleSearchInputChange}
        loading={loading}
        searchResults={searchResults}
        placeholder={placeholder}
        topCities={topCities}
        topUniversities={topUniversities}
        topAirports={topAirports}
        handleCategorySelect={handleCategorySelect}
        handleSearch={handleSearch}
        renderMobileSection={renderMobileSection}
        tabs={tabs}
        activeTab={activeTab}
        handleTabChange={handleTabChange}
        handleItemClick={handleItemClick}
        handleLocationUniversityClick={handleLocationUniversityClick}
        handleCompanionLocationClick={handleCompanionLocationClick}
      />

      {/* Dropdown Content */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Desktop Tabbed Container */}
            <motion.div
              className="hidden md:block absolute top-0 w-full bg-white border border-gray-200 rounded-[15px] xl:rounded-[30px] z-40 overflow-hidden"
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              {/* Tabs */}
              <div className="flex  border-gray-200 bg-gray-100">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => handleTabChange(tab.id)}
                    className={cn(
                      "px-6 py-3 text-sm font-medium transition-all duration-200 relative border-b-2 cursor-pointer",
                      activeTab === tab.id
                        ? "text-[#EE436B] bg-white border-transparent"
                        : "text-gray-600 hover:text-gray-800 hover:bg-gray-100 border-transparent"
                    )}
                  >
                    {tab.label}
                    {activeTab === tab.id && (
                      <motion.div
                        className="absolute bottom-0 left-0 right-0 h-0.5 "
                        layoutId="activeTab"
                        transition={{ duration: 0.2 }}
                      />
                    )}
                  </button>
                ))}
              </div>
              {/* Search Bar Container */}
              <div className="px-3 py-2">
                <div
                  className={cn(
                    "flex justify-between w-full items-center rounded-full px-3 md:px-4 h-12   border border-gray-200"
                  )}
                >
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={handleSearchInputChange}
                    placeholder={placeholder}
                    className="h-full w-full text-sm md:text-base text-gray-700 px-2 bg-transparent focus:outline-none"
                    autoFocus
                  />
                  {searchQuery ? (
                    <button
                      onClick={handleClearSearch}
                      className="ml-auto p-1 hover:bg-gray-100 rounded-full transition-colors"
                    >
                      <IoClose
                        color="#EE436B"
                        className="w-5 h-5 md:w-6 md:h-6"
                      />
                    </button>
                  ) : (
                    <IoSearch
                      color="#EE436B"
                      className="ml-auto w-5 h-5 md:w-6 md:h-6"
                    />
                  )}
                </div>
              </div>
              {/* Results Content Area */}
              <div className="max-h-[420px] h-[305px] overflow-y-auto bg-white">
                {loading ? (
                  <div className="h-full flex flex-col items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-10 w-10 border-4 border-gray-200 border-t-[#EE436B]"></div>
                  </div>
                ) : searchResults ? (
                  <>
                    {/* Desktop API Results */}
                    {/* Cities - Show for rental and seeking tabs */}
                    {activeTab !== 'companion' && renderSection({
                      data: searchResults.data?.cities,
                      title: "CITIES",
                      icon: <MapPin className="w-[14px] h-[14px]" />,
                      renderItem: (city) => (
                        <div
                          key={city.id}
                          className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-100 border border-gray-200"
                          onClick={() => handleLocationUniversityClick(city, 'city')}
                        >
                          <div className="flex items-center ">
                            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100">
                              <MapPin className="w-5 h-5 text-gray-600" />
                            </div>
                            <div className="flex flex-col max-w-[80%] ml-3">
                              <div>
                                <div className="text-sm text-gray-800 font-medium">
                                  {city.name.charAt(0).toUpperCase() +
                                    city.name.slice(1)}
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <div className="text-sm text-gray-500 font-medium">
                                  {city.state}
                                </div>
                                <div className="text-sm text-gray-500 font-medium">
                                  {city.country}
                                </div>
                              </div>
                            </div>
                          </div>
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700">City</span>
                        </div>
                      ),
                    })}

                    {/* Universities - Show for rental and seeking tabs */}
                    {activeTab !== 'companion' && renderSection({
                      data: searchResults.data?.universities,
                      title: "UNIVERSITIES",
                      icon: <GraduationCap className="w-[14px] h-[14px]" />,
                      renderItem: (univ) => (
                        <div
                          key={univ.id}
                          className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-100 border border-gray-200"
                          onClick={() => handleLocationUniversityClick(univ, 'university')}
                        >
                          <div className="flex items-center ">
                            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100">
                              <GraduationCap className="w-5 h-5 text-gray-600" />
                            </div>
                            <div className="flex flex-col ml-3">
                              <div className="text-sm text-gray-800 font-medium">
                                {univ.name.charAt(0).toUpperCase() +
                                  univ.name.slice(1)}
                              </div>
                              <div className="flex gap-2">
                                <div className="text-sm text-gray-500 font-medium">
                                  {univ.city}
                                </div>
                                <div className="text-sm text-gray-500 font-medium">
                                  {univ.country}
                                </div>
                              </div>
                            </div>
                          </div>
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-700">University</span>
                        </div>
                      ),
                    })}

                    {/* Companion Tab Search Results */}
                    {activeTab === 'companion' && (
                      <>
                        {/* API Cities for Companion */}
                        {searchResults.data?.cities && (
                          <>
                            <div className="gap-[6px] flex items-center text-[13px] font-bold px-[24px] py-[3px] text-[#4b5563]">
                              <MapPin className="w-[14px]  text-gray-500" />
                              FROM CITIES
                            </div>
                            <div className="flex flex-wrap gap-[2px] px-[24px]  min-h-[30px] mb-2 ">
                              {searchResults.data.cities.map((city, index) => (
                                <div
                                  key={index}
                                  className="inline-flex items-center justify-center px-3 py-1 text-[13px] font-medium rounded-full cursor-pointer text-[#4b5563] gap-[6px] leading-[21px] w-max h-max hover:text-[#EE436B]"
                                  onClick={() => handleCompanionLocationClick(city.name, 'from_city')}
                                >
                                  {city.name}
                                </div>
                              ))}
                            </div>

                            <div className="gap-[6px] flex items-center text-[13px] font-bold px-[24px] py-[3px] text-[#4b5563]">
                              <MapPin className="w-[14px]  text-gray-500" />
                              TO CITIES
                            </div>
                            <div className="flex flex-wrap gap-[2px] px-[24px]  min-h-[30px] mb-2 ">
                              {searchResults.data.cities.map((city, index) => (
                                <div
                                  key={index}
                                  className="inline-flex items-center justify-center px-3 py-1 text-[13px] font-medium rounded-full cursor-pointer text-[#4b5563] gap-[6px] leading-[21px] w-max h-max hover:text-[#EE436B]"
                                  onClick={() => handleCompanionLocationClick(city.name, 'to_city')}
                                >
                                  {city.name}
                                </div>
                              ))}
                            </div>
                          </>
                        )}

                        {/* API Airports for Companion */}
                        {searchResults.data?.airports && (
                          <>
                            <div className=" gap-[6px] flex items-center text-[13px] font-bold px-[24px] py-[3px] text-[#4b5563] ">
                              <MapPin className="w-[14px]  text-gray-500" />
                              FROM AIRPORTS
                            </div>
                            <div className="flex flex-wrap gap-[2px] px-[24px]  min-h-[30px] mb-2 ">
                              {searchResults.data.airports.map((airport, index) => (
                                <div
                                  key={index}
                                  className="inline-flex items-center justify-center px-3 py-1 text-[13px] font-medium rounded-full cursor-pointer text-[#4b5563] gap-[6px] leading-[21px] w-max h-max hover:text-[#EE436B]"
                                  onClick={() => handleCompanionLocationClick(airport.airport_code || airport.airport_name, 'from_airport_code')}
                                >
                                  {airport.airport_name}
                                </div>
                              ))}
                            </div>

                            <div className=" gap-[6px] flex items-center text-[13px] font-bold px-[24px] py-[3px] text-[#4b5563] ">
                              <MapPin className="w-[14px]  text-gray-500" />
                              TO AIRPORTS
                            </div>
                            <div className="flex flex-wrap gap-[2px] px-[24px]  min-h-[30px] mb-2 ">
                              {searchResults.data.airports.map((airport, index) => (
                                <div
                                  key={index}
                                  className="inline-flex items-center justify-center px-3 py-1 text-[13px] font-medium rounded-full cursor-pointer text-[#4b5563] gap-[6px] leading-[21px] w-max h-max hover:text-[#EE436B]"
                                  onClick={() => handleCompanionLocationClick(airport.airport_code || airport.airport_name, 'to_airport_code')}
                                >
                                  {airport.airport_name}
                                </div>
                              ))}
                            </div>
                          </>
                        )}
                      </>
                    )}

                    {/* Active Tab Data */}
                    {activeTab === 'rental' && renderSection({
                      data: searchResults.data?.rental,
                      title: "RENTALS",
                      icon: <BedDouble className="w-[14px] h-[14px]" />,
                      renderItem: (rental) => (
                        <div
                          key={rental.id}
                          className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-100 border border-gray-200"
                          onClick={() => handleItemClick(rental, 'rental')}
                        >
                          <div className="flex items-center ">
                            <div className="w-8 h-8 flex items-center justify-center bg-[#f3f4f6] rounded-[8px] p-[4px]">
                              <BedDouble className="w-6 h-6 text-[#374151]" />
                            </div>
                            <div className="flex flex-col ml-[16px] ">
                              <div className="text-sm text-gray-800 font-medium">
                                {rental?.title.charAt(0).toUpperCase() +
                                  rental?.title.slice(1)}
                              </div>
                            </div>
                          </div>
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-purple-100 text-purple-700">Rental</span>
                        </div>
                      ),
                    })}

                    {activeTab === 'seeking' && renderSection({
                      data: searchResults.data?.seeking,
                      title: "SEEKING",
                      icon: <BedDouble className="w-[14px] h-[14px]" />,
                      renderItem: (seeking) => (
                        <div
                          key={seeking.id}
                          className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-100 border border-gray-200"
                          onClick={() => handleItemClick(seeking, 'seeking')}
                        >
                          <div className="flex items-center ">
                            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100">
                              <BedDouble className="w-5 h-5 text-gray-600" />
                            </div>
                            <div className="flex flex-col ml-3">
                              <div className="text-sm text-gray-800 font-medium">
                                {seeking?.title?.charAt(0).toUpperCase() +
                                  seeking?.title?.slice(1)}
                              </div>
                            </div>
                          </div>
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-orange-100 text-orange-700">Seeking</span>
                        </div>
                      ),
                    })}

                    {activeTab === 'companion' && renderSection({
                      data: searchResults.data?.companion,
                      title: "COMPANIONS",
                      icon: <BedDouble className="w-[14px] h-[14px]" />,
                      renderItem: (companion) => (
                        <div
                          key={companion.id}
                          className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-100 border border-gray-200"
                          onClick={() => handleItemClick(companion, 'companion')}
                        >
                          <div className="flex items-center ">
                            <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100">
                              <BedDouble className="w-5 h-5 text-gray-600" />
                            </div>
                            <div className="flex flex-col ml-3">
                              <div className="text-sm text-gray-800 font-medium">
                                {companion?.title?.charAt(0).toUpperCase() +
                                  companion?.title?.slice(1)}
                              </div>
                            </div>
                          </div>
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-700">Companion</span>
                        </div>
                      ),
                    })}

                    {!searchResults.data?.cities?.length &&
                      !searchResults.data?.universities?.length &&
                      !searchResults.data?.rental?.length &&
                      !searchResults.data?.seeking?.length &&
                      !searchResults.data?.companion?.length && (
                        <div className="px-6 py-12 text-center">
                          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                            <IoSearch className="text-gray-400" size={28} />
                          </div>
                          <p className="text-sm font-medium text-gray-900 mb-1">
                            No results found
                          </p>
                          <p className="text-xs text-gray-500">
                            Try searching for something else
                          </p>
                        </div>
                      )}
                  </>
                ) : (
                  <>
                    {/* Desktop Default Cities */}
                    <div className=" gap-[6px] flex items-center text-[13px] font-bold px-[24px] py-[3px] text-[#4b5563] ">
                      <MapPin className="w-[14px]  text-gray-500" />
                      {activeTab === 'companion' ? "FROM" : "TOP"} CITIES
                    </div>
                    <div className="flex flex-wrap gap-[2px] px-[24px]  min-h-[30px] mb-2">
                      {topCities.map((city, index) => (
                        <div
                          key={index}
                          className="inline-flex items-center justify-center px-3 py-1 text-[13px] font-medium rounded-full cursor-pointer text-[#4b5563] gap-[6px] leading-[21px] w-max h-max hover:text-[#EE436B]"
                          onClick={() => activeTab === 'companion' ? handleCompanionLocationClick(city, 'from_city') : handleLocationUniversityClick(city, 'city')}
                        >
                          {city}
                        </div>
                      ))}
                    </div>
                    {activeTab === 'companion' && <>  <div className=" gap-[6px] flex items-center text-[13px] font-bold px-[24px] py-[3px] text-[#4b5563] ">
                      <MapPin className="w-[14px]  text-gray-500" />
                      TO CITIES
                    </div>
                      <div className="flex flex-wrap gap-[2px] px-[24px]  min-h-[30px] mb-2 ">
                        {topCities.map((city, index) => (
                          <div
                            key={index}
                            className="inline-flex items-center justify-center px-3 py-1 text-[13px] font-medium rounded-full cursor-pointer text-[#4b5563] gap-[6px] leading-[21px] w-max h-max hover:text-[#EE436B]"
                            onClick={() => handleCompanionLocationClick(city, 'to_city')}
                          >
                            {city}
                          </div>
                        ))}
                      </div></>}

                    {activeTab === 'companion' && (
                      <>
                        <div className=" gap-[6px] flex items-center text-[13px] font-bold px-[24px] py-[3px] text-[#4b5563] ">
                          <MapPin className="w-[14px]  text-gray-500" />
                          FROM AIRPORTS
                        </div>
                        <div className="flex flex-wrap gap-[2px] px-[24px]  min-h-[30px] mb-2 ">
                          {topAirports.map((airport, index) => (
                            <div
                              key={index}
                              className="inline-flex items-center justify-center px-3 py-1 text-[13px] font-medium rounded-full cursor-pointer text-[#4b5563] gap-[6px] leading-[21px] w-max h-max hover:text-[#EE436B]"
                              onClick={() => handleCompanionLocationClick(airport.split('(')[1]?.replace(')', '') || airport, 'from_airport_code')}
                            >
                              {airport}
                            </div>
                          ))}
                        </div>

                        <div className=" gap-[6px] flex items-center text-[13px] font-bold px-[24px] py-[3px] text-[#4b5563] ">
                          <MapPin className="w-[14px]  text-gray-500" />
                          TO AIRPORTS
                        </div>
                        <div className="flex flex-wrap gap-[2px] px-[24px]  min-h-[30px] mb-2 ">
                          {topAirports.map((airport, index) => (
                            <div
                              key={index}
                              className="inline-flex items-center justify-center px-3 py-1 text-[13px] font-medium rounded-full cursor-pointer text-[#4b5563] gap-[6px] leading-[21px] w-max h-max hover:text-[#EE436B]"
                              onClick={() => handleCompanionLocationClick(airport.split('(')[1]?.replace(')', '') || airport, 'to_airport_code')}
                            >
                              {airport}
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {activeTab !== 'companion' && (<><div className=" gap-[6px] flex items-center text-[12px] font-bold px-[24px] py-[3px] text-[#4b5563] ">
                      <GraduationCap className="w-[14px] h-[14px] text-gray-500" />
                      TOP UNIVERSITIES ⚡
                    </div>
                      <div className="flex flex-wrap gap-[2px] px-[24px]  min-h-[30px] mb-2 ">
                        {topUniversities.map((univ, index) => (
                          <div
                            key={index}
                            className="inline-flex items-center justify-center px-3 py-1 text-[13px] font-medium rounded-full cursor-pointer text-[#4b5563] gap-[6px] leading-[21px] w-max h-max hover:text-[#EE436B]"
                            onClick={() => handleLocationUniversityClick(univ, 'university')}
                          >
                            {univ}
                          </div>
                        ))}
                      </div></>)}
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

// Helper function to render sections
function renderSection({ data, renderItem }) {
  if (!data?.length) return null;

  return (
    <>
      <div className="flex flex-col  min-h-[30px]">
        {data.map((item, index) => (
          <React.Fragment key={index}>{renderItem(item)}</React.Fragment>
        ))}
      </div>
    </>
  );
}

// Helper function to render mobile sections
function renderMobileSection({ data, title, icon, renderItem }) {
  if (!data?.length) return null;

  return (
    <div className="border-b border-gray-100">
      <div className="px-4 py-3 bg-gray-50 flex items-center gap-2 text-sm font-semibold text-gray-600">
        {icon}
        {title}
      </div>
      <div>
        {data.map((item, index) => (
          <React.Fragment key={index}>{renderItem(item)}</React.Fragment>
        ))}
      </div>
    </div>
  );
}

export default function SearchBarComponent({
  showBorderBeam = false,
  borderBeamProps = {},
  ...searchBarProps
}) {
  return (
    <div>
      <SearchBar
        showBorderBeam={showBorderBeam}
        borderBeamProps={borderBeamProps}
        {...searchBarProps}
      />
    </div>
  );
}
