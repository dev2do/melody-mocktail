import React from "react";
import { cn } from "@/lib/utils";

const DetailInfoCard = ({ 
  icon: Icon, 
  label, 
  value, 
  isText = false,
  className,
  ...props 
}) => {
  const renderValue = () => {
    if (isText) {
      // Handle text values, with truncation for long text
      if (typeof value === 'string' && value.length > 20) {
        return `${value.substring(0, 20)}...`;
      }
      return value;
    }
    
    // Handle boolean values
    if (typeof value === 'boolean') {
      return value ? "Yes" : "No";
    }
    
    // Handle other values
    return value;
  };

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-1.5 p-2 rounded-lg border border-gray-200 min-h-[80px] justify-center",
        className
      )}
      {...props}
    >
      <Icon className="w-4 h-4 text-[#EE436B]" />
      <div className="text-center">
        <p className="text-[0.625rem] text-gray-500 mb-0.5 leading-tight">
          {label}
        </p>
        <p className="text-[0.7rem] font-medium text-gray-900">
          {renderValue()}
        </p>
      </div>
    </div>
  );
};

export default DetailInfoCard;