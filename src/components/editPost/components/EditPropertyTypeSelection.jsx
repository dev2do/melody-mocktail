'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { ChevronLeft } from 'lucide-react';

const propertyTypes = [
  { name: "Apartment", icon: "apartment.svg", val: "apartment" },
  { name: "Condo", icon: "condo.svg", val: "condo" },
  { name: "Single Family House", icon: "single_family_house.svg", val: "single_family_home" },
  { name: "Town Home", icon: "town_house.svg", val: "townhouse" },
];

export default function EditPropertyTypeSelection({ formData, onNext, onBack, updateFormData }) {
  const [selectedPropertyType, setSelectedPropertyType] = useState(formData?.selectedPropertyType || '');
  const [propertyTitle, setPropertyTitle] = useState(formData?.propertyTitle || '');
  const skipExecuted = useRef(false);

  useEffect(() => {
    setSelectedPropertyType(formData?.selectedPropertyType || '');
    setPropertyTitle(formData?.propertyTitle || '');
  }, [formData]);

  const handlePropertyTypeSelect = (type) => {
    setSelectedPropertyType(type);
    updateFormData({ selectedPropertyType: type });
  };

  const handleTitleChange = (title) => {
    setPropertyTitle(title);
    updateFormData({ propertyTitle: title });
  };

  const handleNext = () => {
    if (selectedPropertyType && propertyTitle) {
      onNext({
        selectedPropertyType,
        propertyTitle
      });
    }
  };

  // Only show for "Offer Rental" flow
  if (formData?.rentalOrSeek !== "Offer Rental") {
    // For "Find Rental", skip this step
    useEffect(() => {
      if (!skipExecuted.current) {
        skipExecuted.current = true;
        onNext({});
      }
    }, []); // Remove onNext from dependencies to prevent infinite loop
    return null;
  }

  return (
    <div className="space-y-8">
      <div className="text-center space-y-4">
        <h2 className="text-2xl font-semibold">What type of property it is?</h2>
        <p className="text-gray-600">
          Select the type of property you're listing for rent
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
        {propertyTypes.map((type) => (
          <Card
            key={type.val}
            className={cn(
              "p-6 cursor-pointer transition-all hover:shadow-md",
              selectedPropertyType === type.val
                ? "border-[#EE436B] bg-pink-50 shadow-md"
                : "border-gray-200 hover:border-gray-300"
            )}
            onClick={() => handlePropertyTypeSelect(type.val)}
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

      {/* Property Title Input */}
      <div className="max-w-md mx-auto space-y-3">
        <Label htmlFor="propertyTitle" className="text-base font-medium">
          Property Title *
        </Label>
        <Input
          id="propertyTitle"
          value={propertyTitle}
          onChange={(e) => handleTitleChange(e.target.value)}
          placeholder="Enter a title for your property listing"
          className="w-full"
        />
        <p className="text-sm text-gray-500">
          This will be the main headline for your property listing
        </p>
      </div>

      {/* Selection summary */}
      {selectedPropertyType && propertyTitle && (
        <div className="max-w-md mx-auto p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-800 text-center">
            <strong>Property Type:</strong> {propertyTypes.find(t => t.val === selectedPropertyType)?.name}<br />
            <strong>Title:</strong> {propertyTitle}
          </p>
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
          disabled={!selectedPropertyType || !propertyTitle}
          className="bg-[#EE436B] hover:bg-[#EE436B]/90"
        >
          Next
        </Button>
      </div>
    </div>
  );
}