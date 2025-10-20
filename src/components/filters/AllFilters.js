"use client"
import { X, Funnel, Check, Search, MapPin, Plane } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect, useRef } from "react";
import { Calendar } from "@/components/ui/calendar";
import api from "@/lib/axios";

const AllFilter = ({
  filter,
  isSelected,
  displayValue,
  handleSelect,
  handleReset,
  handleClearAll,
  openPopupKey,
  setOpenPopupKey,
  selectedLeftKey,
  setSelectedLeftKey,
  popupFilters,
  searchParams,
}) => {
  const getSelectedValue = (filterKey) => {
    return searchParams?.get(filterKey) || null;
  };

  const [selectedOptions, setSelectedOptions] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [searchQueries, setSearchQueries] = useState({});
  const [searchOptions, setSearchOptions] = useState({});
  const [searchLoading, setSearchLoading] = useState({});
  const searchTimeoutRef = useRef({});

  useEffect(() => {
    const selected = [];
    popupFilters.forEach((f) => {
      const value = searchParams?.get(f.key);
      if (value) {
        selected.push(value);
      }
    });
    setSelectedOptions(selected);
  }, [searchParams, popupFilters]);

  useEffect(() => {
    if (!openPopupKey) {
      setSelectedLeftKey(popupFilters[0]?.key); 
    }
  }, [openPopupKey, popupFilters, setSelectedLeftKey]);

  // Initialize default options for location searches
  useEffect(() => {
    const initializeLocationOptions = () => {
      const cityOptions = [
        { city: 'London', state: 'England', country: 'GB' },
        { city: 'Dublin', state: 'Leinster', country: 'IE' },
        { city: 'Melbourne', state: 'Victoria', country: 'AU' },
        { city: 'Toronto', state: 'Ontario', country: 'CA' },
        { city: 'Manchester', state: 'England', country: 'GB' },
        { city: 'Birmingham', state: 'England', country: 'GB' },
        { city: 'Sydney', state: 'New South Wales', country: 'AU' },
        { city: 'Chicago', state: 'Illinois', country: 'US' },
        { city: 'New York', state: 'New York', country: 'US' },
        { city: 'Los Angeles', state: 'California', country: 'US' }
      ];

      const airportOptions = [
        { airport_code: 'LHR', airport_name: 'London Heathrow', city: 'London', country: 'GB' },
        { airport_code: 'DUB', airport_name: 'Dublin', city: 'Dublin', country: 'IE' },
        { airport_code: 'MEL', airport_name: 'Melbourne', city: 'Melbourne', country: 'AU' },
        { airport_code: 'YYZ', airport_name: 'Toronto Pearson', city: 'Toronto', country: 'CA' },
        { airport_code: 'MAN', airport_name: 'Manchester', city: 'Manchester', country: 'GB' },
        { airport_code: 'BHX', airport_name: 'Birmingham', city: 'Birmingham', country: 'GB' },
        { airport_code: 'SYD', airport_name: 'Sydney', city: 'Sydney', country: 'AU' },
        { airport_code: 'ORD', airport_name: 'Chicago O\'Hare', city: 'Chicago', country: 'US' },
        { airport_code: 'JFK', airport_name: 'New York JFK', city: 'New York', country: 'US' },
        { airport_code: 'LAX', airport_name: 'Los Angeles', city: 'Los Angeles', country: 'US' }
      ];

      setSearchOptions({
        city_search: cityOptions,
        city: cityOptions,
        from_city: cityOptions,
        to_city: cityOptions,
        airport_search: airportOptions,
        from_airport_code: airportOptions,
        to_airport_code: airportOptions
      });
    };

    initializeLocationOptions();
  }, []);

  const handleDateSelect = (date) => {
    if (date) {
      setSelectedDate(date);
      handleSelect("available_from_date", date);
    }
  };

  const searchLocationOptions = async (query, type) => {
    if (!query.trim()) {
      // Reset to default options
      const defaultOptions = (type === "city_search" || type === "city" || type === "from_city" || type === "to_city")
        ? [
            { city: 'London', state: 'England', country: 'GB' },
            { city: 'Dublin', state: 'Leinster', country: 'IE' },
            { city: 'Melbourne', state: 'Victoria', country: 'AU' },
            { city: 'Toronto', state: 'Ontario', country: 'CA' },
            { city: 'Manchester', state: 'England', country: 'GB' },
            { city: 'Birmingham', state: 'England', country: 'GB' },
            { city: 'Sydney', state: 'New South Wales', country: 'AU' },
            { city: 'Chicago', state: 'Illinois', country: 'US' },
            { city: 'New York', state: 'New York', country: 'US' },
            { city: 'Los Angeles', state: 'California', country: 'US' }
          ]
        : [
            { airport_code: 'LHR', airport_name: 'London Heathrow', city: 'London', country: 'GB' },
            { airport_code: 'DUB', airport_name: 'Dublin', city: 'Dublin', country: 'IE' },
            { airport_code: 'MEL', airport_name: 'Melbourne', city: 'Melbourne', country: 'AU' },
            { airport_code: 'YYZ', airport_name: 'Toronto Pearson', city: 'Toronto', country: 'CA' },
            { airport_code: 'MAN', airport_name: 'Manchester', city: 'Manchester', country: 'GB' },
            { airport_code: 'BHX', airport_name: 'Birmingham', city: 'Birmingham', country: 'GB' },
            { airport_code: 'SYD', airport_name: 'Sydney', city: 'Sydney', country: 'AU' },
            { airport_code: 'ORD', airport_name: 'Chicago O\'Hare', city: 'Chicago', country: 'US' },
            { airport_code: 'JFK', airport_name: 'New York JFK', city: 'New York', country: 'US' },
            { airport_code: 'LAX', airport_name: 'Los Angeles', city: 'Los Angeles', country: 'US' }
          ];
      
      setSearchOptions(prev => ({
        ...prev,
        [type]: defaultOptions
      }));
      return;
    }

    try {
      setSearchLoading(prev => ({ ...prev, [type]: true }));
      const response = await api.get(`/api/v1/search/airports?query=${encodeURIComponent(query)}`);
      if (response.data && response.data.airports) {
        setSearchOptions(prev => ({
          ...prev,
          [type]: response.data.airports
        }));
      }
    } catch (error) {
      console.error("Error searching:", error);
    } finally {
      setSearchLoading(prev => ({ ...prev, [type]: false }));
    }
  };

  const handleLocationSearchChange = (e, fieldKey) => {
    const query = e.target.value;
    setSearchQueries((prev) => ({
      ...prev,
      [fieldKey]: query,
    }));

    // Clear previous timeout
    if (searchTimeoutRef.current[fieldKey]) {
      clearTimeout(searchTimeoutRef.current[fieldKey]);
    }

    // Debounce search
    searchTimeoutRef.current[fieldKey] = setTimeout(() => {
      searchLocationOptions(query, fieldKey);
    }, 300);
  };

  const handleLocationOptionSelect = (option, fieldKey) => {
    let value;
    if (fieldKey === "city_search" || fieldKey === "city" || fieldKey === "from_city" || fieldKey === "to_city") {
      value = option.city;
    } else if (fieldKey === "airport_search" || fieldKey === "from_airport_code" || fieldKey === "to_airport_code") {
      value = option.airport_code;
    }
    handleSelect(fieldKey, value);
  };

  const isBulletField = (field) =>
    ["budget", "lease_duration", "sublease", "sort_by"].includes(field.key);

  const hasSearchInput = (field) =>
    ["property_type", "rental_type", "city_search", "airport_search", "city", "from_city", "to_city", "from_airport_code", "to_airport_code"].includes(field.key);
  
  const isLocationSearch = (field) =>
    ["city_search", "airport_search", "city", "from_city", "to_city", "from_airport_code", "to_airport_code"].includes(field.key);

  const capitalizeWords = (str) =>
    str.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());

  return (
    <div key={filter.key}>
      <button
        onClick={() => setOpenPopupKey(filter.key)}
        className={cn(
          "text-xs px-3 py-1 h-7 rounded-full min-w-max focus:outline-none focus:ring-1 cursor-pointer transition-colors inline-flex items-center gap-2",
          isSelected || selectedOptions.length > 0
            ? "border border-[#EE436B] bg-[#EE436B]/5 text-[#EE436B]"
            : "border border-gray-300 bg-white text-gray-700 hover:border-[#EE436B]"
        )}
      >
        <span className="inline-flex items-center gap-2">
          <Funnel className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">
            {displayValue || filter.name}
          </span>
          {selectedOptions.length > 0 && (
            <span className="text-x text-[#EE436B] px-1.5 whitespace-nowrap">
              ({selectedOptions.length})
            </span>
          )}
        </span>

        {isSelected && (
          <X
            className="h-5 w-5 ml-1 hover:bg-[#EE436B]/10 rounded-full p-0.5 shrink-0"
            onClick={(e) => {
              e.stopPropagation();
              handleReset(filter.key);
            }}
          />
        )}
      </button>

      {openPopupKey === filter.key && (
        <div className="fixed inset-0 z-50 flex items-start xl:items-center justify-center bg-black/50 transition-opacity duration-300 ease-out">
          <div className="bg-white rounded-lg shadow-lg h-[calc(100vh-88px-72px)] mt-[88px] lg:max-h-[95vh] justify-between flex flex-col w-[100%] lg:w-[50vw] lg:h-auto relative transform transition-transform duration-300 ease-out scale-95 animate-popup">
            <div className="flex justify-between items-center w-full border-b border-gray-300 p-4 py-5">
              <h1 className="text-[18px] font-bold">Filter</h1>
              <button
                onClick={() => setOpenPopupKey(null)}
                className="text-gray-500"
              >
                <X className="w-6 h-6 cursor-pointer" />
              </button>
            </div>

            <div className="flex flex-col h-full ">
              <div className="flex flex-1 ">
                {/* Left Panel */}
                <div className="w-1/3 border-r border-gray-300 overflow-y-auto max-h-[50vh]">
                  {popupFilters.map((f) => {
                    const hasSelectedValue = !!searchParams?.get(f.key);

                    return (
                      <div
                        key={f.key}
                        onClick={() => setSelectedLeftKey(f.key)}
                        className={`px-4 py-3 cursor-pointer border-b flex items-center justify-between p-[16px] bg-[#f9fafb] text-[14px] h-[50px] text-sm 
                        ${
                          selectedLeftKey === f.key
                            ? "bg-gray-100 font-medium text-[#e53863] "
                            : "text-gray-700"
                        }`}
                      >
                        {capitalizeWords(f.name)}
                        {hasSelectedValue && (
                          <Check className="w-4 h-4 text-[#e53863] mr-2" />
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Right Panel */}
                <div className="flex-1 flex flex-col max-h-[50vh]">
                  {(() => {
                    const selectedCategory = popupFilters.find(
                      (f) => f.key === selectedLeftKey
                    );
                    if (!selectedCategory) return null;

                    if (selectedLeftKey === "available_from_date") {
                      return (
                        <div className="p-4">
                          <Calendar
                            mode="single"
                            selected={selectedDate}
                            onSelect={handleDateSelect}
                            disabled={(date) => date < new Date()}
                            initialFocus
                            className="w-[300px] lg:w-[300px]"
                          />
                        </div>
                      );
                    }

                    const searchQuery =
                      searchQueries[selectedLeftKey]?.toLowerCase() || "";

                    // Handle location search options vs regular filter options
                    const options = isLocationSearch(selectedCategory)
                      ? searchOptions[selectedLeftKey] || []
                      : Array.isArray(selectedCategory.options)
                      ? selectedCategory.options.filter((opt) =>
                          opt.name.toLowerCase().includes(searchQuery)
                        )
                      : [];

                    return (
                      <>
                        {/* Sticky Header with Title and Search */}
                        <div className="sticky top-0 bg-white z-10 p-3">
                          <h1 className="text-lg font-semibold mb-4 ml-2.5">
                            {capitalizeWords(selectedCategory.name)}
                          </h1>
                          {/* 🔍 Search Input for supported fields */}
                          {hasSearchInput(selectedCategory) && (
                            <div className="relative w-full">
                              {isLocationSearch(selectedCategory) ? (
                                (selectedLeftKey === "city_search" || selectedLeftKey === "city" || selectedLeftKey === "from_city" || selectedLeftKey === "to_city") ? (
                                  <MapPin className="absolute w-5 h-5 left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                ) : (
                                  <Plane className="absolute w-5 h-5 left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                )
                              ) : (
                                <Search className="absolute w-5 h-5 left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                              )}

                              <input
                                type="text"
                                value={searchQueries[selectedLeftKey] || ""}
                                onChange={(e) =>
                                  isLocationSearch(selectedCategory)
                                    ? handleLocationSearchChange(e, selectedLeftKey)
                                    : setSearchQueries((prev) => ({
                                        ...prev,
                                        [selectedLeftKey]: e.target.value,
                                      }))
                                }
                                placeholder={
                                  isLocationSearch(selectedCategory)
                                    ? `Search ${(selectedLeftKey === "city_search" || selectedLeftKey === "city" || selectedLeftKey === "from_city" || selectedLeftKey === "to_city") ? "cities" : "airports"}...`
                                    : selectedLeftKey === "rental_type" 
                                      ? "Search rental types..."
                                      : selectedLeftKey === "property_type"
                                        ? "Search property types..."
                                        : "Search..."
                                }
                                className="pl-10 pr-10 w-full px-3 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-1 focus:ring-[#e53863]"
                              />

                              <X
                                className="absolute right-3 top-1/2 w-5 h-5 transform -translate-y-1/2 cursor-pointer text-gray-400 hover:text-gray-600"
                                onClick={() => {
                                  setSearchQueries((prev) => ({
                                    ...prev,
                                    [selectedLeftKey]: "",
                                  }));
                                  if (isLocationSearch(selectedCategory)) {
                                    searchLocationOptions("", selectedLeftKey);
                                  }
                                }}
                              />
                            </div>
                          )}
                        </div>

                        {/* Scrollable Options */}
                        <div className="flex-1 overflow-y-auto p-4 pt-0">
                          {searchLoading[selectedLeftKey] ? (
                            <div className="p-3 text-center text-gray-500">
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900 mx-auto"></div>
                              <span className="mt-1 block text-xs">Searching...</span>
                            </div>
                          ) : options.length === 0 ? (
                            <div className="text-gray-500 text-sm p-3 italic">
                              {searchQueries[selectedLeftKey] 
                                ? 'No results found' 
                                : 'No options available for this category.'}
                            </div>
                          ) : (
                            options.map((option, index) => {
                            const isLocationItem = isLocationSearch(selectedCategory);
                            const optionKey = isLocationItem 
                              ? (option._id || option.airport_code || option.city || index)
                              : option.value;
                            
                            const currentValue = getSelectedValue(selectedLeftKey);
                            const optionValue = isLocationItem 
                              ? ((selectedLeftKey === "city_search" || selectedLeftKey === "city" || selectedLeftKey === "from_city" || selectedLeftKey === "to_city") ? option.city : option.airport_code)
                              : option.value;
                            const isSelected = currentValue === optionValue;
                            
                            return (
                              <div
                                key={optionKey}
                                onClick={() => {
                                  if (isLocationItem) {
                                    if (isSelected) {
                                      handleReset(selectedLeftKey);
                                    } else {
                                      handleLocationOptionSelect(option, selectedLeftKey);
                                    }
                                  } else {
                                    if (isSelected) {
                                      handleReset(selectedLeftKey);
                                    } else {
                                      handleSelect(selectedLeftKey, option.value);
                                    }
                                  }
                                }}
                                className="hover:bg-gray-50"
                              >
                                <div className="flex items-center p-3 gap-2 rounded cursor-pointer">
                                  {isLocationItem ? (
                                    (selectedLeftKey === "city_search" || selectedLeftKey === "city" || selectedLeftKey === "from_city" || selectedLeftKey === "to_city") ? (
                                      <>
                                        <MapPin className="w-3 h-3 text-gray-400 flex-shrink-0" />
                                        <div className="flex-1 min-w-0">
                                          <div className={cn(
                                            "font-medium truncate",
                                            isSelected ? "text-[#EE436B]" : "text-gray-900"
                                          )}>
                                            {option.city}
                                          </div>
                                        </div>
                                        <div className="text-xs text-gray-400">{option.country}</div>
                                      </>
                                    ) : (
                                      <>
                                        <Plane className="w-3 h-3 text-gray-400 flex-shrink-0" />
                                        <div className="flex-1 min-w-0">
                                          <div className={cn(
                                            "font-medium truncate",
                                            isSelected ? "text-[#EE436B]" : "text-gray-900"
                                          )}>
                                            {option.airport_code}
                                          </div>
                                          <div className="text-xs text-gray-500 truncate">{option.airport_name}</div>
                                        </div>
                                        <div className="text-xs text-gray-400">{option.country}</div>
                                      </>
                                    )
                                  ) : (
                                    <>
                                      {isBulletField(selectedCategory) && (
                                        <div
                                          className={cn(
                                            "w-4 h-4 rounded-full border-2 flex items-center justify-center",
                                            isSelected
                                              ? "border-[#e53863]"
                                              : "border-gray-300"
                                          )}
                                        >
                                          {isSelected && (
                                            <div className="w-2 h-2 bg-[#e53863] rounded-full"></div>
                                          )}
                                        </div>
                                      )}

                                      <div
                                        className={cn(
                                          "flex-1",
                                          "text-lg",
                                          !isBulletField(selectedCategory) && isSelected
                                            ? "text-[#EE436B]"
                                            : "text-gray-900"
                                        )}
                                      >
                                        {option.name}
                                      </div>
                                    </>
                                  )}
                                </div>
                              </div>
                            );
                          })
                          )}
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>

              {/* Bottom Buttons */}
              <div
                className="flex justify-between items-center border-t border-gray-300 p-[16px]"
                style={{ boxShadow: "0 -4px 6px -1px rgba(0, 0, 0, 0.1)" }}
              >
                <button
                  onClick={handleClearAll}
                  className="text-gray-500 cursor-pointer h-[48px] text-[14px] px-[24px] py-[16px]"
                >
                  Clear All
                </button>
                <button
                  className="bg-[#e53863] cursor-pointer text-white h-[48px] min-w-[15vw] px-6 py-2 rounded-lg text-sm"
                  onClick={() => setOpenPopupKey(null)} // Close popup on Show results
                >
                  Show results
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllFilter;
