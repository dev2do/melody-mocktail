

"use client";
import React from "react";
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
import { FaChevronDown } from "react-icons/fa6";
import TimePicker from "./TimePicker.jsx"; // adjust path if needed
import { useFormStore } from "../../store/useFormStore"; // adjust path if needed

const companionOptions = [
  "Sharing luggage",
  "Elderly assistance",
  "General companionship",
  "Help with check-in/transit",
];

const genders = ["Male", "Female", "Other"];
const ageGroups = ["18-25", "26-35", "36-45", "46-60", "60+"];

function CustomDropdown({ label, options, value, onChange, placeholder }) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef();

  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <label className="block text-sm font-medium mb-2">{label}</label>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full text-left px-4 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#EE436B] transition ${
          value ? "text-gray-900" : "text-gray-400"
        }`}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {value || placeholder}
        <span className="float-right ml-2">
          <FaChevronDown />
        </span>
      </button>

      {open && (
        <ul
          className="absolute z-10 mt-1 max-h-48 w-full overflow-auto rounded-md border border-gray-300 bg-white shadow-lg"
          role="listbox"
          tabIndex={-1}
        >
          {options.map((option) => (
            <li
              key={option}
              role="option"
              aria-selected={value === option}
              onClick={() => {
                onChange(option);
                setOpen(false);
              }}
              className={`cursor-pointer px-4 py-2 hover:bg-[#EE436B] hover:text-white ${
                value === option
                  ? "bg-[#EE436B] text-white font-semibold"
                  : "text-gray-900"
              }`}
            >
              {option}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function FlowYes({ onBack, postId }) {
  const {
    formData,
    errors,
    setFormField,
    toggleLookingFor,
    handleSubmit,
  } = useFormStore();

  const inputClass =
    "w-full border border-gray-300 rounded-md px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#EE436B] text-sm transition";

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "age" && value !== "" && !/^[0-9\b]+$/.test(value)) return;
    setFormField(name, value);
  };

  return (
    <div className="w-full mx-auto bg-white rounded-md shadow-md h-full flex flex-col">
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <h2 className="text-2xl font-bold mb-6 text-center">
          Travel Companion Request
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* ...existing code... */}
          {/* Passenger Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium mb-2">
              Traveler Name
            </label>
            <input
              id="name"
              name="name"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleChange}
              className={inputClass}
            />
            {errors.name && (
              <p className="text-xs text-red-500 mt-1">{errors.name}</p>
            )}
          </div>

          {/* Age */}
          <div>
            <label htmlFor="age" className="block text-sm font-medium mb-2">
              Age
            </label>
            <input
              id="age"
              name="age"
              type="number"
              placeholder="Your Age"
              value={formData.age}
              onChange={handleChange}
              className={inputClass}
              min="1"
              onWheel={(e) => e.target.blur()}
            />
            {errors.age && (
              <p className="text-xs text-red-500 mt-1">{errors.age}</p>
            )}
          </div>

          {/* Gender */}
          <fieldset className="md:col-span-2">
            <legend className="block text-sm font-medium mb-2">Gender</legend>
            <div className="flex gap-4">
              {genders.map((g) => (
                <label key={g} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="gender"
                    value={g}
                    checked={formData.gender === g}
                    onChange={handleChange}
                    className="accent-[#000]"
                  />
                  {g}
                </label>
              ))}
            </div>
            {errors.gender && (
              <p className="text-xs text-red-500 mt-1">{errors.gender}</p>
            )}
          </fieldset>

          {/* From Airport */}
          <div>
            <label className="block text-sm font-medium mb-2">
              From (Departure City / Airport)
            </label>
            <div className="border rounded-md p-2">
              <AirportSelect
                placeholder="Select Departure Airport"
                selected={formData.fromAirport}
                onSelect={(airport) => setFormField("fromAirport", airport)}
              />
            </div>
            {errors.fromAirport && (
              <p className="text-xs text-red-500 mt-1">{errors.fromAirport}</p>
            )}
          </div>

          {/* To Airport */}
          <div>
            <label className="block text-sm font-medium mb-2">
              To (Arrival City / Airport)
            </label>
            <div className="border rounded-md p-2">
              <AirportSelect
                placeholder="Select Arrival Airport"
                selected={formData.toAirport}
                onSelect={(airport) => setFormField("toAirport", airport)}
              />
            </div>
            {errors.toAirport && (
              <p className="text-xs text-red-500 mt-1">{errors.toAirport}</p>
            )}
          </div>

          {/* Airline Name */}
          <div>
            <label
              htmlFor="airlineName"
              className="block text-sm font-medium mb-2"
            >
              Airline Name
            </label>
            <input
              id="airlineName"
              name="airlineName"
              placeholder="Airline Name"
              value={formData.airlineName}
              onChange={handleChange}
              className={inputClass}
            />
            {errors.airlineName && (
              <p className="text-xs text-red-500 mt-1">{errors.airlineName}</p>
            )}
          </div>

            {/* Travel Date Flexible */}
          <CustomDropdown
            label="Is your airlineName flexible?"
            options={["Yes", "No"]}
            value={formData.airlineFlexible}
            onChange={(val) => setFormField("airlineFlexible", val)}
            placeholder="Select option"
          />

        
          {/* Travel Date */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Date of Travel
            </label>
            <Popover>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className={cn(
                    "w-full pl-3 pr-10 py-3 text-left border rounded-md focus:outline-none focus:ring-2 focus:ring-[#EE436B]",
                    !formData.travelDate ? "text-gray-400" : "text-gray-900"
                  )}
                >
                  {formData.travelDate
                    ? format(formData.travelDate, "PPP")
                    : "Select date"}
                  <CalendarIcon className="absolute right-3 top-3 h-5 w-5 text-gray-400" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={formData.travelDate}
                  onSelect={(date) => setFormField("travelDate", date)}
                  disabled={(date) => date < new Date()}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            {errors.travelDate && (
              <p className="text-xs text-red-500 mt-1">{errors.travelDate}</p>
            )}
          </div>

         

            {/* Travel Date Flexible */}
          <CustomDropdown
            label="Is your travel date flexible?"
            options={["Yes", "No"]}
            value={formData.travelDateFlexible}
            onChange={(val) => setFormField("travelDateFlexible", val)}
            placeholder="Select option"
          />

          {/* Looking for */}
          <fieldset className="md:col-span-2">
    <legend className="block text-sm font-medium mb-2">
      What are you looking for in a companion?
    </legend>
    <div className="flex flex-col gap-2">
      {companionOptions.map((option) => (
        <label key={option} className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={formData.lookingFor.includes(option)}
            onChange={() => toggleLookingFor(option)}
            className="accent-[#EE436B]"
          />
          {option}
        </label>
      ))}
    </div>
  </fieldset>

    {/* Departure Time */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Time of Departure
            </label>
            <TimePicker
              value={formData.departureTime}
              onChange={(time) => setFormField("departureTime", time)}
            />
            {errors.departureTime && (
              <p className="text-xs text-red-500 mt-1">{errors.departureTime}</p>
            )}
          </div>

          {/* Preferred Age Group */}
          <CustomDropdown
            label="Preferred Age Group of Companion"
            options={ageGroups}
            value={formData.preferredAgeGroup}
            onChange={(val) => setFormField("preferredAgeGroup", val)}
            placeholder="Select preferred age group"
          />

          {/* Preferred Gender */}
          <CustomDropdown
            label="Preferred Gender of Companion"
            options={genders}
            value={formData.preferredGender}
            onChange={(val) => setFormField("preferredGender", val)}
            placeholder="Select preferred gender"
          />

          {/* Other Notes */}
          <div className="md:col-span-2">
            <label
              htmlFor="otherNotes"
              className="block text-sm font-medium mb-2"
            >
              Other Notes
            </label>
            <textarea
              id="otherNotes"
              name="otherNotes"
              rows={4}
              placeholder="Additional details"
              value={formData.otherNotes}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#EE436B]"
            />
          </div>
        </div>
      </div>

      {/* Sticky Footer with Buttons */}
      <div className="flex-shrink-0 p-4 sm:p-6 pt-4 border-t bg-white">
        <div className="flex justify-between">
          <button
            onClick={onBack}
            type="button"
            className="rounded-md border border-gray-300 px-4 py-2 font-semibold text-gray-700 hover:bg-gray-100"
          >
            Back
          </button>

          <button
            onClick={() => handleSubmit(postId)}
            type="button"
            className="rounded-md bg-[#EE436B] px-6 py-2 text-white font-semibold hover:bg-[#D9365F]"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}

