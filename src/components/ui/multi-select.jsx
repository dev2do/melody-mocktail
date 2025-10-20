"use client";

import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, X, Check } from "lucide-react";
import { useState } from "react";

export function MultiSelect({
  value = [], // Array of selected values: ["English", "Telugu"]
  onChange,
  options = [], // Array of {value, label} objects
  placeholder = "Select options...",
  className = "",
  error = false,
  disabled = false,
  id,
  ...props
}) {
  const [isOpen, setIsOpen] = useState(false);

  // Ensure value is always an array
  const selectedValues = Array.isArray(value) ? value : [];

  const handleToggleOption = (optionValue) => {
    let newValues;
    if (selectedValues.includes(optionValue)) {
      // Remove from selection
      newValues = selectedValues.filter(v => v !== optionValue);
    } else {
      // Add to selection
      newValues = [...selectedValues, optionValue];
    }

    onChange(newValues);
  };

  const handleRemoveValue = (valueToRemove, e) => {
    e.stopPropagation();
    const newValues = selectedValues.filter(v => v !== valueToRemove);
    onChange(newValues);
  };

  const handleClearAll = (e) => {
    e.stopPropagation();
    onChange([]);
  };

  const getDisplayText = () => {
    if (selectedValues.length === 0) {
      return <span className="text-gray-500">{placeholder}</span>;
    }

    // Show max 2 badges, then "+X more"
    const maxDisplay = 2;
    const displayValues = selectedValues.slice(0, maxDisplay);
    const remainingCount = selectedValues.length - maxDisplay;

    return (
      <>
        {displayValues.map((val) => {
          const option = options.find(opt => opt.value === val);
          const label = option ? option.label : val;
          return (
            <Badge
              key={val}
              variant="secondary"
              className="mr-1 text-xs bg-gray-100 text-gray-700 hover:bg-gray-200 border-gray-200 flex-shrink-0"
            >
              <span className="max-w-[80px] truncate">{label}</span>
              <button
                type="button"
                onClick={(e) => handleRemoveValue(val, e)}
                className="ml-1 hover:text-gray-900 focus:outline-none flex-shrink-0"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          );
        })}
        {remainingCount > 0 && (
          <span className="text-xs text-gray-600 font-medium flex-shrink-0">
            +{remainingCount} more
          </span>
        )}
      </>
    );
  };

  return (
    <div className="relative">
      <Popover open={isOpen} onOpenChange={setIsOpen} {...props}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            id={id}
            variant="outline"
            disabled={disabled}
            className={`
              w-full h-9 justify-start text-left font-normal overflow-hidden
              ${error ? 'border-red-500' : 'border-gray-300'}
              ${disabled ? 'cursor-not-allowed opacity-50' : ''}
              ${selectedValues.length === 0 ? 'text-gray-500' : ''}
              ${className}
            `}
          >
            <div className="flex items-center flex-1 gap-1 mr-2 min-w-0 overflow-hidden">
              {getDisplayText()}
            </div>
            <div className="flex items-center gap-1 ml-auto flex-shrink-0">
              {selectedValues.length > 0 && !disabled && (
                <X
                  className="h-4 w-4 text-gray-400 hover:text-gray-600 flex-shrink-0"
                  onClick={handleClearAll}
                />
              )}
              <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
            </div>
          </Button>
        </PopoverTrigger>

        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
          <div className="border-b border-gray-100 px-3 py-2 flex justify-between items-center">
            <span className="font-medium text-sm">
              {selectedValues.length > 0 ? `${selectedValues.length} selected` : 'Select options'}
            </span>
            {selectedValues.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="text-gray-600 text-sm cursor-pointer hover:text-gray-900 hover:underline"
              >
                Clear all
              </button>
            )}
          </div>
          <div className="p-2 space-y-1 max-h-[300px] overflow-y-auto">
            {options.length === 0 ? (
              <div className="text-center py-4 text-sm text-gray-500">
                No options available
              </div>
            ) : (
              options.map((option) => {
                const isChecked = selectedValues.includes(option.value);
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleToggleOption(option.value)}
                    className="w-full text-left py-2 px-2 text-sm font-normal hover:bg-gray-50 rounded cursor-pointer transition-colors flex items-center justify-between"
                  >
                    <span>{option.label}</span>
                    {isChecked && (
                      <Check className="w-4 h-4 text-gray-700 flex-shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
