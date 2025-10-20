"use client";

import React from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { IoSearch, IoClose } from "react-icons/io5";
import { MapPin, GraduationCap, BedDouble } from "lucide-react";

const SearchModalPortal = ({
  isOpen,
  onClose,
  searchQuery,
  onSearchInputChange,
  loading,
  searchResults,
  placeholder,
  topCities,
  topUniversities,
  topAirports,
  renderMobileSection,
  tabs,
  activeTab,
  handleTabChange,
  handleItemClick,
  handleLocationUniversityClick,
  handleCompanionLocationClick,
}) => {
  const handleClearSearch = () => {
    onSearchInputChange({ target: { value: "" } });
  };
  // Body scroll lock effect - must be called before early return
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }

    // Cleanup function to restore scroll when component unmounts
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);

  if (typeof window === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-white z-[9999] md:hidden flex flex-col"
          data-search-modal-portal
          initial={{ opacity: 0, y: "100%" }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: "100%" }}
          transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        >
          {/* Mobile Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
            <h2 className="text-lg font-semibold text-gray-900">Search</h2>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Mobile Tabs */}
          <div className="flex border-b border-gray-200 bg-gray-50">
            {tabs?.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`px-6 py-3 text-sm font-medium transition-all duration-200 relative border-b-2 ${
                  activeTab === tab.id
                    ? "text-[#EE436B] bg-white border-transparent"
                    : "text-gray-600 border-transparent"
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#EE436B]"
                    layoutId="mobileActiveTab"
                    transition={{ duration: 0.2 }}
                  />
                )}
              </button>
            ))}
          </div>

          {/* Mobile Search Input */}
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-center bg-gray-50 rounded-xl px-4 py-3">
              <input
                type="text"
                value={searchQuery}
                onChange={onSearchInputChange}
                placeholder={placeholder}
                className="flex-1 bg-transparent text-base text-gray-700 focus:outline-none"
                autoFocus
              />
              {searchQuery ? (
                <button
                  onClick={handleClearSearch}
                  className="p-1 hover:bg-gray-200 rounded-full transition-colors ml-2"
                >
                  <IoClose color="#EE436B" className="w-6 h-6" />
                </button>
              ) : (
                <IoSearch color="#EE436B" className="w-6 h-6 ml-2" />
              )}
            </div>
          </div>

          {/* Mobile Content */}
          <div className="flex-1 overflow-y-auto bg-white">
            {loading ? (
              <div className="flex flex-col items-center justify-center h-64 gap-2">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-[#EE436B]"></div>
                <p className="text-sm text-gray-500 mt-2">Searching...</p>
              </div>
            ) : searchResults ? (
              <>
                {/* Mobile API Results */}
                {/* Cities - Show for rental and seeking tabs */}
                {activeTab !== 'companion' && renderMobileSection({
                  data: searchResults.data?.cities,
                  title: "CITIES",
                  icon: <MapPin className="w-5 h-5" />,
                  renderItem: (city) => (
                    <div
                      key={city.id}
                      className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-50 border-b border-gray-100"
                      onClick={() => {
                        handleLocationUniversityClick(city, 'city');
                        onClose();
                      }}
                    >
                      <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100">
                        <MapPin className="w-5 h-5 text-gray-600" />
                      </div>
                      <div className="ml-3 flex-1">
                        <div className="text-sm font-medium text-gray-900">
                          {city.name.charAt(0).toUpperCase() + city.name.slice(1)}
                        </div>
                        <div className="text-xs text-gray-500">
                          {city.state}, {city.country}
                        </div>
                      </div>
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700">City</span>
                    </div>
                  ),
                })}

                {/* Universities - Show for rental and seeking tabs */}
                {activeTab !== 'companion' && renderMobileSection({
                  data: searchResults.data?.universities,
                  title: "UNIVERSITIES",
                  icon: <GraduationCap className="w-5 h-5" />,
                  renderItem: (univ) => (
                    <div
                      key={univ.id}
                      className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-50 border-b border-gray-100"
                      onClick={() => {
                        handleLocationUniversityClick(univ, 'university');
                        onClose();
                      }}
                    >
                      <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100">
                        <GraduationCap className="w-5 h-5 text-gray-600" />
                      </div>
                      <div className="ml-3 flex-1">
                        <div className="text-sm font-medium text-gray-900">
                          {univ.name.charAt(0).toUpperCase() + univ.name.slice(1)}
                        </div>
                        <div className="text-xs text-gray-500">
                          {univ.city}, {univ.country}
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
                        {renderMobileSection({
                          data: searchResults.data.cities,
                          title: "FROM CITIES",
                          icon: <MapPin className="w-5 h-5" />,
                          renderItem: (city) => (
                            <div
                              key={`from-${city.id}`}
                              className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-50 border-b border-gray-100"
                              onClick={() => {
                                handleCompanionLocationClick(city.name, 'from_city');
                                onClose();
                              }}
                            >
                              <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100">
                                <MapPin className="w-5 h-5 text-gray-600" />
                              </div>
                              <div className="ml-3 flex-1">
                                <div className="text-sm font-medium text-gray-900">
                                  {city.name.charAt(0).toUpperCase() + city.name.slice(1)}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {city.state}, {city.country}
                                </div>
                              </div>
                              <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700">From City</span>
                            </div>
                          ),
                        })}

                        {renderMobileSection({
                          data: searchResults.data.cities,
                          title: "TO CITIES",
                          icon: <MapPin className="w-5 h-5" />,
                          renderItem: (city) => (
                            <div
                              key={`to-${city.id}`}
                              className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-50 border-b border-gray-100"
                              onClick={() => {
                                handleCompanionLocationClick(city.name, 'to_city');
                                onClose();
                              }}
                            >
                              <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100">
                                <MapPin className="w-5 h-5 text-gray-600" />
                              </div>
                              <div className="ml-3 flex-1">
                                <div className="text-sm font-medium text-gray-900">
                                  {city.name.charAt(0).toUpperCase() + city.name.slice(1)}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {city.state}, {city.country}
                                </div>
                              </div>
                              <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-700">To City</span>
                            </div>
                          ),
                        })}
                      </>
                    )}

                    {/* API Airports for Companion */}
                    {searchResults.data?.airports && (
                      <>
                        {renderMobileSection({
                          data: searchResults.data.airports,
                          title: "FROM AIRPORTS",
                          icon: <MapPin className="w-5 h-5" />,
                          renderItem: (airport) => (
                            <div
                              key={`from-airport-${airport.id || airport.airport_name}`}
                              className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-50 border-b border-gray-100"
                              onClick={() => {
                                handleCompanionLocationClick(airport.airport_code || airport.airport_name, 'from_airport_code');
                                onClose();
                              }}
                            >
                              <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100">
                                <MapPin className="w-5 h-5 text-gray-600" />
                              </div>
                              <div className="ml-3 flex-1">
                                <div className="text-sm font-medium text-gray-900">
                                  {airport.airport_name}
                                </div>
                                {airport.airport_code && (
                                  <div className="text-xs text-gray-500">
                                    {airport.airport_code}
                                  </div>
                                )}
                              </div>
                              <span className="px-2 py-1 text-xs font-medium rounded-full bg-orange-100 text-orange-700">From Airport</span>
                            </div>
                          ),
                        })}

                        {renderMobileSection({
                          data: searchResults.data.airports,
                          title: "TO AIRPORTS",
                          icon: <MapPin className="w-5 h-5" />,
                          renderItem: (airport) => (
                            <div
                              key={`to-airport-${airport.id || airport.airport_name}`}
                              className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-50 border-b border-gray-100"
                              onClick={() => {
                                handleCompanionLocationClick(airport.airport_code || airport.airport_name, 'to_airport_code');
                                onClose();
                              }}
                            >
                              <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100">
                                <MapPin className="w-5 h-5 text-gray-600" />
                              </div>
                              <div className="ml-3 flex-1">
                                <div className="text-sm font-medium text-gray-900">
                                  {airport.airport_name}
                                </div>
                                {airport.airport_code && (
                                  <div className="text-xs text-gray-500">
                                    {airport.airport_code}
                                  </div>
                                )}
                              </div>
                              <span className="px-2 py-1 text-xs font-medium rounded-full bg-purple-100 text-purple-700">To Airport</span>
                            </div>
                          ),
                        })}
                      </>
                    )}
                  </>
                )}

                {/* Active Tab Data */}
                {activeTab === 'rental' && renderMobileSection({
                  data: searchResults.data?.rental,
                  title: "RENTALS",
                  icon: <BedDouble className="w-5 h-5" />,
                  renderItem: (rental) => (
                    <div
                      key={rental.id}
                      className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-50 border-b border-gray-100"
                      onClick={() => {
                        handleItemClick(rental, 'rental');
                        onClose();
                      }}
                    >
                      <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100">
                        <BedDouble className="w-5 h-5 text-gray-600" />
                      </div>
                      <div className="ml-3 flex-1">
                        <div className="text-sm font-medium text-gray-900">
                          {rental?.title?.charAt(0).toUpperCase() + rental?.title?.slice(1)}
                        </div>
                      </div>
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-purple-100 text-purple-700">Rental</span>
                    </div>
                  ),
                })}

                {activeTab === 'seeking' && renderMobileSection({
                  data: searchResults.data?.seeking,
                  title: "SEEKING",
                  icon: <BedDouble className="w-5 h-5" />,
                  renderItem: (seeking) => (
                    <div
                      key={seeking.id}
                      className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-50 border-b border-gray-100"
                      onClick={() => {
                        handleItemClick(seeking, 'seeking');
                        onClose();
                      }}
                    >
                      <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100">
                        <BedDouble className="w-5 h-5 text-gray-600" />
                      </div>
                      <div className="ml-3 flex-1">
                        <div className="text-sm font-medium text-gray-900">
                          {seeking?.title?.charAt(0).toUpperCase() + seeking?.title?.slice(1)}
                        </div>
                      </div>
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-orange-100 text-orange-700">Seeking</span>
                    </div>
                  ),
                })}

                {activeTab === 'companion' && renderMobileSection({
                  data: searchResults.data?.companion,
                  title: "COMPANIONS",
                  icon: <BedDouble className="w-5 h-5" />,
                  renderItem: (companion) => (
                    <div
                      key={companion.id}
                      className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-50 border-b border-gray-100"
                      onClick={() => {
                        handleItemClick(companion, 'companion');
                        onClose();
                      }}
                    >
                      <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100">
                        <BedDouble className="w-5 h-5 text-gray-600" />
                      </div>
                      <div className="ml-3 flex-1">
                        <div className="text-sm font-medium text-gray-900">
                          {companion?.title?.charAt(0).toUpperCase() + companion?.title?.slice(1)}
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
                  !searchResults.data?.companion?.length &&
                  !searchResults.data?.airports?.length && (
                    <div className="flex flex-col items-center justify-center h-64">
                      <div className="w-20 h-20 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                        <IoSearch className="text-gray-400" size={32} />
                      </div>
                      <p className="text-lg font-medium text-gray-900 mb-2">No results found</p>
                      <p className="text-sm text-gray-500">Try searching for something else</p>
                    </div>
                  )}
              </>
            ) : (
              <>
                {/* Mobile Default Content */}
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-4 text-sm font-semibold text-gray-600">
                    <MapPin className="w-4 h-4" />
                    {activeTab === 'companion' ? "FROM" : "TOP"} CITIES ⚡
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {topCities.map((city, index) => (
                      <button
                        key={index}
                        className="px-4 py-2 text-sm font-medium rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                        onClick={() => {
                          if (activeTab === 'companion') {
                            handleCompanionLocationClick(city, 'from_city');
                          } else {
                            handleLocationUniversityClick(city, 'city');
                          }
                          onClose();
                        }}
                      >
                        {city}
                      </button>
                    ))}
                  </div>
                </div>

                {activeTab === 'companion' && (
                  <>
                    <div className="p-4 border-t border-gray-100">
                      <div className="flex items-center gap-2 mb-4 text-sm font-semibold text-gray-600">
                        <MapPin className="w-4 h-4" />
                        TO CITIES ⚡
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {topCities.map((city, index) => (
                          <button
                            key={index}
                            className="px-4 py-2 text-sm font-medium rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                            onClick={() => {
                              handleCompanionLocationClick(city, 'to_city');
                              onClose();
                            }}
                          >
                            {city}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 border-t border-gray-100">
                      <div className="flex items-center gap-2 mb-4 text-sm font-semibold text-gray-600">
                        <MapPin className="w-4 h-4" />
                        FROM AIRPORTS ⚡
                      </div>
                      <div className="space-y-2">
                        {topAirports?.slice(0, 5).map((airport, index) => (
                          <button
                            key={index}
                            className="w-full text-left p-3 text-sm bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                            onClick={() => {
                              handleCompanionLocationClick(airport.split('(')[1]?.replace(')', '') || airport, 'from_airport_code');
                              onClose();
                            }}
                          >
                            {airport}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 border-t border-gray-100">
                      <div className="flex items-center gap-2 mb-4 text-sm font-semibold text-gray-600">
                        <MapPin className="w-4 h-4" />
                        TO AIRPORTS ⚡
                      </div>
                      <div className="space-y-2">
                        {topAirports?.slice(0, 5).map((airport, index) => (
                          <button
                            key={index}
                            className="w-full text-left p-3 text-sm bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                            onClick={() => {
                              handleCompanionLocationClick(airport.split('(')[1]?.replace(')', '') || airport, 'to_airport_code');
                              onClose();
                            }}
                          >
                            {airport}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {activeTab !== 'companion' && (
                  <div className="p-4 border-t border-gray-100">
                    <div className="flex items-center gap-2 mb-4 text-sm font-semibold text-gray-600">
                      <GraduationCap className="w-4 h-4" />
                      TOP UNIVERSITIES ⚡
                    </div>
                    <div className="space-y-2">
                      {topUniversities.slice(0, 5).map((univ, index) => (
                        <button
                          key={index}
                          className="w-full text-left p-3 text-sm bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                          onClick={() => {
                            handleLocationUniversityClick(univ, 'university');
                            onClose();
                          }}
                        >
                          {univ}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default SearchModalPortal;