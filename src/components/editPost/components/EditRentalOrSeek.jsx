'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { ChevronLeft } from 'lucide-react';

const rentalOptions = [
  { name: "Offer Rental", icon: "offered_property.svg" },
  { name: "Find Rental", icon: "find_property.svg" },
];

export default function EditRentalOrSeek({ formData, onNext, onBack, updateFormData }) {
  const [selectedOption, setSelectedOption] = useState(formData?.rentalOrSeek || '');

  useEffect(() => {
    setSelectedOption(formData?.rentalOrSeek || '');
  }, [formData]);

  const handleSelect = (option) => {
    setSelectedOption(option);
    updateFormData({ rentalOrSeek: option });
  };

  const handleNext = () => {
    if (selectedOption) {
      onNext({ rentalOrSeek: selectedOption });
    }
  };

  return (
    <div className="space-y-8">
      <div className="text-center space-y-4">
        <h2 className="text-2xl font-semibold max-w-[75%] mx-auto">
          Are you looking to rent out a property or seeking for a property?
        </h2>
      </div>

      <div className="flex flex-row items-center justify-center gap-4 max-w-2xl mx-auto">
        {rentalOptions.map((option) => (
          <Card
            key={option.name}
            className={cn(
              "p-6 w-[48%] lg:w-[250px] h-[160px] lg:h-[200px] cursor-pointer transition-all hover:shadow-md",
              selectedOption === option.name
                ? "border-[#EE436B] bg-pink-50 shadow-md"
                : "border-gray-200 hover:border-gray-300"
            )}
            onClick={() => handleSelect(option.name)}
          >
            <div className="flex flex-col items-center justify-center h-full text-center space-y-3">
              <img
                src={`/svg/${option.icon}`}
                alt={option.name}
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
                {option.name.charAt(0)}
              </div>
              <div className="font-semibold text-gray-800">{option.name}</div>
            </div>
          </Card>
        ))}
      </div>

      {/* Info about selection */}
      {selectedOption && (
        <div className="max-w-md mx-auto p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800 text-center">
            {selectedOption === "Offer Rental" 
              ? "You'll be setting up a property listing to rent out to others."
              : "You'll be creating a profile to find a property to rent."
            }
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
          disabled={!selectedOption}
          className="bg-[#EE436B] hover:bg-[#EE436B]/90"
        >
          Next
        </Button>
      </div>
    </div>
  );
}