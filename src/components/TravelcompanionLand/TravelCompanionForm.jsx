"use client";

import React, { useState } from "react";
import AirportSelect from "./AirportSelect";
import { Calendar } from "@/components/ui/calendar";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export default function TravelCompanionForm() {
  const [form, setForm] = useState({
    name: "",
    age: "",
    gender: "",
    fromAirport: null,
    toAirport: null,
    travelDate: null,
    departureTime: "",
    airlineName: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.age.trim()) {
      newErrors.age = "Age is required";
    } else if (isNaN(form.age) || +form.age <= 0) {
      newErrors.age = "Age must be greater than 0";
    }
    if (!form.gender) newErrors.gender = "Select a gender";
    if (!form.fromAirport)
      newErrors.fromAirport = "Departure airport is required";
    if (!form.toAirport) newErrors.toAirport = "Arrival airport is required";
    if (!form.travelDate) newErrors.travelDate = "Date of travel is required";
    if (!form.departureTime)
      newErrors.departureTime = "Time of departure is required";
    if (!form.airlineName.trim())
      newErrors.airlineName = "Airline name is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleProceed = () => {
    if (validate()) {
      console.log("Travel Companion Data:", form);
      alert("Form is valid! Proceeding...");
    }
  };

  const inputClass =
    "w-full border border-gray-300 rounded-md px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#EE436B] text-sm transition";

  return (
    <div className="w-full h-full p-6 bg-white rounded-md shadow-md">
      <h2 className="text-2xl font-bold text-[#000] mb-6 text-center">
        Travel Companion Info
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium mb-2">Name:</label>
          <input
            name="name"
            placeholder="Full Name"
            value={form.name}
            onChange={handleChange}
            className={inputClass}
          />
          {errors.name && (
            <p className="text-xs text-red-500 mt-1">{errors.name}</p>
          )}
        </div>

        {/* Age */}
        <div>
          <label className="block text-sm font-medium mb-2">Age:</label>
          <input
            name="age"
            type="number"
            placeholder="Age"
            value={form.age}
            onChange={(e) => {
              const value = e.target.value;
              if (value === "" || /^[0-9\b]+$/.test(value)) {
                setForm((prev) => ({ ...prev, age: value }));
              }
            }}
            className={`${inputClass} appearance-none`}
            min="1"
            onWheel={(e) => e.target.blur()}
          />
          {errors.age && (
            <p className="text-xs text-red-500 mt-1">{errors.age}</p>
          )}
        </div>

        {/* Gender */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-2">Gender</label>
          <div className="flex gap-4">
            {["Male", "Female", "Other"].map((g) => (
              <label key={g} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="gender"
                  value={g}
                  checked={form.gender === g}
                  onChange={handleChange}
                  className="accent-[#000000]"
                />
                {g}
              </label>
            ))}
          </div>
          {errors.gender && (
            <p className="text-xs text-red-500 mt-1">{errors.gender}</p>
          )}
        </div>

        {/* From Airport */}
        <div>
          <label className="block text-sm font-medium mb-2">From Airport</label>
          <div className="xl:border py-2 rounded-[10px]">
            <AirportSelect
              placeholder="Select From Airport"
              selected={form.fromAirport}
              onSelect={(airport) =>
                setForm((prev) => ({ ...prev, fromAirport: airport }))
              }
            />
          </div>
          {errors.fromAirport && (
            <p className="text-xs text-red-500 mt-1">{errors.fromAirport}</p>
          )}
        </div>

        {/* To Airport */}
        <div>
          <label className="block text-sm font-medium mb-2">To Airport</label>
          <div className="xl:border py-2 rounded-[10px]">
            <AirportSelect
              placeholder="Select To Airport"
              selected={form.toAirport}
              onSelect={(airport) =>
                setForm((prev) => ({ ...prev, toAirport: airport }))
              }
            />
          </div>
          {errors.toAirport && (
            <p className="text-xs text-red-500 mt-1">{errors.toAirport}</p>
          )}
        </div>

        {/* Airline Name */}
        <div>
          <label className="block text-sm font-medium mb-2">Airline Name</label>
          <input
            name="airlineName"
            placeholder="Airline (e.g. IndiGo, Emirates)"
            value={form.airlineName}
            onChange={handleChange}
            className={inputClass}
          />
          {errors.airlineName && (
            <p className="text-xs text-red-500 mt-1">{errors.airlineName}</p>
          )}
        </div>

        {/* Travel Date (Calendar) */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Date of Travel
          </label>
          <Popover>
            <PopoverTrigger asChild>
              <button
                className={cn(
                  inputClass,
                  "text-left font-normal flex items-center justify-between"
                )}
              >
                {form.travelDate ? (
                  format(form.travelDate, "PPP")
                ) : (
                  <span className="text-muted-foreground">Select a date</span>
                )}
                <CalendarIcon className="ml-2 h-4 w-4 text-gray-400" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={form.travelDate}
                onSelect={(date) =>
                  setForm((prev) => ({ ...prev, travelDate: date }))
                }
                initialFocus
              />
            </PopoverContent>
          </Popover>
          {errors.travelDate && (
            <p className="text-sm text-red-500 mt-1">{errors.travelDate}</p>
          )}
        </div>

        {/* Departure Time */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Time of Departure
          </label>
          <input
            name="departureTime"
            // type="time"
            // value={form.departureTime}
            // onChange={handleChange}
            className={`${inputClass} focus:ring-[#EE436B] focus:border-[#EE436B] accent-[#EE436B]`}
            // style={{
            //   colorScheme: "light", // Prevents dark mode blue highlights
            // }}
          />

          {errors.departureTime && (
            <p className="text-sm text-red-500 mt-1">{errors.departureTime}</p>
          )}
        </div>
      </div>

      {/* Buttons */}
      <div className="flex justify-end gap-5 mt-8">
        <button
          onClick={() => alert("Back clicked")}
          className="border border-gray-300 px-6 py-2 text-sm rounded-md hover:bg-gray-100 transition font-medium"
        >
          Back
        </button>
        <button
          onClick={handleProceed}
          className="bg-[#EE436B] text-white px-8 py-2 rounded-md text-sm font-bold hover:bg-[#e73359] transition"
        >
          Proceed
        </button>
      </div>
    </div>
  );
}
