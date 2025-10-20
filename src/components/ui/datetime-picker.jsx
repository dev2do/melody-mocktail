"use client";

import React, { useState, useEffect } from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function DateTimePicker({ value, onChange, placeholder = "Select date and time" }) {
  const [open, setOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(undefined);
  const [selectedTime, setSelectedTime] = useState("12M");

  // Parse existing value if provided
  useEffect(() => {
    if (value) {
      try {
        let dateObj;
        if (value instanceof Date) {
          dateObj = value;
        } else if (typeof value === "string") {
          dateObj = new Date(value);
        }

        if (dateObj && !isNaN(dateObj.getTime())) {
          setSelectedDate(dateObj);
          
          const hours24 = dateObj.getHours();
          const mins = dateObj.getMinutes();
          
          // Convert to simple hour format like "12M" or "3A"
          let hour12 = hours24 % 12 || 12;
          let period = hours24 >= 12 ? "M" : "A";
          setSelectedTime(`${hour12}${period}`);
        }
      } catch (error) {
        console.error("Error parsing datetime value:", error);
      }
    }
  }, [value]);

  // Update selected time when date changes to ensure valid time selection
  useEffect(() => {
    if (selectedDate && selectedTime) {
      const availableOptions = getAvailableTimeOptions();
      if (!availableOptions.includes(selectedTime)) {
        // If current selected time is not available, select the first available time
        if (availableOptions.length > 0) {
          setSelectedTime(availableOptions[0]);
        }
      }
    }
  }, [selectedDate]);

  const handleConfirm = () => {
    if (!selectedDate || !selectedTime) return;

    // Parse time format like "12M" or "3A"
    const timeMatch = selectedTime.match(/(\d+)([AM])/);
    if (!timeMatch) return;

    let hour = parseInt(timeMatch[1]);
    const period = timeMatch[2];

    // Convert to 24-hour format
    if (period === "M" && hour !== 12) {
      hour += 12;
    } else if (period === "A" && hour === 12) {
      hour = 0;
    }

    const finalDateTime = new Date(selectedDate);
    finalDateTime.setHours(hour, 0, 0, 0);

    // Check if selected datetime is in the past
    const now = new Date();
    if (finalDateTime < now) {
      alert("Please select a future date and time");
      return;
    }

    onChange(finalDateTime);
    setOpen(false);
  };

  const formatDisplayValue = () => {
    if (!selectedDate || !selectedTime) return "";
    
    try {
      const timeMatch = selectedTime.match(/(\d+)([AM])/);
      if (!timeMatch) return "";
      
      const hour = timeMatch[1];
      const period = timeMatch[2] === "A" ? "AM" : "PM";
      
      return `${format(selectedDate, "dd/MM/yyyy")} ${hour}:00 ${period}`;
    } catch (error) {
      return "";
    }
  };

  // Filter time options based on selected date
  const getAvailableTimeOptions = () => {
    const allTimeOptions = [
      "12A", "1A", "2A", "3A", "4A", "5A", "6A", "7A", "8A", "9A", "10A", "11A",
      "12M", "1M", "2M", "3M", "4M", "5M", "6M", "7M", "8M", "9M", "10M", "11M"
    ];

    // If no date selected or future date, show all options
    if (!selectedDate) return allTimeOptions;

    const today = new Date();
    const isToday = selectedDate.toDateString() === today.toDateString();
    
    if (!isToday) return allTimeOptions;

    // For today, filter out past times
    const currentHour = today.getHours();
    
    return allTimeOptions.filter(timeOption => {
      const timeMatch = timeOption.match(/(\d+)([AM])/);
      if (!timeMatch) return false;
      
      let hour = parseInt(timeMatch[1]);
      const period = timeMatch[2];
      
      // Convert to 24-hour format
      if (period === "M" && hour !== 12) {
        hour += 12;
      } else if (period === "A" && hour === 12) {
        hour = 0;
      }
      
      return hour > currentHour;
    });
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal h-11 sm:h-12 bg-white border-gray-300",
            !selectedDate && "text-muted-foreground"
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4 text-gray-500" />
          {formatDisplayValue() || placeholder}
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-80 p-0 z-50" align="start">
        <div className="bg-white rounded-lg shadow-lg border">
          {/* Date Input Field */}
          <div className="p-4 border-b">
            <input
              type="text"
              value={selectedDate ? format(selectedDate, "dd/MM/yyyy") : ""}
              placeholder="25/07/2025"
              className="w-full text-center text-lg border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:border-blue-500"
              readOnly
            />
          </div>

          {/* Calendar */}
          <div className="p-4">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              disabled={(date) => {
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                return date < today;
              }}
              initialFocus
              className="rounded-md w-full"
            />
          </div>

          {/* Time Selection */}
          <div className="p-4 border-t bg-gray-50">
            <div className="mb-3">
              <div className="bg-white rounded-lg border p-3 text-center">
                <span className="text-lg font-medium">{selectedTime || "12M"}</span>
              </div>
            </div>
            
            <div className="grid grid-cols-6 gap-2 max-h-32 overflow-y-auto">
              {getAvailableTimeOptions().map((time) => (
                <button
                  key={time}
                  onClick={() => setSelectedTime(time)}
                  className={cn(
                    "py-2 px-1 text-sm rounded-md border transition-colors",
                    selectedTime === time
                      ? "bg-blue-500 text-white border-blue-500"
                      : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                  )}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="p-4 border-t flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedDate(undefined);
                setSelectedTime("12M");
                onChange(null);
                setOpen(false);
              }}
              className="flex-1"
            >
              Clear
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedDate(new Date())}
              className="flex-1 text-blue-500 border-blue-500 hover:bg-blue-50"
            >
              Today
            </Button>
            <Button
              size="sm"
              onClick={handleConfirm}
              disabled={!selectedDate}
              className="flex-1 bg-[#EE436B] hover:bg-[#e73359] text-white"
            >
              OK
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}