'use client';

import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { CalendarIcon, ChevronLeft, MapPinIcon } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { useUserStore } from '@/store/useUserStore';
import { FaCirclePlus } from "react-icons/fa6";
import { useRentalStore } from '@/store/useRentalStore';
import SelectedAttributes from '../common/SelectedAttributes';

const schema = z.object({
  preferred_location: z.string().min(1, 'Location is required'),
  rent_budget: z.number({ invalid_type_error: "Enter a number" }).min(1, 'Budget is required'),
  preferred_no_of_people: z.number({ invalid_type_error: "Enter a number" }).min(1, 'At least one person'),
  lease_duration: z.string().min(1, 'Please select lease duration'),
  payment_frequency: z.string().min(1, 'Select payment frequency'),
  preferred_gender: z.string().min(1, 'Gender selection required'),
  preferred_move_in_date: z.date({
    required_error: "Move in date is required",
    invalid_type_error: "Invalid date",
  }),
});

export default function PropertySeekAdditionalDetails({ onNext }) {
  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      preferred_location: '',
      rent_budget: undefined,
      payment_frequency: '',
      lease_duration: '',
      preferred_no_of_people: undefined,
      preferred_move_in_date: undefined,
      preferred_gender: '',
    },
  });

  const {
    postingType,
    setpropertyammenitiesPopupState,
  } = useUserStore();

  const {
    selectedAmenities,
    setSelectedAmenities,
    setSeekPropertyAddetionalDetails,
    seekPropertyAddetionalDetails,
  } = useRentalStore();

  
  const handleAdditionalDetailsChange = (field, value) => {
    setSeekPropertyAddetionalDetails({
      ...seekPropertyAddetionalDetails,
      [field]: value,
    });
  };

  const onSubmit = (data) => {
    const formatted = {
      preferred_location: data.preferred_location,
      rent_budget: data.rent_budget,
      payment_frequency: data.payment_frequency.toLowerCase(),
      preferred_move_in_date: data.preferred_move_in_date.toISOString().split('T')[0],
      lease_duration: data.lease_duration,
      required_amenities: selectedAmenities,
      preferred_no_of_people: data.preferred_no_of_people,
      preferred_gender: data.preferred_gender,
    };
    console.log(formatted);
    onNext(formatted);
  };

  return (
    <div  className="max-w-[96%] flex flex-col items-center mx-auto p-4 space-y-6 min-h-[250px]">
      <h2 className="text-3xl font-bold text-center">Additional Details</h2>

      <div className='w-full max-w-[700px]'>
        <Label className={"py-2"}>Preferred Location</Label>
        <div className="relative py-2">
          <Input
            placeholder="Enter location"
            {...register('preferred_location')}
            className="w-full h-12"
            onChange={e => {
              handleAdditionalDetailsChange('preferred_location', e.target.value);
              // Also call react-hook-form's onChange
              register('preferred_location').onChange(e);
            }}
          />
          <MapPinIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        </div>
        {errors.preferred_location && <p className="text-sm text-red-500">{errors.preferred_location.message}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-[700px]">
        <div>
          <Label>Payment Frequency</Label>
          <Controller
            control={control}
            name="payment_frequency"
            render={({ field }) => ( 
              <Select
                onValueChange={val => {
                  handleAdditionalDetailsChange('payment_frequency', val);
                  // control.setValue('payment_frequency', val); // update react-hook-form
                }}
                value={seekPropertyAddetionalDetails.payment_frequency}
              >
                <SelectTrigger className="w-full min-h-12 py-2">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          {errors.payment_frequency && <p className="text-sm text-red-500">{errors.payment_frequency.message}</p>}
        </div>

        <div>
          <Label>Budget</Label>
          <Input
            type="number"
            name="rent_budget"
            value={seekPropertyAddetionalDetails.rent_budget || ""}
            onChange={e => handleAdditionalDetailsChange('rent_budget', Number(e.target.value))}
            className="h-12 py-2"
          />
          {errors.rent_budget && <p className="text-sm text-red-500">{errors.rent_budget.message}</p>}
        </div>

        <div>
          <Label>No. of people</Label>
          <Input
            type="number"
            name="preferred_no_of_people"
            value={seekPropertyAddetionalDetails.preferred_no_of_people || ""}
            onChange={e => handleAdditionalDetailsChange('preferred_no_of_people', Number(e.target.value))}
            className="h-12 py-2"
          />
          {errors.preferred_no_of_people && <p className="text-sm text-red-500">{errors.preferred_no_of_people.message}</p>}
        </div>

        <div>
          <Label>Preferred move in date</Label>
          <Controller
            control={control}
            name="preferred_move_in_date"
            render={({ field }) => (
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className={cn('w-full justify-start text-left font-normal py-2 h-12', !field.value && 'text-muted-foreground')}>
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {field.value ? format(field.value, 'PPP') : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={date => {
                      handleAdditionalDetailsChange('preferred_move_in_date', date);
                      field.onChange(date);
                    }}
                    className="rounded-md border shadow-sm"
                    captionLayout="dropdown"
                  />
                </PopoverContent>
              </Popover>
            )}
          />
          {errors.preferred_move_in_date && <p className="text-sm text-red-500">{errors.preferred_move_in_date.message}</p>}
        </div>

        <div>
          <Label>Lease duration</Label>
          <Controller
            control={control}
            name="lease_duration"
            render={({ field }) => ( 
              <RadioGroup
                onValueChange={val => {
                  handleAdditionalDetailsChange('lease_duration', val);
                  field.onChange(val);
                }}
                value={field.value}
                className="flex gap-4 py-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="3 months" id="lease-3" />
                  <Label htmlFor="lease-3">3 months</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="6 months" id="lease-6" />
                  <Label htmlFor="lease-6">6 months</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="12 months" id="lease-12" />
                  <Label htmlFor="lease-12">12 months</Label>
                </div>
              </RadioGroup>
            )}
          />
          {errors.lease_duration && <p className="text-sm text-red-500">{errors.lease_duration.message}</p>}
        </div>

        <div>
          <Label>Preferred Gender</Label>
          <Controller
            control={control}
            name="preferred_gender"
            render={({ field }) => (  
              <RadioGroup
                onValueChange={val => {
                  handleAdditionalDetailsChange('preferred_gender', val);
                  field.onChange(val);
                }}
                value={field.value}
                className="flex gap-4 py-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="male" id="gender-male" />
                  <Label htmlFor="gender-male">Male</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="female" id="gender-female" />
                  <Label htmlFor="gender-female">Female</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="No Preference" id="gender-any" />
                  <Label htmlFor="gender-any">No Preference</Label>
                </div>
              </RadioGroup>
            )}
          />
          {errors.preferred_gender && <p className="text-sm text-red-500">{errors.preferred_gender.message}</p>}
        </div>
      </div>

      <div className='w-full max-w-[700px]'>
        <Label>Amenities</Label>
        <div onClick={() => setpropertyammenitiesPopupState(true)} className="w-full items-center justify-center mt-1 border-dotted border-[1px] flex flex-col py-4 h-[100px] cursor-pointer hover:bg-gray-200 opacity-90 transition-all">
          <FaCirclePlus color={"#EE436B"} className="text-5xl" />
          <span className="py-1 text-[#1C252E] font-medium">Click to add</span>
        </div>
        <SelectedAttributes
          list={selectedAmenities}
          onRemove={(amenity) => {
            setSelectedAmenities(selectedAmenities.filter((item) => item !== amenity));
          }}
        />
      </div>
    </div>
  );
}