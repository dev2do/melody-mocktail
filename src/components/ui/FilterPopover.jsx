"use client";

import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { FaChevronDown } from "react-icons/fa6";
import { X } from "lucide-react";

export function FilterPopover({
  title,
  selectedValue,
  isSelected,
  onReset,
  filterKey,
  children,
  className = "",
  ...props
}) {
  const displayText = isSelected ? selectedValue : title;

  return (
    <div className="relative">
      <Popover {...props}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={`rounded-full font-normal text-[12px] px-2 py-1 h-7 cursor-pointer transition-colors flex items-center gap-2 ${
              isSelected
                ? "border border-[#EE436B] bg-[#EE436B]/5 text-[#EE436B]"
                : "border border-gray-300 bg-white text-gray-700 hover:border-[#EE436B]"
            } ${className}`}
          >
            <span className="truncate max-w-32">{displayText}</span>
            {!isSelected && <FaChevronDown className="p-0.5"/>}
            {isSelected && <span className="w-4 h-4 ml-auto"></span>}
          </Button>
        </PopoverTrigger>
        {isSelected && (
          <X
            className="absolute right-1 top-[0.9rem] transform -translate-y-1/2 h-4 w-4 bg-[#525252]/10 hover:bg-[#EE436B]/10 rounded-full p-0.5 cursor-pointer z-10 text-[#EE436B]"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              onReset(filterKey);
            }}
          />
        )}

        <PopoverContent className="w-56 p-0" align="start">
          <div className="border-b border-gray-100 px-3 py-2 flex justify-between items-center">
            <span className="font-medium text-sm">{title}</span>
            <button
              onClick={() => onReset(filterKey)}
              className="text-[#EE436B] text-sm cursor-pointer hover:underline"
            >
              Reset
            </button>
          </div>
          <div className="p-2">{children}</div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
