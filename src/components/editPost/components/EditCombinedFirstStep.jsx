'use client';

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation'
import { Calendar, DollarSign } from 'lucide-react';
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

const leaseDurations = [
  { value: '3_months', label: '3M' },
  { value: '6_months', label: '6M' },
  { value: '12_months', label: '12M' }
];

const furnishedOptions = [
  { value: 'fully_furnished', label: 'Fully' },
  { value: 'partly_furnished', label: 'Partly' },
  { value: 'not_furnished', label: 'No' }
];

const preferredTenantOptions = [
  { value: 'working', label: 'Working' },
  { value: 'student', label: 'student' },
  { value: 'no_preference', label: 'No Preference' }
];
const offerAssociationOptions = [
  { name: "Owner", icon: "property_Owner.svg", key: "owner" },
  { name: "Property Manager", icon: "propertyManager.svg", key: "property_manager" },
  { name: "Tenant", icon: "tenent.svg", key: "tenant" },
];

const propertyTypes = [
  { name: "Apartment", icon: "apartment.svg", val: "apartment" },
  { name: "Condo", icon: "condo.svg", val: "condo" },
  { name: "Single Family House", icon: "single_family_house.svg", val: "single_family_home" },
  { name: "Town Home", icon: "town_house.svg", val: "townhouse" },
];

const rentalTypes = [
  { name: "Rooms", icon: "multiroom.svg", val: "rooms" },
  { name: "Entire Property", icon: "entire_property.svg", val: "entire_property" },
];

export default function EditCombinedFirstStep({ formData, updateFormData, propertyData, isCoreFieldsReadOnly = false }) {
  const router = useRouter();

  // Helper function to format date for input[type="date"]
  const formatDateForInput = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '';
      return date.toISOString().split('T')[0];
    } catch (error) {
      console.error('Error formatting date:', error);
      return '';
    }
  };

  const [associationType, setAssociationType] = useState(formData?.user_role || '');
  const [selectedPropertyType, setSelectedPropertyType] = useState(formData?.property_type || '');
  const [selectedRentalType, setSelectedRentalType] = useState(formData?.rental_type || '');
  const [entirePropertyData, setEntirePropertyData] = useState({
    rent_price: formData?.rent_price || '',
    sublease: formData?.sublease || false,
    total_bedrooms: formData?.total_bedrooms || '',
    total_washrooms: formData?.total_washrooms || '',
    preferred_tenant: formData?.preferred_tenant || '',
    rent_duration: formData?.rent_duration || '',
    property_size: formData?.property_size || '',
    available_from_date: formatDateForInput(formData?.available_from_date) || '',
    preferences: {
      ...formData?.preferences,
      furnished: formData?.preferences?.furnished || ''
    }
  });

  useEffect(() => {
    setAssociationType(formData?.user_role || '');
    setSelectedPropertyType(formData?.property_type || '');
    setSelectedRentalType(formData?.rental_type || '');
    setEntirePropertyData({
      rent_price: formData?.rent_price || '',
      sublease: formData?.sublease || false,
      total_bedrooms: formData?.total_bedrooms || '',
      total_washrooms: formData?.total_washrooms || '',
      preferred_tenant: formData?.preferred_tenant || '',
      rent_duration: formData?.rent_duration || '',
      property_size: formData?.property_size || '',
      available_from_date: formatDateForInput(formData?.available_from_date) || '',
      preferences: {
        ...formData?.preferences,
        furnished: formData?.preferences?.furnished || ''
      }
    });
  }, [formData, propertyData]);

  const handleAssociationChange = (association) => {
    setAssociationType(association);
    updateFormData({ user_role: association });
  };

  const handlePropertyTypeChange = (type) => {
    setSelectedPropertyType(type);
    updateFormData({ property_type: type });
  };

  const handleRentalTypeChange = (type) => {
    setSelectedRentalType(type);
    updateFormData({ rental_type: type });
  };

  const handleEntirePropertyChange = (field, value) => {
    const updatedData = { ...entirePropertyData, [field]: value };
    setEntirePropertyData(updatedData);
    updateFormData(updatedData);
  };

  const handlePreferenceChange = (field, value) => {
    const updatedPreferences = {
      ...entirePropertyData.preferences,
      [field]: value
    };
    const updatedData = {
      ...entirePropertyData,
      preferences: updatedPreferences
    };
    setEntirePropertyData(updatedData);
    updateFormData(updatedData);
  };
  const SelectionCard = ({ title, options, selectedValue, onChange, required = false }) => (
    <div className=" flex flex-col" style={{ gap: '14px', }}>
      <div className="flex items-center" style={{ minHeight: '20px' }}>
        <span className="text-black text-base font-medium" style={{ fontSize: '16px', lineHeight: '24px' }}>
          {title}
        </span>
        {required && <span className="text-red-500 ml-1">*</span>}
      </div>
      <div className="flex" style={{ gap: '8px' }}>
        {options.map((option) => (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            className={cn(
              'flex-1 border rounded-lg text-center text-sm transition-all flex items-center justify-center',
              selectedValue === option.value
                ? 'bg-[#FFF5F7] border-[#FF6B85] text-black'
                : 'bg-white border-gray-300 text-black hover:border-gray-400'
            )}
            style={{
              padding: selectedValue === option.value ? '11.5px 4px 10.5px' : '13px 4px',
              minHeight: '42px',
              lineHeight: '20px',
              color: selectedValue === option.value ? '#FF6B85' : '#000'
            }}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
  return (
    <div className="space-y-5" style={{ fontSize: '14px', fontWeight: '500' }}>
      {/* I am the... section */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5">
          <span className="text-black font-semibold">I am the...</span>
        </div>
        <p className="text-[#4B5563] text-xs ml-0.5">How are you associated with this property?</p>

        <div className="flex gap-2.5 mt-3">
          
          {offerAssociationOptions.map((option) => (
            <button
              key={option.key}
              onClick={() => !isCoreFieldsReadOnly && handleAssociationChange(option.key)}
              disabled={isCoreFieldsReadOnly}
              className={cn(
                "w-[140px] border rounded-md transition-all flex flex-col items-center gap-0.5 py-2",
                associationType === option.key
                  ? "border-[#FF6B85] bg-[#FFF5F7]"
                  : "border-gray-200 bg-white hover:border-gray-300",
                isCoreFieldsReadOnly && "opacity-60 cursor-not-allowed"
              )}
            >
              <div className="w-5 h-5 mt-2">
                <img
                  src={`/svg/${option.icon}`}
                  alt={option.name}
                  className={cn(
                    "w-5 h-5 object-contain",
                    associationType === option.key ? "filter-pink" : ""
                  )}
                />
              </div>
              <span className={cn(
                "text-xs leading-5 mb-2",
                associationType === option.key ? "text-black" : "text-black"
              )}>
                {option.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Property type section */}
      <div className="space-y-2 mt-7">
        <p className="text-black font-semibold ml-0.5">What type of property are you listing?</p>

        <div className="flex gap-2.5 mt-3 ml-0.5">
          {propertyTypes.map((type) => (
            <button
              key={type.val}
              onClick={() => !isCoreFieldsReadOnly && handlePropertyTypeChange(type.val)}
              disabled={isCoreFieldsReadOnly}
              className={cn(
                "flex-1 border rounded-md transition-all flex flex-col items-center gap-0.5 py-2",
                selectedPropertyType === type.val
                  ? "border-[#FF6B85] bg-[#FFF5F7]"
                  : "border-gray-200 bg-white hover:border-gray-300",
                isCoreFieldsReadOnly && "opacity-60 cursor-not-allowed"
              )}
            >
              <div className="w-5 h-5 mt-2">
                <img
                  src={`/svg/${type.icon}`}
                  alt={type.name}
                  className={cn(
                    "w-5 h-5 object-contain",
                    selectedPropertyType === type.val ? "filter-pink" : ""
                  )}
                />
              </div>
              <span className={cn(
                "text-xs leading-5 mb-2 text-center px-2",
                selectedPropertyType === type.val ? "text-black" : "text-black"
              )}>
                {type.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Rental type section */}
      <div className="space-y-2 mt-7">
        <p className="text-black font-semibold ml-0.5">How do you want to rent out your property?</p>

        <div className="flex gap-2.5 mt-3 ml-1 mr-1">
          {rentalTypes.map((type) => (
            <button
              key={type.val}
              onClick={() => !isCoreFieldsReadOnly && handleRentalTypeChange(type.val)}
              disabled={isCoreFieldsReadOnly}
              className={cn(
                "border rounded-md transition-all flex items-center gap-5 py-3.5 px-2",
                type.name === "Rooms" ? "w-[163px]" : "w-[195px]",
                selectedRentalType === type.val
                  ? "border-[#FF6B85] bg-[#FFF5F7]"
                  : "border-gray-200 bg-white hover:border-gray-300",
                isCoreFieldsReadOnly && "opacity-60 cursor-not-allowed"
              )}
            >
              <div className="w-5 h-5">
                <img
                  src={`/svg/${type.icon}`}
                  alt={type.name}
                  className={cn(
                    "w-5 h-5 object-contain",
                    selectedRentalType === type.val ? "filter-pink" : ""
                  )}
                />
              </div>
              <span className={cn(
                "text-sm leading-[18px]",
                selectedRentalType === type.val ? "text-black" : "text-black"
              )}>
                {type.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {formData?.rental_type === 'entire_property' && (
        <div className="space-y-6 mt-8">
          {/* Rent Amount and Size Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Rent Amount */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-900">
                Rent Amount <span className="text-[#FF6B85]">*</span>
              </Label>
              <div className="relative">
                <Input
                  type="number"
                  placeholder="Monthly rent"
                  value={entirePropertyData.rent_price}
                  onChange={(e) => {
                    const value = Math.max(0, e.target.value);
                    handleEntirePropertyChange('rent_price', value);
                  }}
                  onWheel={(e) => e.target.blur()}
                  min="0"
                  className="pl-10 h-10 bg-white border-gray-300 focus:border-[#FF6B85] focus:ring-[#FF6B85]"
                />
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                  <DollarSign className="h-5 w-5 text-gray-400" />
                  {/* <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M8 1V15M3 4H12C12.5304 4 13.0391 4.21071 13.4142 4.58579C13.7893 4.96086 14 5.46957 14 6V10C14 10.5304 13.7893 11.0391 13.4142 11.4142C13.0391 11.7893 12.5304 12 12 12H3" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg> */}
                </div>
              </div>
            </div>

            {/* Property Size */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-900">
                Size <span className="text-[#FF6B85]">*</span>
              </Label>
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Enter in square feet."
                  value={entirePropertyData.property_size}
                  onChange={(e) => handleEntirePropertyChange('property_size', e.target.value)}
                  className="pr-10 h-10 bg-white border-gray-300 focus:border-[#FF6B85] focus:ring-[#FF6B85]"
                />
              </div>
            </div>
          </div>

          {/* Available From and Stay Duration Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Available From */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-900">
                Available From <span className="text-[#FF6B85]">*</span>
              </Label>
              <div className="relative">
                <Input
                  type="date"
                  value={entirePropertyData.available_from_date}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => handleEntirePropertyChange('available_from_date', e.target.value)}
                  className="pl-10 h-10 bg-white border-gray-300 focus:border-[#FF6B85] focus:ring-[#FF6B85]"
                />
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
              </div>
            </div>

            {/* Stay Duration */}
            <div className="flex items-center space-x-3">
              <Checkbox
                id="sublease"
                checked={entirePropertyData.sublease}
                onCheckedChange={(checked) => handleEntirePropertyChange('sublease', checked)}
                className="w-4 h-4 border-gray-500 data-[state=checked]:bg-[#FF6B85] data-[state=checked]:border-[#FF6B85]"
              />
              <Label htmlFor="sublease" className="text-sm font-medium text-gray-900 cursor-pointer">
                On Sublease
              </Label>
              {/* <Label className="text-sm font-medium text-gray-900">
                Stay Duration <span className="text-[#FF6B85]">*</span>
              </Label>
              <Select 
                value={entirePropertyData.rent_duration} 
                onValueChange={(value) => handleEntirePropertyChange('rent_duration', value)}
              >
                <SelectTrigger className="h-10 bg-white border-gray-300 focus:border-[#FF6B85] focus:ring-[#FF6B85]">
                  <SelectValue placeholder="Select stay duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3M">3 Months</SelectItem>
                  <SelectItem value="6M">6 Months</SelectItem>
                  <SelectItem value="12M">12 Months</SelectItem>
                </SelectContent>
              </Select> */}
            </div>
          </div>

          {/* Total Bedrooms and Washrooms */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-900 ml-1.5">Total Bedrooms</Label>
              <Input
                type="number"
                placeholder="Number of bedrooms"
                value={entirePropertyData.total_bedrooms}
                onChange={(e) => {
                  const value = Math.max(0, e.target.value);
                  handleEntirePropertyChange('total_bedrooms', value);
                }}
                onWheel={(e) => e.target.blur()}
                min="0"
                className="h-11 bg-white border-gray-400 focus:border-[#FF6B85] focus:ring-[#FF6B85] text-base"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-900 ml-1.5">Total Washrooms</Label>
              <Input
                type="number"
                placeholder="Number of washrooms"
                value={entirePropertyData.total_washrooms}
                onChange={(e) => {
                  const value = Math.max(0, e.target.value);
                  handleEntirePropertyChange('total_washrooms', value);
                }}
                onWheel={(e) => e.target.blur()}
                min="0"
                className="h-11 bg-white border-gray-400 focus:border-[#FF6B85] focus:ring-[#FF6B85] text-base"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
            <SelectionCard
              title="Rent Duration"
              options={leaseDurations}
              selectedValue={entirePropertyData.rent_duration}
              onChange={(value) => handleEntirePropertyChange('rent_duration', value)}
            />
            <SelectionCard
              title="Preferred Tenant"
              options={preferredTenantOptions}
              selectedValue={entirePropertyData.preferred_tenant}
              onChange={(value) => handleEntirePropertyChange('preferred_tenant', value)}
            />
            {/* <SelectionCard
              title="Furnished Status"
              options={furnishedOptions}
              selectedValue={entirePropertyData.preferences?.furnished}
              onChange={(value) => handlePreferenceChange('furnished', value)}
              required
            /> */}
          </div>
          {/* Preferred Tenant and Sublease */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

          </div>
        </div>
      )}

      <style jsx>{`
        .filter-pink {
          filter: brightness(0) saturate(100%) invert(62%) sepia(95%) saturate(4893%) hue-rotate(322deg) brightness(101%) contrast(101%);
        }
        .filter-gray {
          filter: brightness(0) saturate(100%) invert(50%) sepia(15%) saturate(1166%) hue-rotate(182deg) brightness(96%) contrast(87%);
        }
      `}</style>
    </div>
  );
}