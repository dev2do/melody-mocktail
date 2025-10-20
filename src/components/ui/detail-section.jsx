import React from "react";
import { cn } from "@/lib/utils";
import DetailInfoCard from "./detail-info-card";

const DetailSection = ({ 
  title, 
  items = [], 
  className,
  gridClassName,
  ...props 
}) => {
  if (!items.length) return null;

  return (
    <div className={cn("p-2 border-b border-gray-100 w-full", className)} {...props}>
      <h2 className="text-[0.875rem] font-semibold text-gray-900 mb-2">
        {title}
      </h2>
      <div className={cn("grid grid-cols-2 sm:grid-cols-4 gap-3 w-full", gridClassName)}>
        {items.map(({ key, label, icon, value, isText, ...itemProps }) => (
          <DetailInfoCard
            key={key}
            icon={icon}
            label={label}
            value={value}
            isText={isText}
            {...itemProps}
          />
        ))}
      </div>
    </div>
  );
};

export default DetailSection;