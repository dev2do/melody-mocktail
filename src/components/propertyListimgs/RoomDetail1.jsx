'use client';

import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { format } from 'date-fns';
import Link from 'next/link';
import {
  Home,
  Gavel,
  Luggage,
  ChevronLeft,
  CalendarIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useRentalStore } from '@/store/useRentalStore';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

const checkboxOptions = [
  "Do you have a stable monthly income?",
  "When do you plan to move in?",
  "How long do you intend to stay?",
  "How many people will be living in the property?",
  "Are you a student or working professional?"
];

const formSchema = z.object({
  room_number: z.string().min(1, 'Room number is required'),
  room_size: z.coerce.number().min(1, 'Room size is required'),
  room_type: z.enum(['Single Room', 'Shared Room']),
  bath_type: z.enum(['Attached Bath', 'Shared Bath']),
  total_beds: z.coerce.number().optional(),
  available_beds: z.coerce.number().optional(),
  rent_price: z.coerce.number().min(1, 'Rent is required'),
  sublease: z.boolean().default(false),
  payment_frequency: z.enum(['Monthly', 'Quarterly', 'Yearly']),
  available_from_date: z.date({ required_error: 'Select a date' }),
  lease_duration: z.enum(['3 months', '6 months', '12 months']),
  preferred_tenant: z.enum(['Working', 'Student', 'No preference']),
  preferred_gender: z.enum(['Male', 'Female', 'No Preference']),
});

