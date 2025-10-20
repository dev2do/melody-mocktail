'use client';

import { useMemo } from 'react';
import { Edit3, MapPin, Home, Star, Image, Settings } from 'lucide-react';

const InlineFormStepper = ({ formData, isPropertySeeking = false }) => {
  // Define comprehensive steps based on actual form fields
  const steps = useMemo(() => {
    if (isPropertySeeking) {
      return [
        {
          id: 'basic',
          title: 'Basic Info',
          icon: Edit3,
          fields: [
            { key: 'property_type', type: 'array', required: true, label: 'Property Types' },
            { key: 'seeking_type', type: 'array', required: true, label: 'Seeking Types' }
          ]
        },
        {
          id: 'location',
          title: 'Location & Budget',
          icon: MapPin,
          fields: [
            { key: 'preferred_location', type: 'string', required: true, label: 'Preferred Location' },
            { key: 'rent_budget', type: 'number', required: true, label: 'Budget' },
            { key: 'latitude', type: 'number', required: false, label: 'Latitude' },
            { key: 'longitude', type: 'number', required: false, label: 'Longitude' }
          ]
        },
        {
          id: 'details',
          title: 'Details',
          icon: Home,
          fields: [
            { key: 'preferred_move_in_date', type: 'string', required: true, label: 'Move-in Date' },
            { key: 'stay_duration', type: 'string', required: true, label: 'Stay Duration' },
            { key: 'user_type', type: 'string', required: false, label: 'User Type', allowEmpty: true },
            { key: 'preferred_no_of_people', type: 'number', required: false, label: 'Number of People' },
            { key: 'number_of_rooms', type: 'number', required: false, label: 'Number of Rooms' },
            { key: 'preferred_gender', type: 'string', required: false, label: 'Gender Preference' }
          ]
        },
        {
          id: 'preferences',
          title: 'Additional Info',
          icon: Star,
          fields: [
            { key: 'propertyseeking_name', type: 'string', required: false, label: 'Request Title' },
            { key: 'required_amenities', type: 'array', required: true, label: 'Required Amenities' },
            { key: 'overview', type: 'string', required: false, label: 'Overview' },
            { key: 'post_type', type: 'string', required: false, label: 'Post Type' }
          ]
        }
      ];
    } else {
      return [
        {
          id: 'basic',
          title: 'Basic Info',
          icon: Edit3,
          fields: [
            // { key: 'title', type: 'string', required: true, label: 'Property Title' },
            // { key: 'rent_price', type: 'number', required: true, label: 'Rent Price' }, // check letter 
            // { key: 'rent_currency', type: 'string', required: true, label: 'Currency' },
            { key: 'property_type', type: 'string', required: true, label: 'Property Type' },
            { key: 'rental_type', type: 'string', required: true, label: 'Rental Type' }
          ]
        },
        {
          id: 'location',
          title: 'Location',
          icon: MapPin,
          fields: [
            { key: 'address', type: 'object', required: true, label: 'Address', subKeys: ['city', 'state', 'address_details'] },
            { key: 'latitude', type: 'string', required: false, label: 'Latitude' },
            { key: 'longitude', type: 'string', required: false, label: 'Longitude' }
          ]
        },
        {
          id: 'details',
          title: 'Property Details',
          icon: Home,
          fields: [
            // For entire_property: check these fields
            ...(formData.rental_type === 'entire_property' ? [
              { key: 'available_from_date', type: 'string', required: true, label: 'Available Date' },
              { key: 'rent_duration', type: 'string', required: true, label: 'Rent Duration' },
              { key: 'total_bedrooms', type: 'number', required: false, label: 'Bedrooms' },
              { key: 'total_washrooms', type: 'number', required: false, label: 'Bathrooms' },
              { key: 'property_size', type: 'string', required: false, label: 'Property Size' }
            ] : [
              // For single_room/multiple_rooms: check room_details array
              { key: 'room_details', type: 'array', required: true, label: 'Room Details' }
            ])
          ]
        },
        {
          id: 'amenities',
          title: 'Amenities & Bills',
          icon: Star,
          fields: [
            { key: 'property_amenities', type: 'array', required: true, label: 'Property Amenities' },
            { key: 'bills_included', type: 'array', required: false, label: 'Bills Included' }
          ]
        },
        {
          id: 'media',
          title: 'Media & Photos',
          icon: Image,
          fields: [
            { key: 'property_photos', type: 'array', required: true, label: 'Property Photos' },
            { key: 'property_videos', type: 'array', required: false, label: 'Property Videos' }
          ]
        },
        {
          id: 'additional',
          title: 'Additional Details',
          icon: Settings,
          fields: [
            { key: 'tenant_questions', type: 'array', required: false, label: 'Tenant Questions' },
            { key: 'preferences', type: 'object', required: false, label: 'Tenant Preferences' }
          ]
        }
      ];
    }
  }, [isPropertySeeking, formData]);

  // Comprehensive field validation logic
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
        
        // Check specific subkeys if defined
        if (field.subKeys && field.subKeys.length > 0) {
          return field.subKeys.some(subKey => 
            value[subKey] && typeof value[subKey] === 'string' && value[subKey].trim() !== ''
          );
        }
        
        // General object validation - has meaningful properties
        return Object.keys(value).length > 0 && 
               Object.values(value).some(val => val && val !== '' && val !== null);
      
      default:
        return value && value.toString().trim() !== '';
    }
  };

  // Calculate completion for each step with comprehensive validation
  const stepCompletions = useMemo(() => {
    return steps.map(step => {
      let requiredCompleted = 0;
      let requiredTotal = 0;
      let optionalCompleted = 0;
      let optionalTotal = 0;
      
      step.fields.forEach(field => {
        const fieldValue = formData[field.key];
        const isFieldCompleted = validateField(field, fieldValue);
        
        
        if (field.required) {
          requiredTotal++;
          if (isFieldCompleted) requiredCompleted++;
        } else {
          optionalTotal++;
          if (isFieldCompleted) optionalCompleted++;
        }
      });

      // Calculate percentage: 100% when all required fields are complete
      let percentage = 0;
      
      if (requiredTotal > 0) {
        if (requiredCompleted === requiredTotal) {
          // All required fields completed = 100%
          percentage = 100;
        } else {
          // Show progress based on required fields only
          percentage = Math.round((requiredCompleted / requiredTotal) * 100);
        }
      } else if (optionalTotal > 0) {
        // If only optional fields, show based on optional completion
        percentage = Math.round((optionalCompleted / optionalTotal) * 100);
      }
      
      const isCompleted = requiredTotal === requiredCompleted;
      
      return {
        ...step,
        percentage,
        isCompleted,
        completedFields: requiredCompleted + optionalCompleted,
        totalFields: requiredTotal + optionalTotal,
        requiredCompleted,
        requiredTotal,
        optionalCompleted,
        optionalTotal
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

  return (
    <div className="mb-8">
      {/* Overall Progress Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Complete Your Listing</h3>
        <div className="flex items-center space-x-2">
          <div className="text-sm text-gray-500">
            {overallCompletion.completedSteps} of {overallCompletion.totalSteps} steps
          </div>
          <div className="text-lg font-bold text-[#FF4F6E]">
            {overallCompletion.percentage}%
          </div>
        </div>
      </div>

      {/* Modern Stepper Design */}
      <div className="relative mb-8">
        {/* Steps Container with proper spacing */}
        <div className="flex items-start">
          {stepCompletions.map((step, stepIndex) => {
            const IconComponent = step.icon;
            const isCompleted = step.percentage === 100;
            const isActive = step.percentage > 0 && step.percentage < 100;
            const isLast = stepIndex === stepCompletions.length - 1;
            
            return (
              <div key={step.id} className="flex items-start flex-1">
                {/* Step Circle and Content */}
                <div className="flex flex-col items-center w-full">
                  {/* Step Circle */}
                  <div className={`
                    flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300 mb-3 relative z-10
                    ${isCompleted 
                      ? 'border-[#FF4F6E] bg-[#FF4F6E] text-white shadow-lg' 
                      : isActive 
                      ? 'border-[#FF4F6E] text-[#FF4F6E] bg-white shadow-sm' 
                      : 'border-gray-300 text-gray-400 bg-gray-50'
                    }
                  `}>
                    {isCompleted ? (
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    ) : (
                      <IconComponent className="w-4 h-4" />
                    )}
                  </div>

                  {/* Step Info */}
                  <div className="text-center w-full px-1">
                    <h4 className={`text-xs font-medium mb-2 leading-tight ${
                      isCompleted ? 'text-[#FF4F6E]' 
                      : isActive ? 'text-gray-900' 
                      : 'text-gray-500'
                    }`}>
                      {step.title}
                    </h4>
                    
                    {/* Progress Badge */}
                    <div className={`
                      inline-flex items-center px-2 py-1 rounded-full text-xs font-medium transition-all duration-300 mb-1
                      ${isCompleted 
                        ? 'bg-green-100 text-green-600 border border-green-200' 
                        : isActive 
                        ? 'bg-[#FF4F6E]/10 text-[#FF4F6E] border border-[#FF4F6E]/20' 
                        : 'bg-gray-100 text-gray-500 border border-gray-200'
                      }
                    `}>
                      {step.percentage}%
                    </div>
                    
                    {/* Status Text */}
                    <p className="text-xs text-gray-400">
                      {isCompleted ? 'Complete' : isActive ? 'In Progress' : 'Pending'}
                    </p>
                  </div>
                </div>

                {/* Connection Line - Only show if current step is completed and not last step */}
                {!isLast && isCompleted && (
                  <div className="flex-1 flex items-center px-2" style={{ marginTop: '1.25rem' }}>
                    <div className="h-0.5 w-full bg-[#FF4F6E] transition-all duration-500"></div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Progress Message */}
      {/* <div className="mt-4 text-center">
        <p className="text-sm text-gray-600">
          {overallCompletion.percentage === 100 
            ? '🎉 Perfect! Your form is complete and ready to publish.' 
            : overallCompletion.percentage >= 75 
            ? '📝 Almost there! Just a few more details to complete.' 
            : overallCompletion.percentage >= 50 
            ? '⚡ Great progress! You\'re halfway done.' 
            : '🚀 Let\'s get started! Fill out the form step by step.'
          }
        </p>
      </div> */}
    </div>
  );
};

export default InlineFormStepper;