"use client";

import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { FaChevronDown } from "react-icons/fa6";
import { X, Check } from "lucide-react";
import { useState, useEffect } from "react";

export function MultiSelectFilterPopover({
  title,
  selectedValue, // Comma-separated string: "single_room,multiple_rooms"
  isSelected,
  onReset,
  filterKey,
  options = [],
  onSelect,
  className = "",
  ...props
}) {
  const [selectedValues, setSelectedValues] = useState([]);

  // Parse comma-separated values from URL
  useEffect(() => {
    if (selectedValue && typeof selectedValue === 'string') {
      setSelectedValues(selectedValue.split(',').filter(Boolean));
    } else {
      setSelectedValues([]);
    }
  }, [selectedValue]);

  const handleToggleOption = (optionValue) => {
    let newValues;
    if (selectedValues.includes(optionValue)) {
      newValues = selectedValues.filter(v => v !== optionValue);
    } else {
      newValues = [...selectedValues, optionValue];
    }

    setSelectedValues(newValues);

    // Call onSelect with comma-separated string
    if (newValues.length > 0) {
      onSelect(filterKey, newValues.join(','));
    } else {
      onReset(filterKey);
    }
  };

  const getDisplayText = () => {
    if (!isSelected || selectedValues.length === 0) {
      return title;
    }

    if (selectedValues.length === 1) {
      const option = options.find(opt => opt.value === selectedValues[0]);
      return option ? option.name : selectedValues[0];
    }

    return `${selectedValues.length} selected`;
  };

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
            <span className="truncate max-w-32">{getDisplayText()}</span>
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
          <div className="p-2 space-y-1">
            {options.map((option) => {
              const isChecked = selectedValues.includes(option.value);
              return (
                <button
                  key={option.value}
                  onClick={() => handleToggleOption(option.value)}
                  className="w-full text-left py-2 px-2 text-[13px] font-normal hover:bg-gray-50 rounded cursor-pointer transition-colors flex items-center justify-between"
                >
                  <span>{option.name}</span>
                  {isChecked && (
                    <Check className="w-4 h-4 text-[#EE436B] flex-shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
