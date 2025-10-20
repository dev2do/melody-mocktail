'use client';

import { useMemo } from 'react';

const CompactStepperIndicator = ({ formData, isPropertySeeking = false }) => {
  // Define simplified steps for header with proper validation
  const steps = useMemo(() => {
    if (isPropertySeeking) {
      return [
        { 
          name: 'Basic',
          fields: [
            { key: 'property_type', type: 'array', required: true },
            { key: 'seeking_type', type: 'array', required: true }
          ]
        },
        { 
          name: 'Location',
          fields: [
            { key: 'preferred_location', type: 'string' },
            { key: 'rent_budget', type: 'number' }
          ]
        },
        { 
          name: 'Details',
          fields: [
            { key: 'preferred_move_in_date', type: 'string' },
            { key: 'stay_duration', type: 'string' }
          ]
        },
        { 
          name: 'Additional',
          fields: [
            { key: 'required_amenities', type: 'array', required: true }
          ]
        }
      ];
    } else {
      return [
        { 
          name: 'Basic',
          fields: [
            // { key: 'title', type: 'string' },
            // { key: 'rent_price', type: 'number' },
            { key: 'property_type', type: 'string' },
            { key: 'rental_type', type: 'string' }
          ]
        },
        { 
          name: 'Location',
          fields: [
            { key: 'address', type: 'object', subKeys: ['city', 'state', 'address_details'] }
          ]
        },
        { 
          name: 'Details',
          fields: [
            // For entire_property: check these fields
            ...(formData.rental_type === 'entire_property' ? [
              { key: 'available_from_date', type: 'string' },
              { key: 'total_bedrooms', type: 'number' }
            ] : [
              // For single_room/multiple_rooms: check room_details array
              { key: 'room_details', type: 'array', required: true }
            ])
          ]
        },
        { 
          name: 'Amenities',
          fields: [
            { key: 'property_amenities', type: 'array' }
          ]
        },
        { 
          name: 'Media',
          fields: [
            { key: 'property_photos', type: 'array' }
          ]
        },
        { 
          name: 'Additional',
          fields: [
            { key: 'tenant_questions', type: 'array' },
            { key: 'preferences', type: 'object' }
          ]
        }
      ];
    }
  }, [isPropertySeeking, formData]);

  // Use same validation logic as InlineFormStepper
  const validateField = (field, value) => {
    // Handle optional fields with null values
    if ((value === null || value === undefined) && !field.required) {
      return true; // Optional fields with null are considered valid
    }
    
    if (value === null || value === undefined) return false;

    switch (field.type) {
      case 'string':
        // Handle date strings specially
        if (field.key.includes('date')) {
          return typeof value === 'string' && value.trim() !== '' && !isNaN(Date.parse(value));
        }
        
        // Handle allowEmpty flag for fields like user_type that can be empty string
        if (field.allowEmpty && typeof value === 'string') {
          return true; // Empty strings are valid for fields with allowEmpty
        }
        
        return typeof value === 'string' && value.trim() !== '';
      
      case 'number':
        // Accept both numbers and valid numeric strings, including 0 for some fields
        if (typeof value === 'number') {
          return field.key === 'preferred_no_of_people' || field.key === 'number_of_rooms' 
            ? value >= 0 
            : value > 0;
        }
        if (typeof value === 'string' && value.trim() !== '' && !isNaN(Number(value))) {
          const numValue = Number(value);
          return field.key === 'preferred_no_of_people' || field.key === 'number_of_rooms' 
            ? numValue >= 0 
            : numValue > 0;
        }
        return false;
      
      case 'array':
        if (!Array.isArray(value) || value.length === 0) return false;
        
        // Special validation for room_details array
        if (field.key === 'room_details') {
          return value.every(room => 
            room && typeof room === 'object' && 
            room.room_number && 
            room.room_type && 
            room.available_from_date &&
            room.rent_price &&
            room.rent_duration
          );
        }
        
        return true;
      
      case 'object':
        if (!value || typeof value !== 'object') return false;
        
        if (field.subKeys && field.subKeys.length > 0) {
          return field.subKeys.some(subKey => 
            value[subKey] && typeof value[subKey] === 'string' && value[subKey].trim() !== ''
          );
        }
        
        return Object.keys(value).length > 0 && 
               Object.values(value).some(val => val && val !== '' && val !== null);
      
      default:
        return value && value.toString().trim() !== '';
    }
  };

  const stepCompletions = useMemo(() => {
    return steps.map((step, index) => {
      let completedFields = 0;
      
      step.fields.forEach(field => {
        const fieldValue = formData[field.key];
        if (validateField(field, fieldValue)) {
          completedFields++;
        }
      });

      const percentage = step.fields.length > 0 
        ? Math.round((completedFields / step.fields.length) * 100) 
        : 0;
      
      return {
        ...step,
        index,
        percentage,
        isCompleted: percentage === 100,
        completedFields,
        totalFields: step.fields.length
      };
    });
  }, [formData, steps]);

  const overallCompletion = useMemo(() => {
    const totalSteps = stepCompletions.length;
    const completedSteps = stepCompletions.filter(step => step.isCompleted).length;
    const avgPercentage = Math.round(
      stepCompletions.reduce((sum, step) => sum + step.percentage, 0) / totalSteps
    );

    return {
      completedSteps,
      totalSteps,
      percentage: avgPercentage
    };
  }, [stepCompletions]);

  const getStepColor = (step, index) => {
    if (step.isCompleted) return '#10B981'; // green-500
    if (step.percentage >= 50) return '#3B82F6'; // blue-500
    if (step.percentage > 0) return '#F59E0B'; // yellow-500
    return '#E5E7EB'; // gray-300
  };

  return (
    <div className="flex items-center space-x-3">
      {/* Mini Stepper Dots */}
      <div className="flex items-center space-x-1">
        {stepCompletions.map((step, index) => {
          const isLast = index === stepCompletions.length - 1;
          
          return (
            <div key={step.name} className="flex items-center">
              {/* Step Dot */}
              <div 
                className="w-2 h-2 rounded-full transition-all duration-300"
                style={{ backgroundColor: getStepColor(step, index) }}
                title={`${step.name}: ${step.percentage}%`}
              />
              
              {/* Connector */}
              {!isLast && (
                <div 
                  className="w-2 h-0.5 transition-all duration-300"
                  style={{ 
                    backgroundColor: step.isCompleted && stepCompletions[index + 1]?.percentage > 0 
                      ? '#10B981' 
                      : '#E5E7EB'
                  }}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Completion Stats */}
      <div className="flex items-center space-x-2 text-xs">
        <span className="text-gray-500">
          {overallCompletion.completedSteps}/{overallCompletion.totalSteps}
        </span>
        <span 
          className="font-bold"
          style={{ color: getStepColor({ percentage: overallCompletion.percentage, isCompleted: overallCompletion.percentage === 100 }) }}
        >
          {overallCompletion.percentage}%
        </span>
      </div>
    </div>
  );
};

export default CompactStepperIndicator;