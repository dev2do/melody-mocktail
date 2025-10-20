"use client";

import React from "react";
import { Clock } from "lucide-react";

export default function TimePicker({ value, onChange, placeholder = "Select time", className = "" }) {
  const handleTimeChange = (e) => {
    const timeValue = e.target.value;
    if (timeValue) {
      // Store the time in HH:MM format (24-hour)
      onChange(timeValue);
    } else {
      onChange("");
    }
  };

  const formatTimeForInput = () => {
    if (!value) return "";
    
    // If value is already in HH:MM or HH:MM:SS format, return as is
    if (typeof value === 'string' && value.includes(':')) {
      return value;
    }
    
    return "";
  };

  return (
    <div className="relative">
      <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
      <input
        type="time"
        value={formatTimeForInput()}
        onChange={handleTimeChange}
        placeholder={placeholder}
        className={`w-full bg-white border border-gray-300 rounded-lg pl-10 pr-3 h-11 text-base focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors ${className}`}
      />
    </div>
  );
}