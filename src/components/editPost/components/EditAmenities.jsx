'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
  Wifi,
  Snowflake,
  Tv,
  Car,
  Shield,
  Armchair,
  ArrowUp,
  Zap,
  Home,
  Microwave,
  WashingMachine,
  Flame,
  Dumbbell,
  Waves
} from 'lucide-react';

// Categorized property_amenities matching the Motiff design
const amenitiesCategories = {
  'In Your Space': [
    { label: 'Air Conditioning', icon: Snowflake },
    { label: 'Central Heating', icon: Flame },
    { label: 'Private Bathroom', icon: Home },
    { label: 'Balcony', icon: Home },
    { label: 'Window', icon: Home },
    { label: 'Closet', icon: Home },
    { label: 'Desk', icon: Home },
    { label: 'Chair', icon: Armchair },
    { label: 'WiFi', icon: Wifi },
    { label: 'Refrigerator', icon: Home },
    { label: 'Microwave', icon: Microwave },
    { label: 'TV/Cable', icon: Tv }
  ],
  'Property Features': [
    { label: 'Elevator', icon: ArrowUp },
    { label: 'Fitness Center', icon: Dumbbell },
    { label: 'Swimming Pool', icon: Waves },
    { label: 'Security', icon: Shield },
    { label: 'Parking', icon: Car },
    { label: 'Laundry', icon: WashingMachine }
  ],
  'Billing Includes': [
    { label: 'Utilities', icon: Zap },
    { label: 'Cleaning', icon: Home },
    { label: 'Maintenance', icon: Home },
    { label: 'Internet', icon: Wifi }
  ]
};

export default function EditAmenities({ formData, updateFormData }) {
  const [selectedAmenities, setSelectedAmenities] = useState(formData?.property_amenities || []);
  const [billingIncludes, setBillingIncludes] = useState(formData?.bills_included || []);

  useEffect(() => {
    setSelectedAmenities(formData?.property_amenities || []);
    setBillingIncludes(formData?.bills_included || []);
  }, [formData]);

  const toggleAmenity = (label, categoryName) => {
    if (categoryName === 'Billing Includes') {
      setBillingIncludes((prev) => {
        const updated = prev.includes(label)
          ? prev.filter((l) => l !== label)
          : [...prev, label];
        updateFormData({ bills_included: updated });  
        return updated;
      });
    } else {

      setSelectedAmenities((prev) => {
        const updated = prev.includes(label)
          ? prev.filter((l) => l !== label)
          : [...prev, label];

        updateFormData({ property_amenities: updated });
        return updated;
      });
    }

  };

  return (
    <div className="w-full px-3 sm:px-0 mb-3" >
      {/* Header */}
      <div className="mb-4 sm:mb-6">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">
          Amenities of your Property
        </h2>

        {/* Stats */}
        <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-500">
          <span>Selected Amenities: {selectedAmenities.length}</span>
          <div className="w-px h-3 sm:h-4 bg-gray-300"></div>
          {/* <span>Top Features: {topFeatures.length}</span> */}
        </div>
      </div>

      {/* Amenities Categories */}
      <div className="space-y-4 sm:space-y-6">
        {Object.entries(amenitiesCategories).map(([categoryName, property_amenities]) => (
          <div key={categoryName}>
            {/* Category Header */}
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">
              {categoryName}
            </h3>

            {/* Amenities Grid - Fixed spacing to match design */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-3">
              {property_amenities.map(({ label, icon: IconComponent }) => (
                <button
                  key={label}
                  onClick={() => toggleAmenity(label, categoryName)}
                  className={cn(
                    'bg-white border rounded-md flex flex-col items-center justify-center transition-all',
                   categoryName === 'Billing Includes' ? billingIncludes.includes(label) ? 'bg-[#FFF5F7] border-[#FF6B85]!important' : 'border-gray-300 hover:border-gray-400' : selectedAmenities.includes(label) ? 'bg-[#FFF5F7] border-[#FF6B85]' : 'border-gray-300 hover:border-gray-400'
                  )}
                  style={{
                    height: '80px',
                    gap: '6px',
                    padding: '12px 8px'
                  }}
                >
                  <IconComponent
                    className={cn(
                      'w-5 h-5',
                    categoryName === 'Billing Includes' ? billingIncludes.includes(label) ? 'text-[#FF6B85]' : 'text-gray-500' : selectedAmenities.includes(label) ? 'text-[#FF6B85]' : 'text-gray-500'
                    )}
                  />
                  <span
                    className={cn(
                      'text-xs text-center leading-tight',
                      categoryName === 'Billing Includes' ? billingIncludes.includes(label) ? 'text-[#FF6B85]' : 'text-gray-600' : selectedAmenities.includes(label) ? 'text-[#FF6B85]' : 'text-gray-600'
                    )}
                    style={{
                      fontSize: '11px',
                      lineHeight: '14px'
                    }}
                  >
                    {label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}