export default function RoomDetail1({ roomIndex = 0, onNext, onBack, initialData, isModal = false }) {
  const [roomTenantQuestions, setRoomTenantQuestions] = useState(initialData?.tenant_questions || []);
  const [roomType, setRoomType] = useState(initialData?.room_type || '');

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      room_number: initialData?.room_number || '',
      room_size: initialData?.room_size || '',
      room_type: initialData?.room_type || undefined,
      bath_type: initialData?.bath_type || undefined,
      total_beds: initialData?.total_beds || '',
      available_beds: initialData?.available_beds || '',
      rent_price: initialData?.rent_price || '',
      sublease: initialData?.sublease || false,
      payment_frequency: initialData?.payment_frequency || undefined,
      available_from_date: initialData?.available_from_date ? new Date(initialData.available_from_date) : undefined,
      lease_duration: initialData?.lease_duration || undefined,
      preferred_tenant: initialData?.preferred_tenant || undefined,
      preferred_gender: initialData?.preferred_gender || undefined,
    },
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = form;

  const watchedRoomType = form.watch('room_type');

  const room_details = useRentalStore((state) => state.room_details);
  const setRoomDetailsArray = useRentalStore((state) => state.setRoomDetailsArray);
  const selectedAmenities = useRentalStore((state) => state.selectedAmenities);
  const { propertyMultiRooms, setPropertyMultiRooms } = useRentalStore();

  const toggleTenantQuestion = (option) => {
    const current = roomTenantQuestions || [];
    let updated;
    if (current.includes(option)) {
      updated = current.filter((item) => item !== option);
    } else if (current.length < 5) {
      updated = [...current, option];
    } else {
      updated = current;
    }
    setRoomTenantQuestions(updated);
  };
  const onSubmit = (data) => {
    console.log("datadata", data)
    const roomDetail = {
      room_number: data.room_number,
      room_size: data.room_size,
      room_type: data.room_type,
      bath_type: data.bath_type,
      total_beds: data.room_type === 'Shared Room' ? data.total_beds : null,
      available_beds: data.room_type === 'Shared Room' ? data.available_beds : null,
      available_from_date: data.available_from_date,
      rent_price: data.rent_price,
      sublease: data.sublease,
      lease_duration: data.lease_duration,
      payment_frequency: data.payment_frequency,
      preferred_tenant: data.preferred_tenant,
      preferred_gender: data.preferred_gender,
      room_amenities: selectedAmenities || [],
      room_photos: initialData?.room_photos || [],
      room_videos: initialData?.room_videos || [],
      tenant_questions: roomTenantQuestions || [],
    };
    console.log("roomDtailroomDetail", roomDetail)
    if (isModal) {
      onNext(roomDetail);
    } else {
      const updatedRoomDetails = [...room_details]
      updatedRoomDetails[roomIndex] = roomDetail;
      setRoomDetailsArray(updatedRoomDetails);
      onNext({ room_details: updatedRoomDetails });
    }
  };
  return (
    <div className="flex flex-col gap-8 items-center text-center min-h-[250px]">
      <div className="w-full flex flex-col items-center bg-white rounded-xl">
        <h2 className="text-2xl lg:text-4xl font-semibold">Room Details</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-6xl mx-auto mt-8">

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-left text-[#1C252E]">Room Number</label>
            <Input
              {...register('room_number')}
              placeholder="A234"
              className="h-12"
            />
            {errors.room_number && <span className="text-red-500 text-sm">{errors.room_number.message}</span>}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-left text-[#1C252E]">Room Size (sqft)</label>
            <Input
              {...register('room_size')}
              placeholder="120"
              type="number"
              className="h-12"
            />
            {errors.room_size && <span className="text-red-500 text-sm">{errors.room_size.message}</span>}
          </div>

          {/* Room Type */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-left text-[#1C252E]">Room Type</label>
            <Controller
              control={control}
              name="room_type"
              render={({ field }) => (
                <RadioGroup
                  value={field.value}
                  onValueChange={field.onChange}
                  className="flex gap-6"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Single Room" id="SingleRoom" />
                    <label htmlFor="SingleRoom">Single Room</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Shared Room" id="SharedRoom" />
                    <label htmlFor="SharedRoom">Shared Room</label>
                  </div>
                </RadioGroup>
              )}
            />
            {errors.room_type && <span className="text-red-500 text-sm">{errors.room_type.message}</span>}
          </div>

          {/* Bathroom */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-left text-[#1C252E]">Bathroom</label>
            <Controller
              control={control}
              name="bath_type"
              render={({ field }) => (
                <RadioGroup
                  value={field.value}
                  onValueChange={field.onChange}
                  className="flex gap-6"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Attached Bath" id="AttachedBath" />
                    <label htmlFor="AttachedBath">Attached Bath</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Shared Bath" id="SharedBath" />
                    <label htmlFor="SharedBath">Shared Bath</label>
                  </div>
                </RadioGroup>
              )}
            />
            {errors.bath_type && <span className="text-red-500 text-sm">{errors.bath_type.message}</span>}
          </div>

          {/* Total Beds - Only for Shared Room */}
          {(watchedRoomType === 'Shared Room') && (
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-left text-[#1C252E]">Total Beds</label>
              <Input
                {...register('total_beds')}
                placeholder="2"
                type="number"
                min="1"
                className="h-12"
              />
              {errors.total_beds && <span className="text-red-500 text-sm">{errors.total_beds.message}</span>}
            </div>
          )}

          {/* Available Beds - Only for Shared Room */}
          {(watchedRoomType === 'Shared Room') && (
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-left text-[#1C252E]">Available Beds</label>
              <Input
                {...register('available_beds')}
                placeholder="1"
                type="number"
                min="1"
                className="h-12"
              />
              {errors.available_beds && <span className="text-red-500 text-sm">{errors.available_beds.message}</span>}
            </div>
          )}

          {/* Sublease */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-left text-[#1C252E]">Sublease</label>
            <Controller
              control={control}
              name="sublease"
              render={({ field }) => (
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="sublease"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                  <Label htmlFor="sublease">Allow sublease</Label>
                </div>
              )}
            />
          </div>

          {/* Rent */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-left text-[#1C252E]">Rent Price ($)</label>
            <Input
              {...register('rent_price')}
              placeholder="850"
              type="number"
              className="h-12"
            />
            {errors.rent_price && <span className="text-red-500 text-sm">{errors.rent_price.message}</span>}
          </div>

          {/* Payment Frequency */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-left text-[#1C252E]">Payment Frequency</label>
            <Controller
              control={control}
              name="payment_frequency"
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger className="min-w-[250px] w-full min-h-12">
                    <SelectValue placeholder="Monthly" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Monthly">Monthly</SelectItem>
                    <SelectItem value="Quarterly">Quarterly</SelectItem>
                    <SelectItem value="Yearly">Yearly</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            {errors.payment_frequency && <span className="text-red-500 text-sm">{errors.payment_frequency.message}</span>}
          </div>

          {/* Available From Date */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-left text-[#1C252E]">Available from date</label>
            <Controller
              control={control}
              name="available_from_date"
              render={({ field }) => (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        'w-full justify-start text-left font-normal h-12',
                        !field.value && 'text-muted-foreground'
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              )}
            />
            {errors.available_from_date && <span className="text-red-500 text-sm">{errors.available_from_date.message}</span>}
          </div>

          {/* Lease Duration */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-left text-[#1C252E]">Lease duration</label>
            <Controller
              control={control}
              name="lease_duration"
              render={({ field }) => (
                <RadioGroup
                  value={field.value}
                  onValueChange={field.onChange}
                  className="flex gap-6"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="3 months" id="3months" />
                    <label htmlFor="3months">3 months</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="6 months" id="6months" />
                    <label htmlFor="6months">6 months</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="12 months" id="12months" />
                    <label htmlFor="12months">12 months</label>
                  </div>
                </RadioGroup>
              )}
            />
            {errors.lease_duration && <span className="text-red-500 text-sm">{errors.lease_duration.message}</span>}
          </div>

          {/* Preferred Tenant */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-left text-[#1C252E]">Preferred Tenant</label>
            <Controller
              control={control}
              name="preferred_tenant"
              render={({ field }) => (
                <RadioGroup
                  value={field.value}
                  onValueChange={field.onChange}
                  className="flex flex-col gap-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Working" id="WorkingTenant" />
                    <label htmlFor="WorkingTenant">Working</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Student" id="StudentTenant" />
                    <label htmlFor="StudentTenant">Student</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="No preference" id="NoPreferenceTenant" />
                    <label htmlFor="NoPreferenceTenant">No preference</label>
                  </div>
                </RadioGroup>
              )}
            />
            {errors.preferred_tenant && <span className="text-red-500 text-sm">{errors.preferred_tenant.message}</span>}
          </div>

          {/* Preferred Gender */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-left text-[#1C252E]">Preferred Gender</label>
            <Controller
              control={control}
              name="preferred_gender"
              render={({ field }) => (
                <RadioGroup
                  value={field.value}
                  onValueChange={field.onChange}
                  className="flex gap-6"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Male" id="MaleGender" />
                    <label htmlFor="MaleGender">Male</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Female" id="FemaleGender" />
                    <label htmlFor="FemaleGender">Female</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="No Preference" id="NoPreferenceGender" />
                    <label htmlFor="NoPreferenceGender">No Preference</label>
                  </div>
                </RadioGroup>
              )}
            />
            {errors.preferred_gender && <span className="text-red-500 text-sm">{errors.preferred_gender.message}</span>}
          </div>
        </div>

        {/* Tenant Questions */}
        <div className="space-y-2 max-w-6xl w-full mt-8">
          <Label className="text-[#1C252E] font-semibold">Select up to 5 tenant questions:</Label>
          {checkboxOptions.map((option, index) => (
            <div key={index} className="flex items-center space-x-2 ml-4">
              <Checkbox
                id={`tenant-${index}`}
                checked={roomTenantQuestions?.includes(option)}
                onCheckedChange={() => toggleTenantQuestion(option)}
                disabled={
                  !roomTenantQuestions?.includes(option) && (roomTenantQuestions?.length || 0) >= 5
                }
              />
              <Label htmlFor={`tenant-${index}`}>{option}</Label>
            </div>
          ))}
        </div>
      </div>

      {/* Buttons */}
      <div className="flex flex-row items-center justify-center gap-4 py-5">
        <Button type="button" onClick={onBack} variant="outline" className="px-8">
          Back
        </Button>
        <Button onClick={() => onSubmit(form.getValues())} className="px-8 bg-[#EE436B] hover:bg-[#cd5974]">
          Next
        </Button>
      </div>
    </div>
  );
}
