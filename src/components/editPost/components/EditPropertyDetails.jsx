'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import LocationMap from './LocationMap';

export default function EditPropertyDetails({ formData, updateFormData, isCoreFieldsReadOnly = false }) {
  const [houseNumber, setHouseNumber] = useState(formData?.address?.house_no || '');
  const [addressLine1, setAddressLine1] = useState(formData?.address?.address_line1 || '');
  const [addressLine2, setAddressLine2] = useState(formData?.address?.address_line2 || '');
  const [city, setCity] = useState(formData?.address?.city || '');
  const [state, setState] = useState(formData?.address?.state || '');
  const [country, setCountry] = useState(formData?.address?.country || '');
  const [postalCode, setPostalCode] = useState(formData?.address?.zip_code || '');
  const [searchAddress, setSearchAddress] = useState('');

  useEffect(() => {
    setHouseNumber(formData?.address?.house_no || '');
    setAddressLine1(formData?.address?.address_line1 || '');
    setAddressLine2(formData?.address?.address_line2 || '');
    setCity(formData?.address?.city || '');
    setState(formData?.address?.state || '');
    setCountry(formData?.address?.country || '');
    setPostalCode(formData?.address?.zip_code || '');
  }, [formData]);

  const handleLocationChange = (field, value) => {
    const updates = { ...formData?.address, [field]: value };
    updateFormData({ address: updates });

    switch (field) {
      case 'house_no':
        setHouseNumber(value);
        break;
      case 'address_line1':
        setAddressLine1(value);
        break;
      case 'address_line2':
        setAddressLine2(value);
        break;
      case 'city':
        setCity(value);
        break;
      case 'state':
        setState(value);
        break;
      case 'country':
        setCountry(value);
        break;
      case 'postal_code':
        setPostalCode(value);
        break;
    }
  };

  const handleAddressSearch = (e) => {
    setSearchAddress(e.target.value);
    // Your existing address search logic here
  };

  // Handle location selection from map
  const handleLocationSelect = (location) => {
    console.log('Location selected:', location);

    // Extract coordinates from the nested structure
    const latitude = location.latitude;
    const longitude = location.longitude;
    const address = location.address;

    if (!latitude || !longitude) {
      console.error('Invalid location data received');
      return;
    }
    let latitudeUpdate = latitude.toString();
    let longitudeUpdate = longitude.toString();
    // Update coordinates
    const updates = {

    };

    // If address data is available, update address fields
    if (address) {
      if (address.house_no) {
        updates.house_no = address.house_no;
      }
      if (address.address_details) {
        updates.address_line1 = address.address_details;
      }
      if (address.formatted_address) {
        updates.address_line2 = address.formatted_address;
      }
      // Map other address fields
      if (address.city) {
        updates.city = address.city;
      }

      if (address.state) {
        updates.state = address.state;
      }

      if (address.postal_code) {
        updates.zip_code = address.postal_code;
      }

      if (address.country) {
        updates.country = address.country;
      }

      // Store formatted address if needed
      if (address.formatted_address) {
        updates.formatted_address = address.formatted_address;
      }
    }

    // Update form data with all the information
    updateFormData({ address: updates });
    updateFormData({ latitude: latitudeUpdate, longitude: longitudeUpdate });

    console.log('Form updated with:', updates);
  };

  return (
    <div >
      {/* Property Location Section */}
      <div className="space-y-4">
        <h2 className="text-base font-medium text-black">Property Location</h2>

        <div className={cn("border rounded-lg p-4 bg-gray-50", isCoreFieldsReadOnly && "opacity-60 pointer-events-none")}>
          <LocationMap
            initialLat={formData?.latitude ? Number(formData.latitude) : null}
            initialLng={formData?.longitude ? Number(formData.longitude) : null}
            onLocationSelect={handleLocationSelect}
            className="h-[400px]"
            disabled={isCoreFieldsReadOnly}
          />
        </div>
        {/* Address Form Fields */}
        <div className="space-y-4">
          {/* House Number & Street Address */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-black">
                House Number <span className="text-[#FF6B85]">*</span>
              </Label>
              <Input
                type="text"
                placeholder="House/Apartment number"
                value={houseNumber}
                onChange={(e) => handleLocationChange('house_no', e.target.value)}
                className="border-gray-300 rounded"
                disabled={isCoreFieldsReadOnly}
              />
            </div>

          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-black">
                Address line 1 <span className="text-[#FF6B85]">*</span>
              </Label>
              <Input
                type="text"
                placeholder="Street name, area"
                value={addressLine1}
                onChange={(e) => handleLocationChange('address_line1', e.target.value)}
                className="border-gray-300 rounded"
                disabled={isCoreFieldsReadOnly}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-black">
                Address line 2 <span className="text-[#FF6B85]">*</span>
              </Label>
              <Input
                type="text"
                placeholder="Apartment, suite, unit, building, floor, etc."
                value={addressLine2}
                onChange={(e) => handleLocationChange('address_line2', e.target.value)}
                className="border-gray-300 rounded"
                disabled={isCoreFieldsReadOnly}
              />
            </div>

          </div>

          {/* City & State */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-black">
                City <span className="text-[#FF6B85]">*</span>
              </Label>
              <Input
                type="text"
                placeholder="City"
                value={city}
                onChange={(e) => handleLocationChange('city', e.target.value)}
                className="border-gray-300 rounded"
                disabled={isCoreFieldsReadOnly}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-black">
                State <span className="text-[#FF6B85]">*</span>
              </Label>
              <Input
                type="text"
                placeholder="State/Province"
                value={state}
                onChange={(e) => handleLocationChange('state', e.target.value)}
                className="border-gray-300 rounded"
                disabled={isCoreFieldsReadOnly}
              />
            </div>
          </div>

          {/* Country & Postal Code */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-black">
                Country <span className="text-[#FF6B85]">*</span>
              </Label>
              <Input
                type="text"
                placeholder="Country"
                value={country}
                onChange={(e) => handleLocationChange('country', e.target.value)}
                className="border-gray-300 rounded"
                disabled={isCoreFieldsReadOnly}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-black">
                Zip Code <span className="text-[#FF6B85]">*</span>
              </Label>
              <Input
                type="text"
                placeholder="Postal/ZIP code"
                value={postalCode}
                onChange={(e) => handleLocationChange('zip_code', e.target.value)}
                className="border-gray-300 rounded"
                disabled={isCoreFieldsReadOnly}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}