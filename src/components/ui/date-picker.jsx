"use client";

import React from "react";
import { Calendar } from "lucide-react";
import { format } from "date-fns";

export default function DatePicker({ value, onChange, placeholder = "Select date", className = "" }) {
  const handleDateChange = (e) => {
    const dateValue = e.target.value;
    if (dateValue) {
      // Create date at midnight UTC to avoid timezone issues
      const date = new Date(dateValue + 'T00:00:00.000Z');
      onChange(date);
    } else {
      onChange(null);
    }
  };

  const formatDateForInput = () => {
    if (!value) return "";
    try {
      const dateObj = value instanceof Date ? value : new Date(value);
      if (isNaN(dateObj.getTime())) return "";
      return format(dateObj, "yyyy-MM-dd");
    } catch (error) {
      return "";
    }
  };

  const getTodayDateString = () => {
    const today = new Date();
    return format(today, "yyyy-MM-dd");
  };

  return (
    <div className="relative">
      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
      <input
        type="date"
        value={formatDateForInput()}
        onChange={handleDateChange}
        placeholder={placeholder}
        min={getTodayDateString()}
        className={`w-full bg-white border border-gray-300 rounded-lg pl-10 pr-3 h-11 text-base focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors ${className}`}
      />
    </div>
  );
}