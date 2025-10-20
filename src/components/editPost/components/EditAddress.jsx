'use client';

import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ChevronLeft } from 'lucide-react';

const AddressSchema = z.object({
  house_no: z.string().min(1, 'House number is required'),
  address_details: z.string().min(1, 'Street address is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  country: z.string().min(1, 'Country is required'),
  postal_code: z.string().min(1, 'Postal code is required'),
});

export default function EditAddress({ formData, onNext, onBack, updateFormData }) {
  const {
    control,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(AddressSchema),
    defaultValues: {
      house_no: formData?.address?.house_no || '',
      address_details: formData?.address?.address_details || '',
      city: formData?.address?.city || '',
      state: formData?.address?.state || '',
      country: formData?.address?.country || '',
      postal_code: formData?.address?.postal_code || '',
    }
  });

  // Watch form values to update parent state
  const watchedValues = watch();

  useEffect(() => {
    const subscription = watch((value) => {
      updateFormData({
        address: {
          house_no: value.house_no,
          address_details: value.address_details,
          city: value.city,
          state: value.state,
          country: value.country,
          postal_code: value.postal_code
        }
      });
    });
    return () => subscription.unsubscribe();
  }, [watch, updateFormData]);

  const onSubmit = (data) => {
    const addressData = {
      address: {
        house_no: data.house_no,
        address_details: data.address_details,
        city: data.city,
        state: data.state,
        country: data.country,
        postal_code: data.postal_code
      }
    };
    
    onNext(addressData);
  };

  const getTitle = () => {
    if (formData?.rentalOrSeek === "Find Rental") {
      return "Where are you looking for a property?";
    }
    return "Where is your property located?";
  };

  const getDescription = () => {
    if (formData?.rentalOrSeek === "Find Rental") {
      return "Enter your preferred location details";
    }
    return "Provide the complete address of your property";
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <div className="text-center space-y-4">
        <h3 className="text-2xl font-semibold">{getTitle()}</h3>
        <p className="text-gray-600">{getDescription()}</p>
      </div>

      <div className="max-w-2xl mx-auto space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* House Number */}
          <div className="space-y-2">
            <Label htmlFor="house_no">House/Unit Number *</Label>
            <Controller
              name="house_no"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  id="house_no"
                  placeholder="House/Apartment number"
                  className={errors.house_no ? 'border-red-500' : ''}
                />
              )}
            />
            {errors.house_no && (
              <p className="text-red-500 text-sm">{errors.house_no.message}</p>
            )}
          </div>

          {/* Street Address */}
          <div className="space-y-2">
            <Label htmlFor="address_details">Street Address *</Label>
            <Controller
              name="address_details"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  id="address_details"
                  placeholder="Street name, area"
                  className={errors.address_details ? 'border-red-500' : ''}
                />
              )}
            />
            {errors.address_details && (
              <p className="text-red-500 text-sm">{errors.address_details.message}</p>
            )}
          </div>

          {/* City */}
          <div className="space-y-2">
            <Label htmlFor="city">City *</Label>
            <Controller
              name="city"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  id="city"
                  placeholder="City"
                  className={errors.city ? 'border-red-500' : ''}
                />
              )}
            />
            {errors.city && (
              <p className="text-red-500 text-sm">{errors.city.message}</p>
            )}
          </div>

          {/* State */}
          <div className="space-y-2">
            <Label htmlFor="state">State/Province *</Label>
            <Controller
              name="state"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  id="state"
                  placeholder="State or Province"
                  className={errors.state ? 'border-red-500' : ''}
                />
              )}
            />
            {errors.state && (
              <p className="text-red-500 text-sm">{errors.state.message}</p>
            )}
          </div>

          {/* Country */}
          <div className="space-y-2">
            <Label htmlFor="country">Country *</Label>
            <Controller
              name="country"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  id="country"
                  placeholder="Country"
                  className={errors.country ? 'border-red-500' : ''}
                />
              )}
            />
            {errors.country && (
              <p className="text-red-500 text-sm">{errors.country.message}</p>
            )}
          </div>

          {/* Postal Code */}
          <div className="space-y-2">
            <Label htmlFor="postal_code">Postal/ZIP Code *</Label>
            <Controller
              name="postal_code"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  id="postal_code"
                  placeholder="Postal or ZIP code"
                  className={errors.postal_code ? 'border-red-500' : ''}
                />
              )}
            />
            {errors.postal_code && (
              <p className="text-red-500 text-sm">{errors.postal_code.message}</p>
            )}
          </div>
        </div>

        {/* Address Preview */}
        {watchedValues.house_no && watchedValues.city && (
          <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
            <h4 className="font-medium mb-2">Address Preview:</h4>
            <p className="text-sm text-gray-700">
              {watchedValues.house_no}, {watchedValues.address_details}<br />
              {watchedValues.city}, {watchedValues.state} {watchedValues.postal_code}<br />
              {watchedValues.country}
            </p>
          </div>
        )}
      </div>

      {/* Navigation buttons */}
      <div className="flex justify-between max-w-md mx-auto">
        <Button 
          type="button"
          variant="outline" 
          onClick={onBack}
          className="flex items-center gap-2"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </Button>
        
        <Button 
          type="submit"
          className="bg-[#EE436B] hover:bg-[#EE436B]/90"
        >
          Next
        </Button>
      </div>
    </form>
  );
}