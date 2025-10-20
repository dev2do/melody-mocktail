"use client";

import React, { useState, useEffect } from "react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const hours12 = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));
const minutes = ["00", "15", "30", "45"];

export default function TimePicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [hour, setHour] = useState("08");
  const [minute, setMinute] = useState("00");
  const [ampm, setAmpm] = useState("AM");

  // Sync internal state with passed value (e.g., edit mode)
  useEffect(() => {
    if (value) {
      const [timePart, period] = value.split(" ");
      const [h, m] = timePart.split(":");
      setHour(String((parseInt(h) % 12) || 12).padStart(2, "0"));
      setMinute(m);
      setAmpm(period?.toUpperCase() === "PM" ? "PM" : "AM");
    }
  }, [value]);

  // Scroll lock when open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const handleTimeSelect = () => {
    const finalTime = `${hour}:${minute} ${ampm}`;
    onChange(finalTime);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="w-full px-4 py-3 text-left border rounded-md focus:outline-none focus:ring-2 focus:ring-[#EE436B]"
        >
          {value ? value : "Select time"}
        </button>
      </PopoverTrigger>

      <PopoverContent className="w-72 p-4 z-50 bg-white rounded-md shadow-xl">
        <div className="flex justify-between items-start gap-4">
          {/* Hour Picker */}
          <ScrollArea className="h-40 w-1/3 border rounded">
            <div className="flex flex-col">
              {hours12.map((h) => (
                <div
                  key={h}
                  onClick={() => setHour(h)}
                  className={cn(
                    "text-center py-2 cursor-pointer text-sm hover:bg-[#fee0e6]",
                    hour === h ? "bg-[#EE436B] text-white font-medium" : ""
                  )}
                >
                  {h}
                </div>
              ))}
            </div>
          </ScrollArea>

          {/* Minute Picker */}
          <ScrollArea className="h-40 w-1/3 border rounded">
            <div className="flex flex-col">
              {minutes.map((m) => (
                <div
                  key={m}
                  onClick={() => setMinute(m)}
                  className={cn(
                    "text-center py-2 cursor-pointer text-sm hover:bg-[#fee0e6]",
                    minute === m ? "bg-[#EE436B] text-white font-medium" : ""
                  )}
                >
                  {m}
                </div>
              ))}
            </div>
          </ScrollArea>

          {/* AM/PM Toggle */}
         <div className="flex flex-col gap-2 w-1/4">
  {["AM", "PM"].map((period) => (
    <Button
      key={period}
      type="button"
      variant={ampm === period ? "default" : "outline"}
      onClick={() => setAmpm(period)}
      className={cn(
        "text-sm", 
        ampm !== period ? "bg-gray-200 text-gray-500 cursor-pointer hover:bg-gray-100" : "bg-gray-600 text-white"
      )}
    >
      {period}
    </Button>
  ))}
</div>

        </div>

        <div className="mt-4 text-right">
          <Button
            onClick={handleTimeSelect}
            className="bg-[#EE436B] hover:bg-[#e73359] text-white"
          >
            Confirm
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
