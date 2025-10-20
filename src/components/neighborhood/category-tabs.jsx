"use client";

import React, { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { 
  GraduationCap, 
  ShoppingCart, 
  Store, 
  Bus, 
  Train, 
  Fuel, 
  University,
  Building2,
  MapPin
} from "lucide-react";

// Category configuration with icons and display names
const categoryConfig = {
  school: {
    icon: GraduationCap,
    label: "Schools",
    color: "text-blue-600",
    bgColor: "bg-blue-50"
  },
  grocery_or_supermarket: {
    icon: ShoppingCart,
    label: "Grocery",
    color: "text-green-600",
    bgColor: "bg-green-50"
  },
  shopping_mall: {
    icon: Building2,
    label: "Shopping",
    color: "text-purple-600",
    bgColor: "bg-purple-50"
  },
  store: {
    icon: Store,
    label: "Stores",
    color: "text-orange-600",
    bgColor: "bg-orange-50"
  },
  bus_station: {
    icon: Bus,
    label: "Bus Stops",
    color: "text-red-600",
    bgColor: "bg-red-50"
  },
  train_station: {
    icon: Train,
    label: "Trains",
    color: "text-indigo-600",
    bgColor: "bg-indigo-50"
  },
  gas_station: {
    icon: Fuel,
    label: "Gas Stations",
    color: "text-yellow-600",
    bgColor: "bg-yellow-50"
  },
  university: {
    icon: University,
    label: "Universities",
    color: "text-cyan-600",
    bgColor: "bg-cyan-50"
  }
};

const CategoryTabs = ({ 
  categories = [], 
  selectedCategory = "", 
  onCategoryChange = () => {},
  className = ""
}) => {
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });
  const tabRefs = useRef([]);
  const containerRef = useRef(null);

  // Update indicator position when selected category changes
  useEffect(() => {
    const selectedIndex = categories.indexOf(selectedCategory);
    if (selectedIndex >= 0 && tabRefs.current[selectedIndex]) {
      const tabEl = tabRefs.current[selectedIndex];
      const containerEl = containerRef.current;
      
      if (tabEl && containerEl) {
        const containerRect = containerEl.getBoundingClientRect();
        const tabRect = tabEl.getBoundingClientRect();
        
        setIndicatorStyle({
          left: tabRect.left - containerRect.left,
          width: tabRect.width,
        });
      }
    }
  }, [selectedCategory, categories]);

  const handleCategoryClick = (category) => {
    onCategoryChange(category);
  };

  return (
    <div className={`relative ${className}`}>
      {/* Scrollable tabs container */}
      <div 
        ref={containerRef}
        className="relative flex gap-2 overflow-x-auto scrollbar-hide pb-2"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {/* Animated indicator */}
        <motion.div
          className="absolute bottom-0 h-0.5 bg-[#EE436B] rounded-full"
          animate={indicatorStyle}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        />
        
        {categories.map((category, index) => {
          const config = categoryConfig[category];
          const isSelected = category === selectedCategory;
          const Icon = config?.icon || MapPin;
          
          return (
            <button
              key={category}
              ref={(el) => tabRefs.current[index] = el}
              onClick={() => handleCategoryClick(category)}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium 
                whitespace-nowrap transition-all duration-200 flex-shrink-0
                ${isSelected 
                  ? `${'bg-gray-100'} ${ 'text-[#EE436B]'} shadow-sm` 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }
              `}
            >
              <Icon className="h-4 w-4" />
              <span>{config?.label || category.replace(/_/g, ' ')}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryTabs;