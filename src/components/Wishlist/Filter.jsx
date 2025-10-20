import React, { useState } from 'react';
import { FaChevronDown } from 'react-icons/fa';

export default function Filter({ activeTab, setActiveTab }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const tabs = ['Housing', 'Legal', 'Travel Companion', 'Events'];

  const toggleDropdown = () => {
    setDropdownOpen((prev) => !prev);
  };

  const handleSelect = (tab) => {
    setActiveTab(tab);
    setDropdownOpen(false);
  };

  return (
    <div className="w-full px-3 xl:px-5 py-3 flex flex-col">
      <h1 className="text-lg font-semibold">Wishlist</h1>

      {/* Mobile Custom Dropdown */}
      <div className="mt-10 w-full relative xl:hidden">
        <button
          onClick={toggleDropdown}
          className="w-full flex items-center justify-between h-[48px] border border-gray-200 rounded-xl px-4 text-sm text-gray-700 shadow-sm bg-white"
        >
          {activeTab}
          <FaChevronDown className="text-sm text-gray-500" />
        </button>

        {dropdownOpen && (
          <div className="absolute mt-2 w-full bg-white rounded-xl shadow-lg border border-gray-200 z-10">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => handleSelect(tab)}
                className={`w-full text-left px-4 py-3  text-sm font-medium rounded-xl hover:bg-gray-100 ${
                  tab === activeTab ? 'bg-[#F4F6F8] text-black' : 'text-slate-600'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Desktop Tabs */}
      <div className="hidden xl:flex mt-10 w-full bg-[#F4F6F8] rounded-xl items-center gap-10 px-2 py-2">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 h-[40px] mx-1 rounded-lg cursor-pointer text-sm font-medium transition-all duration-200 ${
              activeTab === tab ? 'bg-white text-black shadow-sm' : 'text-slate-500'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>
    </div>
  );
}
