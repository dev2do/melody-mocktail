'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Home, Gavel, Luggage, ChevronLeft, CalendarIcon } from "lucide-react";
import Link from "next/link";
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useRentalStore } from "@/store/useRentalStore";
import { z } from "zod";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

const propertyType = [
  { name: "Housing", icon: "Housing.svg" },
  { name: "Legal", icon: "Legal.svg" },
  { name: "Travel Companion", icon: "TravelCompanion.svg" },
  { name: "Events", icon: "Events.svg" },
];

const propertyDetailsSchema = z.object({
  available_from_date: z.date({
    required_error: "Available from date is required",
  }),
  property_size: z.number({
    required_error: "Property size is required",
    invalid_type_error: "Property size must be a number",
  }),
  rent_price: z
    .number({ invalid_type_error: "Rent price must be a number", required_error: "Rent price is required" })
    .min(1, "Must be greater than 0"),
  payment_frequency: z.enum(["Monthly", "Weekly"]),
  sublease: z.boolean({
    required_error: "Please select if sublease is allowed",
  }),
  lease_duration: z.string({
    required_error: "Please select if lease Duration",
  })
});




export default function PropertyDetails1({ value }) {

  const [date, setDate] = useState()
  const {
    postType,
    setPostType,

    propertypostType,
    propertyAssociateType,
    propertyType,
    propertyrentalType,
    propertyDetails,
    propertyAddress,
    setPropertyPostType,
    setPropertyAssociateType,
    setPropertyType,
    setPropertyRentalType,
    setPropertyDetails,
    setPropertyAddress,
  } = useRentalStore()
  const form = useForm({
    resolver: zodResolver(propertyDetailsSchema),
    defaultValues: {
      ...propertyDetails,
    },
  });
  // Helper to update propertyDetails in zustand
  const handleFieldChange = (field, value) => {
    setPropertyDetails({
      ...propertyDetails,
      [field]: value,
    });
  };

  return (
    <div className="p-6 flex flex-col gap-8 items-center text-center min-h-[250px] ">
      <div className="w-[95%] lg:w-[90%] flex flex-col items-center mt-6 lg:mt-6 bg-white  rounded-xl">
        <h2 className="text-2xl lg:text-4xl font-semibold ">Property Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl mx-auto mt-8">
          {/* Available From Date */}
          <div className="flex flex-col gap-2">
            <Controller
              control={form.control}
              name="available_from_date"
              render={({ field }) => (
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-left text-[#1C252E]">Available from date</label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal h-12",
                          !field.value && "text-muted-foreground",
                          form.formState.errors.available_from_date && "border-red-500"
                        )}
                        onClick={field.onBlur}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={(date) => {
                          field.onChange(date);
                          handleFieldChange("available_from_date", date);
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  {form.formState.errors.available_from_date && (
                    <span className="text-sm text-red-500">
                      {form.formState.errors.available_from_date.message}
                    </span>
                  )}
                </div>
              )}
            />

          </div>

          {/* Size Input */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium  text-left text-[#1C252E]">Size</label>
            <div className="flex">

              <Input
                {...form.register("property_size", {
                  valueAsNumber: true, onChange: (e) => {
                    const value = e.target.value === '' ? undefined : Number(e.target.value);
                    form.setValue("property_size", value);
                    handleFieldChange("property_size", value);
                  }
                })}
                placeholder="Enter size"
                className=" h-12"
              />

            </div>
            {form.formState.errors.property_size && (
              <span className="text-sm text-red-500">{form.formState.errors.property_size.message}</span>
            )}
          </div>

          {/* Rent Input */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium  text-left text-[#1C252E]">Rent</label>
            {/* <Input placeholder="$"  className="h-12"/> */}
            <Input
              {...form.register("rent_price", {
                valueAsNumber: true, onChange: (e) => {
                  const value = e.target.value === '' ? undefined : Number(e.target.value);
                  form.setValue("rent_price", value);
                  handleFieldChange("rent_price", value);
                }
              })}
              placeholder="$"
              className=" h-12"
            />
            {form.formState.errors.rent_price && (
              <span className="text-sm text-red-500">{form.formState.errors.rent_price.message}</span>
            )}
          </div>

          {/* Payment Frequency */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-left text-[#1C252E]">Payment Frequency</label>
            <Controller
              control={form.control}
              name="payment_frequency"
              render={({ field }) => (
                <Select onValueChange={(val) => {
                  field.onChange(val);
                  handleFieldChange("payment_frequency", val);
                }} value={field.value}>
                  <SelectTrigger className={`min-w-[250px] w-full min-h-12 ${form.formState.errors.payment_frequency ? "border-red-500" : ""
                    }`}>
                    <SelectValue placeholder="Monthly" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Monthly">Monthly</SelectItem>
                    {/* <SelectItem value="quarterly">Quarterly</SelectItem> */}
                    <SelectItem value="Weekly">Weekly</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            {form.formState.errors.payment_frequency && (
              <span className="text-sm text-red-500">
                {form.formState.errors.payment_frequency.message}
              </span>
            )}
          </div>


          {
            propertyrentalType == "shared_room"
            &&
            <>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium  text-left text-[#1C252E]">Total beds</label>
                {/* <Input placeholder="$"  className="h-12"/> */}
                <Input
                  {...form.register("total_beds", {
                    valueAsNumber: true, onChange: (e) => {
                      const value = e.target.value === '' ? undefined : Number(e.target.value);
                      form.setValue("total_beds", value);
                      handleFieldChange("total_beds", value);
                    }
                  })}
                  placeholder="-"
                  className=" h-12"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium  text-left text-[#1C252E]">No. of beds available</label>
                <Input
                  {...form.register("beds_available", {
                    valueAsNumber: true, onChange: (e) => {
                      const value = e.target.value === '' ? undefined : Number(e.target.value);
                      form.setValue("beds_available", value);
                      handleFieldChange("beds_available", value);
                    }
                  })}
                  placeholder="$"
                  className="h-12"
                />
              </div>

            </>
          }


          <div className="flex flex-col">
            {/* Bath */}
            {
              ["single_room", "shared_room"].includes(propertyrentalType)
              &&
              <div className="flex flex-col gap-2 pb-3">
                <label className="text-sm font-medium text-muted-foreground text-left">Bath</label>
                <RadioGroup
                  value={propertyDetails.bath || ''}
                  onValueChange={(val) => handleFieldChange("bath", val)}
                  className="flex gap-6">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Attached" id="3m" />
                    <label htmlFor="3m">Attached</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Shared" id="6m" />
                    <label htmlFor="6m">Shared</label>
                  </div>

                </RadioGroup>
              </div>

            }
            {/* Sublease */}
            <div className="flex flex-col gap-2">
              <Controller
                control={form.control}
                name="sublease"
                render={({ field }) => (
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-left text-[#1C252E]">Sublease</label>
                    <RadioGroup
                      value={field.value ? "yes" : "no"}
                      onValueChange={(val) => {
                        field.onChange(val === "yes");
                        handleFieldChange("sublease", val === "yes");
                      }}
                      className="flex gap-6"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value={"yes"} id="yes" />
                        <label htmlFor="yes">Yes</label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value={"no"} id="no" />
                        <label htmlFor="no">No</label>
                      </div>
                    </RadioGroup>
                    {form.formState.errors.sublease && (
                      <span className="text-sm text-red-500">{form.formState.errors.sublease.message}</span>
                    )}
                  </div>
                )}
              />

            </div>

            {/* Lease Duration */}
            <div className="flex flex-col gap-2 mt-4">
              <Controller
                control={form.control}
                name="lease_duration"
                render={({ field }) => (
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-left text-[#1C252E]">Lease Duration</label>
                    <RadioGroup
                      value={field.value}
                      onValueChange={(val) => {
                        field.onChange(val);
                        handleFieldChange("lease_duration", val);
                      }}
                      className="flex gap-6"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="3 months" id="3m" />
                        <label htmlFor="3m">3 months</label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="6 months" id="6m" />
                        <label htmlFor="6m">6 months</label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="12 months" id="1y" />
                        <label htmlFor="1y">12 months</label>
                      </div>
                    </RadioGroup>
                    {form.formState.errors.lease_duration && (
                      <span className="text-sm text-red-500">
                        {form.formState.errors.lease_duration.message}
                      </span>
                    )}
                  </div>
                )}
              />
            </div>
          </div>

        </div>
        {/* Removed Save button and onSubmit logic */}
      </div>
    </div>
  );
}
