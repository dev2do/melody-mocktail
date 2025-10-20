'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const propertyTypes = [
  {
    id: 'residential',
    title: 'Residential',
    description: 'Houses, apartments, condos',
    icon: '🏠'
  },
  {
    id: 'commercial',
    title: 'Commercial',
    description: 'Offices, retail spaces, warehouses',
    icon: '🏢'
  },
  {
    id: 'land',
    title: 'Land',
    description: 'Vacant land, plots',
    icon: '🌿'
  }
];

const rentalTypes = [
  {
    id: 'entire_property',
    title: 'Entire Property',
    description: 'Rent out the entire property',
    icon: '🏘️'
  },
  {
    id: 'single_room',
    title: 'Single Room',
    description: 'Rent out a single room',
    icon: '🛏️'
  },
  {
    id: 'shared_room',
    title: 'Shared Room',
    description: 'Share a room with others',
    icon: '👥'
  },
  {
    id: 'multiple_rooms',
    title: 'Multiple Rooms',
    description: 'Multiple rooms available',
    icon: '🏠'
  }
];

export default function EditPropertyType({ formData, onNext, onBack, updateFormData }) {
  const [selectedPropertyType, setSelectedPropertyType] = useState(formData?.propertyType || '');
  const [selectedRentalType, setSelectedRentalType] = useState(formData?.rentalType || '');

  useEffect(() => {
    setSelectedPropertyType(formData?.propertyType || '');
    setSelectedRentalType(formData?.rentalType || '');
  }, [formData]);

  const handlePropertyTypeSelect = (type) => {
    setSelectedPropertyType(type);
    updateFormData({ propertyType: type });
    
    // Reset rental type if commercial or land is selected
    if (type === 'commercial' || type === 'land') {
      setSelectedRentalType('entire_property');
      updateFormData({ 
        propertyType: type, 
        rentalType: 'entire_property' 
      });
    }
  };

  const handleRentalTypeSelect = (type) => {
    setSelectedRentalType(type);
    updateFormData({ rentalType: type });
  };

  const handleNext = () => {
    if (selectedPropertyType && selectedRentalType) {
      onNext({
        propertyType: selectedPropertyType,
        rentalType: selectedRentalType
      });
    }
  };

  const isNextDisabled = !selectedPropertyType || !selectedRentalType;

  return (
    <div className="space-y-8">
      {/* Property Type Selection */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold">What type of property are you listing?</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {propertyTypes.map((type) => (
            <Card
              key={type.id}
              className={cn(
                "p-6 cursor-pointer transition-all hover:shadow-md",
                selectedPropertyType === type.id
                  ? "border-[#EE436B] bg-pink-50"
                  : "border-gray-200 hover:border-gray-300"
              )}
              onClick={() => handlePropertyTypeSelect(type.id)}
            >
              <div className="text-center space-y-2">
                <div className="text-3xl">{type.icon}</div>
                <h4 className="font-semibold">{type.title}</h4>
                <p className="text-sm text-gray-600">{type.description}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Rental Type Selection - Only show for residential */}
      {selectedPropertyType === 'residential' && (
        <div className="space-y-4">
          <h3 className="text-xl font-semibold">How do you want to rent it?</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {rentalTypes.map((type) => (
              <Card
                key={type.id}
                className={cn(
                  "p-4 cursor-pointer transition-all hover:shadow-md",
                  selectedRentalType === type.id
                    ? "border-[#EE436B] bg-pink-50"
                    : "border-gray-200 hover:border-gray-300"
                )}
                onClick={() => handleRentalTypeSelect(type.id)}
              >
                <div className="text-center space-y-2">
                  <div className="text-2xl">{type.icon}</div>
                  <h4 className="font-medium text-sm">{type.title}</h4>
                  <p className="text-xs text-gray-600">{type.description}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Commercial/Land automatic selection info */}
      {(selectedPropertyType === 'commercial' || selectedPropertyType === 'land') && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            For {selectedPropertyType} properties, entire property rental is automatically selected.
          </p>
        </div>
      )}

      {/* Navigation buttons */}
      <div className="flex justify-between pt-6">
        <Button 
          variant="outline" 
          onClick={onBack}
          className="min-w-[100px]"
        >
          Back
        </Button>
        
        <Button 
          onClick={handleNext}
          disabled={isNextDisabled}
          className="min-w-[100px] bg-[#EE436B] hover:bg-[#EE436B]/90"
        >
          Next
        </Button>
      </div>
    </div>
  );
}