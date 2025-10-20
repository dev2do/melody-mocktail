'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { ChevronLeft } from 'lucide-react';

const rentalTypes = [
  { name: "Entire Property", icon: "entire_property.svg", val: "entire_property" },
  { name: "Multiple Rooms", icon: "multiroom.svg", val: "multiple_rooms" },
  { name: "Single Room", icon: "single_room.svg", val: "single_room" },
  { name: "Shared Rooms", icon: "shared_room.svg", val: "shared_room" },
];

// For "Find Rental" flow
const seekRentalTypes = [
  { name: "Entire Property", icon: "entire_property.svg", val: "entire_property" },
  { name: "Single Room", icon: "single_room.svg", val: "single_room" },
  { name: "Shared Room", icon: "shared_room.svg", val: "shared_room" },
];

export default function EditRentalTypeSelection({ formData, onNext, onBack, updateFormData }) {
  const [selectedRentalType, setSelectedRentalType] = useState(formData?.rental_type || '');
  
  const isOfferFlow = formData?.rentalOrSeek === "Offer Rental";
  const options = isOfferFlow ? rentalTypes : seekRentalTypes;

  useEffect(() => {
    setSelectedRentalType(formData?.rental_type || '');
  }, [formData]);

  const handleSelect = (type) => {
    setSelectedRentalType(type);
    updateFormData({ rental_type: type }); // Keep for internal navigation
  };

  const handleNext = () => {
    if (selectedRentalType) {
      onNext({ rental_type: selectedRentalType }); // Keep for internal navigation
    }
  };

  const getTitle = () => {
    if (isOfferFlow) {
      return "What is your rental type?";
    } else {
      return "What type of accommodation are you looking for?";
    }
  };

  const getDescription = () => {
    if (isOfferFlow) {
      return "Choose how you want to rent out your property";
    } else {
      return "Select the type of rental you're seeking";
    }
  };

  return (
    <div className="space-y-8">
      <div className="text-center space-y-4">
        <h2 className="text-2xl font-semibold">{getTitle()}</h2>
        <p className="text-gray-600">{getDescription()}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
        {options.map((type) => (
          <Card
            key={type.val}
            className={cn(
              "p-6 cursor-pointer transition-all hover:shadow-md",
              selectedRentalType === type.val
                ? "border-[#EE436B] bg-pink-50 shadow-md"
                : "border-gray-200 hover:border-gray-300"
            )}
            onClick={() => handleSelect(type.val)}
          >
            <div className="flex flex-col items-center justify-center text-center space-y-3">
              <img
                src={`/svg/${type.icon}`}
                alt={type.name}
                className="w-12 h-12 object-contain"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'block';
                }}
              />
              <div 
                className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 text-xs"
                style={{ display: 'none' }}
              >
                {type.name.charAt(0)}
              </div>
              <div className="font-semibold text-sm text-gray-800">{type.name}</div>
            </div>
          </Card>
        ))}
      </div>

      {/* Info about selection */}
      {selectedRentalType && (
        <div className="max-w-md mx-auto p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="text-sm text-blue-800">
            <p className="font-medium mb-2">You selected: {options.find(o => o.val === selectedRentalType)?.name}</p>
            <p>
              {selectedRentalType === 'entire_property' && 
                (isOfferFlow ? "Rent out your entire property to tenants" : "Looking for a complete property to yourself")
              }
              {selectedRentalType === 'multiple_rooms' && 
                "Rent out multiple rooms in your property separately"
              }
              {selectedRentalType === 'single_room' && 
                (isOfferFlow ? "Rent out one room in your property" : "Looking for a private room")
              }
              {selectedRentalType === 'shared_room' && 
                (isOfferFlow ? "Rent out a room to be shared with others" : "Looking to share a room with others")
              }
            </p>
          </div>
        </div>
      )}

      {/* Navigation buttons */}
      <div className="flex justify-between max-w-md mx-auto">
        <Button 
          variant="outline" 
          onClick={onBack}
          className="flex items-center gap-2"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </Button>
        
        <Button 
          onClick={handleNext}
          disabled={!selectedRentalType}
          className="bg-[#EE436B] hover:bg-[#EE436B]/90"
        >
          Next
        </Button>
      </div>
    </div>
  );
}