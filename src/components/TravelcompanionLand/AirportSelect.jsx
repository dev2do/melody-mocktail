'use client';

import React, { useState, useEffect, useRef } from "react";
import debounce from "lodash.debounce";
import Cookies from "js-cookie";
import api from "@/lib/axios";
function AirportSelect({ selected, onSelect, placeholder }) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState([]);
  const wrapperRef = useRef(null);

  const fallbackAirports = [
    { airport_code: "HYD", city: "Hyderabad", airport_name: "Rajiv Gandhi International Airport" },
    { airport_code: "DEL", city: "New Delhi", airport_name: "Indira Gandhi International Airport" },
    { airport_code: "BOM", city: "Mumbai", airport_name: "Chhatrapati Shivaji Maharaj International Airport" },
    { airport_code: "BLR", city: "Bengaluru", airport_name: "Kempegowda International Airport" },
    { airport_code: "MAA", city: "Chennai", airport_name: "Chennai International Airport" },
  ];


useEffect(() => {
  const fetchAirports = async () => {
    if (!isOpen) {
      setOptions(fallbackAirports);
      return;
    }

    if (!query) {
      setOptions(fallbackAirports);
      return;
    }

    try {
      const token = Cookies.get("userToken") || "";

      const res = await api.get(
        `/api/v1/travel-companion/airports/search?query=${encodeURIComponent(query)}`,
        {
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
          },
        }
      );

      setOptions(res.data?.airports?.length > 0 ? res.data.airports : []);
    } catch {
      setOptions(fallbackAirports);
    }
  };

  const debouncedFetch = debounce(fetchAirports, 300);
  debouncedFetch();

  const handleClickOutside = (event) => {
    if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
      setIsOpen(false);
    }
  };

  document.addEventListener("mousedown", handleClickOutside);

  return () => {
    debouncedFetch.cancel();
    document.removeEventListener("mousedown", handleClickOutside);
  };
}, [query, isOpen]);


  return (
    <div ref={wrapperRef} className="">
      <div
        className="flex gap-2 items-center text-sm  xl:border-0 border border-gray-400 px-4 py-2 rounded-full w-auto cursor-pointer select-none text-[#000000]"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        {selected ? `${selected.city} (${selected.airport_code})` : placeholder}
      </div>

      {isOpen && (
        <div className="absolute mt-2 bg-white shadow-lg rounded-lg w-[250px] z-10">
          <input
            type="text"
            autoFocus
            className="w-full p-2 border-b border-gray-200"
            placeholder="Search airport..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <ul className="max-h-60 overflow-y-auto">
            {options.length === 0 && !query && (
              <li className="p-2 text-gray-500">Loading airports...</li>
            )}
            {options.map((a) => (
              <li
                key={a.airport_code}
                className="p-2 hover:bg-gray-100 cursor-pointer"
                onClick={() => {
                  onSelect(a);
                  setIsOpen(false);
                  setQuery('');
                }}
              >
                {a.city} - {a.airport_code} <span className="text-xs text-gray-500">({a.airport_name})</span>
              </li>
            ))}
            {options.length === 0 && query && (
              <li className="p-2 text-gray-500">No airports found</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

export default AirportSelect;
