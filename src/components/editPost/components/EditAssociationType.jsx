'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { ChevronLeft } from 'lucide-react';

// Options for "Offer Rental" flow
const offerOptions = [
  { name: "Owner", icon: "property_Owner.svg", key: "owner" },
  { name: "Property Manager", icon: "propertyManager.svg", key: "property_manager" },
  { name: "Tenant", icon: "tenent.svg", key: "tenant" },
];

// Options for "Find Rental" flow  
const seekOptions = [
  { name: "Student", icon: "property_Owner.svg", key: "student" },
  { name: "Working Professional", icon: "propertyManager.svg", key: "working_professional" },
];

export default function EditAssociationType({ formData, onNext, onBack, updateFormData }) {
  const [selectedAssociation, setSelectedAssociation] = useState(formData?.associationType || '');
  
  const isOfferFlow = formData?.rentalOrSeek === "Offer Rental";
  const options = isOfferFlow ? offerOptions : seekOptions;
  
  useEffect(() => {
    setSelectedAssociation(formData?.associationType || '');
  }, [formData]);

  const handleSelect = (association) => {
    setSelectedAssociation(association);
    updateFormData({ associationType: association });
  };

  const handleNext = () => {
    if (selectedAssociation) {
      onNext({ associationType: selectedAssociation });
    }
  };

  const getTitle = () => {
    if (isOfferFlow) {
      return "How are you associated with this property?";
    } else {
      return "What describes you best?";
    }
  };

  return (
    <div className="space-y-8">
      <div className="text-center space-y-4">
        <h2 className="text-2xl font-semibold">{getTitle()}</h2>
        <p className="text-gray-600">
          {isOfferFlow 
            ? "Select your relationship to the property you want to list"
            : "This helps us tailor your property search experience"
          }
        </p>
      </div>

      <div className="flex flex-row flex-wrap justify-center items-center gap-4 max-w-4xl mx-auto">
        {options.map((option) => (
          <Card
            key={option.key}
            className={cn(
              "p-6 w-[48%] lg:w-[240px] h-[160px] lg:h-[200px] cursor-pointer transition-all hover:shadow-md",
              selectedAssociation === option.key
                ? "border-[#EE436B] bg-pink-50 shadow-md"
                : "border-gray-200 hover:border-gray-300"
            )}
            onClick={() => handleSelect(option.key)}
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
      {selectedAssociation && (
        <div className="max-w-md mx-auto p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-800 text-center">
            {isOfferFlow 
              ? `You're proceeding as a ${options.find(o => o.key === selectedAssociation)?.name.toLowerCase()}`
              : `We'll customize the search for ${options.find(o => o.key === selectedAssociation)?.name.toLowerCase()}s`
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
          disabled={!selectedAssociation}
          className="bg-[#EE436B] hover:bg-[#EE436B]/90"
        >
          Next
        </Button>
      </div>
    </div>
  );
}