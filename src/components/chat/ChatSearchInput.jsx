import React from "react";
import { IconSearch } from "@tabler/icons-react";

/**
 * Reusable search input component for chat sidebar
 * @param {string} value - Current search value
 * @param {function} onChange - Callback when search value changes
 * @param {string} placeholder - Placeholder text for input
 */
export function ChatSearchInput({ value, onChange, placeholder = "Search conversations..." }) {
  return (
    <div className="relative py-1">
      <IconSearch
        size={20}
        className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
      />
      <input
        type="text"
        className="w-full h-10 pl-12 pr-4 text-sm bg-white border border-gray-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
      />
    </div>
  );
}
