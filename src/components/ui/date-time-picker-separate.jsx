"use client";

import * as React from "react";
import { CalendarIcon } from "@radix-ui/react-icons"
import { format } from "date-fns";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

export function DateTimePickerSeparate({ 
  value, 
  onChange, 
  placeholder = "Select date & time",
  className = "",
  error = false 
}) {
  const [isOpen, setIsOpen] = React.useState(false);

  const hours = Array.from({ length: 24 }, (_, i) => i);
  
  // Extract current date and time from value object
  const currentDate = value?.date ? new Date(value.date) : null;
  const currentTime = value?.time || "";
  
  // Create display date by combining date and time for showing in button
  const displayDate = React.useMemo(() => {
    if (!currentDate) return null;
    
    const displayDateTime = new Date(currentDate);
    if (currentTime) {
      const [hours, minutes] = currentTime.split(':');
      displayDateTime.setHours(parseInt(hours) || 0);
      displayDateTime.setMinutes(parseInt(minutes) || 0);
    }
    return displayDateTime;
  }, [currentDate, currentTime]);
  
  const handleDateSelect = (selectedDate) => {
    if (selectedDate) {
      const dateString = selectedDate.toISOString();
      onChange({
        ...value,
        date: dateString
      });
    }
  };

  const handleTimeChange = (type, timeValue) => {
    if (!currentDate) {
      // If no date selected, use today with the selected time
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Reset time to start of day
      
      const newTime = type === "hour" 
        ? `${timeValue.padStart(2, '0')}:${currentTime.split(':')[1] || '00'}`
        : `${currentTime.split(':')[0] || '00'}:${timeValue.padStart(2, '0')}`;
      
      onChange({
        date: today.toISOString(),
        time: newTime
      });
    } else {
      // Update only the time part
      const currentHour = currentTime.split(':')[0] || '00';
      const currentMinute = currentTime.split(':')[1] || '00';
      
      const newTime = type === "hour" 
        ? `${timeValue.padStart(2, '0')}:${currentMinute}`
        : `${currentHour}:${timeValue.padStart(2, '0')}`;
      
      onChange({
        ...value,
        time: newTime
      });
    }
  };

  const getSelectedHour = () => {
    if (!currentTime) return -1;
    return parseInt(currentTime.split(':')[0] || '0');
  };

  const getSelectedMinute = () => {
    if (!currentTime) return -1;
    return parseInt(currentTime.split(':')[1] || '0');
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "h-9 w-full justify-start text-left font-normal",
            !displayDate && "text-muted-foreground",
            error && "border-red-500",
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {displayDate ? (
            format(displayDate, "MM/dd/yyyy HH:mm")
          ) : (
            <span>{placeholder}</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <div className="sm:flex">
          <Calendar
            mode="single"
            selected={currentDate}
            onSelect={handleDateSelect}
            initialFocus
          />
          <div className="flex flex-col sm:flex-row sm:h-[300px] divide-y sm:divide-y-0 sm:divide-x">
            <ScrollArea className="w-64 sm:w-auto">
              <div className="flex sm:flex-col p-2">
                {hours.map((hour) => (
                  <Button
                    key={hour}
                    size="icon"
                    variant={getSelectedHour() === hour ? "default" : "ghost"}
                    className="sm:w-full shrink-0 aspect-square"
                    onClick={() => handleTimeChange("hour", hour.toString())}
                  >
                    {hour.toString().padStart(2, '0')}
                  </Button>
                ))}
              </div>
              <ScrollBar orientation="horizontal" className="sm:hidden" />
            </ScrollArea>
            <ScrollArea className="w-64 sm:w-auto">
              <div className="flex sm:flex-col p-2">
                {Array.from({ length: 12 }, (_, i) => i * 5).map((minute) => (
                  <Button
                    key={minute}
                    size="icon"
                    variant={getSelectedMinute() === minute ? "default" : "ghost"}
                    className="sm:w-full shrink-0 aspect-square"
                    onClick={() => handleTimeChange("minute", minute.toString())}
                  >
                    {minute.toString().padStart(2, '0')}
                  </Button>
                ))}
              </div>
              <ScrollBar orientation="horizontal" className="sm:hidden" />
            </ScrollArea>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}