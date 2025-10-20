'use client';

import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useRentalStore } from '@/store/useRentalStore';

// ⛳ Define checkbox options
const checkboxOptions = [
  "Do you have a stable monthly income?",
  "When do you plan to move in?",
  "How long do you intend to stay?",
  "How many people will be living in the property?",
  "Are you a student or working professional?"
];

// ✅ Zod validation schema
const FormSchema = z.object({
  preferred_tenant: z.enum(["Working", "Student", "No preference"], {
    required_error: "Please select a preferred tenant",
  }),
  furnished: z.enum(["Fully Furnished", "Partly Furnished", "Not Furnished"], {
    required_error: "Please select a furnishing option",
  }),
  smoking: z.enum(["Allowed", "Not Allowed"], {
    required_error: "Please select smoking policy",
  }),
  drinking: z.enum(["Allowed", "Not Allowed"], {
    required_error: "Please select drinking policy",
  }),
  pet_policy: z.enum(["Allowed", "Not Allowed"], {
    required_error: "Please select pet policy",
  }),

});

export default function PropertyAdditionalDetails({ onNext, onBack }) {

  const preferences = useRentalStore((state) => state.preferences);
  const tenant_questions = useRentalStore((state) => state.tenant_questions);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      preferred_tenant: preferences.preferred_tenant,
      furnished: preferences.furnished,
      smoking: preferences.smoking,
      drinking: preferences.drinking,
      pet_policy: preferences.pet_policy,
      preferences: tenant_questions,
    },
  });

  const setPreferences = useRentalStore((state) => state.setPreferences);
  const setRoomDetails = useRentalStore((state) => state.setRoomDetails);
  const setTenantQuestions = useRentalStore((state) => state.setTenantQuestions);

  const toggleCheckbox = (option) => {
    const current = tenant_questions || [];
    let updated;
    if (current.includes(option)) {
      updated = current.filter((item) => item !== option);
    } else if (current.length < 5) {
      updated = [...current, option];
    } else {
      updated = current;
    }
    setTenantQuestions(updated);
  };

  const onSubmit = (data) => {
    const transformed = {
      preferences: {
        smoking: data.smoking,
        drinking: data.drinking,
        furnished: data.furnished,
        pet_policy: data.pet_policy,
      },
      preferred_tenant: data.preferred_tenant,
      tenant_questions: tenant_questions || [],
    };

    console.log("✅ Final Output:", transformed);
    onNext(transformed); // Pass transformed object to parent
  };

  const handleRadioChange = (field) => (value) => {
    field.onChange(value);
    setPreferences({
      ...preferences,
      [field.name]: value,
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 p-6 flex flex-col items-center min-h-[250px]">
      {/* <Link href="/user/listings" className="top-8 w-[96%] flex flex-row items-center text-[#000] cursor-pointer">
        <ChevronLeft />
        <span className="ml-1">Back</span>
      </Link> */}

      <h2 className="text-2xl font-semibold">Additional Details</h2>

      {/* Tenant */}
      <div className="space-y-3 w-full max-w-[700px]">
        <Label className="text-[#1C252E] font-semibold">Preferred Tenant</Label>
        <Controller
          control={control}
          name="preferred_tenant"
          render={({ field }) => (
            <>
              <RadioGroup onValueChange={handleRadioChange(field)} value={field.value} className="flex gap-4">
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="Working" id="working" />
                  <Label htmlFor="working">Working</Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="Student" id="student" />
                  <Label htmlFor="student">Student</Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="No preference" id="none" />
                  <Label htmlFor="none">No preference</Label>
                </div>
              </RadioGroup>
              {errors.preferred_tenant && <p className="text-red-500 text-sm">{errors.preferred_tenant.message}</p>}
            </>
          )}
        />
      </div>

      {/* Furnished */}
      <div className="space-y-2 max-w-[700px] w-full">
        <Label className="text-[#1C252E] font-semibold">Furnished</Label>
        <Controller
          control={control}
          name="furnished"
          render={({ field }) => (
            <>
              <RadioGroup onValueChange={handleRadioChange(field)} value={field.value} className="flex gap-4">
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="Fully Furnished" id="fully" />
                  <Label htmlFor="fully">Fully Furnished</Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="Partly Furnished" id="partly" />
                  <Label htmlFor="partly">Partly Furnished</Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="Not Furnished" id="not" />
                  <Label htmlFor="not">Not Furnished</Label>
                </div>
              </RadioGroup>
              {errors.furnished && <p className="text-red-500 text-sm">{errors.furnished.message}</p>}
            </>
          )}
        />
      </div>

      {/* Smoking */}
      <div className="space-y-2 max-w-[700px] w-full">
        <Label className="text-[#1C252E] font-semibold">Smoking</Label>
        <Controller
          control={control}
          name="smoking"
          render={({ field }) => (
            <>
              <RadioGroup onValueChange={handleRadioChange(field)} value={field.value} className="flex gap-4">
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="Allowed" id="smoke-yes" />
                  <Label htmlFor="smoke-yes">Allowed</Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="Not Allowed" id="smoke-no" />
                  <Label htmlFor="smoke-no">Not Allowed</Label>
                </div>
              </RadioGroup>
              {errors.smoking && <p className="text-red-500 text-sm">{errors.smoking.message}</p>}
            </>
          )}
        />
      </div>

      {/* Drinking */}
      <div className="space-y-2 max-w-[700px] w-full">
        <Label className="text-[#1C252E] font-semibold">Drinking</Label>
        <Controller
          control={control}
          name="drinking"
          render={({ field }) => (
            <>
              <RadioGroup onValueChange={handleRadioChange(field)} value={field.value} className="flex gap-4">
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="Allowed" id="drink-yes" />
                  <Label htmlFor="drink-yes">Allowed</Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="Not Allowed" id="drink-no" />
                  <Label htmlFor="drink-no">Not Allowed</Label>
                </div>
              </RadioGroup>
              {errors.drinking && <p className="text-red-500 text-sm">{errors.drinking.message}</p>}
            </>
          )}
        />
      </div>

      {/* Pet Policy */}
      <div className="space-y-2 max-w-[700px] w-full">
        <Label className="text-[#1C252E] font-semibold">Pet Policy</Label>
        <Controller
          control={control}
          name="pet_policy"
          render={({ field }) => (
            <>
              <RadioGroup onValueChange={handleRadioChange(field)} value={field.value} className="flex gap-4">
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="Allowed" id="pet-yes" />
                  <Label htmlFor="pet-yes">Allowed</Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="Not Allowed" id="pet-no" />
                  <Label htmlFor="pet-no">Not Allowed</Label>
                </div>
              </RadioGroup>
              {errors.pet_policy && <p className="text-red-500 text-sm">{errors.pet_policy.message}</p>}
            </>
          )}
        />
      </div>

      {/* Checkbox Section */}
      <div className="space-y-2 max-w-[700px] w-full">
        <Label className="text-[#1C252E] font-semibold">Select any 5 from following:</Label>
        {checkboxOptions.map((option, index) => (
          <div key={index} className="flex items-center space-x-2 ml-4">
            <Checkbox
              id={`check-${index}`}
              checked={tenant_questions?.includes(option)}
              onCheckedChange={() => toggleCheckbox(option)}
              disabled={
                !tenant_questions?.includes(option) && (tenant_questions?.length || 0) >= 5
              }
            />
            <Label htmlFor={`check-${index}`}>{option}</Label>
          </div>
        ))}
        {errors.preferences && (
          <p className="text-red-500 text-sm ml-4">
            {errors.preferences.message}
          </p>
        )}
      </div>

      {/* Buttons */}
      <div className="flex flex-row items-center justify-center">
        {/* Removed Next button */}
      </div>
    </form>
  );
}
