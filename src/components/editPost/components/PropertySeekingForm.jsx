import React from "react";
import { Input } from "@/components/ui/input";
import { Calendar, DollarSign } from "lucide-react";
import { cn } from "@/lib/utils";
import { StepSection } from "@/components/ui/stepper";
import LocationDropdownSearch from "./LocationDropdownSearch";
import {
  propertyTypeOptions,
  seekingTypeOptions,
  durationOptions,
  genderOptions,
  isSharedOptions,
  userTypeOptions,
  amenitiesOptions,
} from "@/utils/configs/propertySeekingConfigs";

const PropertySeekingForm = ({
  editFormData,
  handlePropertyTypeToggle,
  handleSeekingTypeToggle,
  handleInputChange,
  handleAmenityToggle,
  handleLocationSelect,
  handleRemoveLocation,
  handleClearAllLocations,
  isReadOnlyMode = false,
}) => {
  return (
    <div className="relative w-full space-y-4">
      {/* What are you looking for? */}
      <StepSection stepId="basic">
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-black mb-3 px-1">
            What are you looking for?
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
            {propertyTypeOptions.map((type) => (
              <button
                key={type.value}
                type="button"
                onClick={() => handlePropertyTypeToggle(type.value)}
                disabled={isReadOnlyMode}
                className={cn(
                  "flex flex-col items-center p-3 sm:p-2 border rounded-lg transition-all min-h-[80px] sm:min-h-[70px]",
                  editFormData.property_type.includes(type.value)
                    ? "border-[#FF6B85] bg-[#FFF5F7]"
                    : "border-gray-200 bg-white hover:border-gray-300",
                  isReadOnlyMode && "cursor-not-allowed opacity-60"
                )}
              >
                <div className="w-6 h-6 sm:w-5 sm:h-5 mb-2">
                  <img
                    src={`/svg/${type.icon}`}
                    alt={type.label}
                    className="w-full h-full object-contain transition-all"
                  />
                </div>
                <span
                  className={cn(
                    "text-xs sm:text-sm font-medium text-center leading-tight",
                    editFormData.property_type.includes(type.value)
                      ? "text-black"
                      : "text-black"
                  )}
                >
                  {type.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* What suits you? */}
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-black mb-3 px-1">
            What suits you?
          </h3>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            {seekingTypeOptions.map((type) => (
              <button
                key={type.value}
                type="button"
                onClick={() => handleSeekingTypeToggle(type.value)}
                disabled={isReadOnlyMode}
                className={cn(
                  "flex items-center gap-4 sm:gap-6 px-3 sm:px-2 py-3 border rounded-lg transition-all flex-1",
                  editFormData.seeking_type.includes(type.value)
                    ? "border-[#FF6B85] bg-[#FFF5F7]"
                    : "border-gray-200 bg-white hover:border-gray-300",
                  isReadOnlyMode && "cursor-not-allowed opacity-60"
                )}
              >
                <div className="w-5 h-5 flex-shrink-0">
                  <img
                    src={`/svg/${type.icon}`}
                    alt={type.label}
                    className="w-full h-full object-contain transition-all"
                  />
                </div>
                <span
                  className={cn(
                    "text-sm font-medium text-left flex-1",
                    editFormData.seeking_type.includes(type.value)
                      ? "text-black"
                      : "text-black"
                  )}
                >
                  {type.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </StepSection>

      <StepSection stepId="location">
        <h2 className="text-lg font-normal text-black mb-6">
          Additional Details
        </h2>

        {/* Preferred Location */}
        <div className="mb-8 sm:mb-6">
          <h4 className="text-sm text-black mb-3">Preferred Location</h4>

          {/* Location Dropdown Search */}
          <LocationDropdownSearch
            selectedLocations={editFormData.preferred_location.locations}
            onLocationSelect={handleLocationSelect}
            onRemoveLocation={handleRemoveLocation}
            onClearAllLocations={handleClearAllLocations}
            initialCity={editFormData.preferred_location.city}
            maxLocations={3}
            className=""
            disabled={isReadOnlyMode}
          />
        </div>

        {/* No. of people / bedrooms section */}
        <div className="mb-6 sm:mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            {/* Always show rooms field, disabled only for pure single_room selection */}
            <div>
              <h4 className="text-sm text-black mb-2">No. of rooms required</h4>
              <Input
                type="number"
                value={editFormData.number_of_rooms}
                onChange={(e) =>
                  handleInputChange("number_of_rooms", e.target.value)
                }
                onWheel={(e) => e.target.blur()} // Prevent scroll wheel changes
                onKeyDown={(e) => {
                  // Prevent minus key and certain special keys
                  if (
                    e.key === "-" ||
                    e.key === "e" ||
                    e.key === "E" ||
                    e.key === "+"
                  ) {
                    e.preventDefault();
                  }
                }}
                className={cn(
                  "w-full h-12 text-base border-gray-300",
                  editFormData.seeking_type.length === 1 &&
                    editFormData.seeking_type.includes("single_room") &&
                    "bg-gray-100 text-gray-500"
                )}
                placeholder={
                  editFormData.seeking_type.length === 1 &&
                  editFormData.seeking_type.includes("single_room")
                    ? "1"
                    : "No. of rooms required"
                }
                min="1"
                disabled={
                  isReadOnlyMode ||
                  (editFormData.seeking_type.length === 1 &&
                    editFormData.seeking_type.includes("single_room"))
                }
              />
            </div>

            <div>
              <h4 className="text-sm text-black mb-2">No. of people</h4>
              <Input
                type="number"
                value={editFormData.preferred_no_of_people}
                onChange={(e) =>
                  handleInputChange("preferred_no_of_people", e.target.value)
                }
                onWheel={(e) => e.target.blur()} // Prevent scroll wheel changes
                onKeyDown={(e) => {
                  // Prevent minus key and certain special keys
                  if (
                    e.key === "-" ||
                    e.key === "e" ||
                    e.key === "E" ||
                    e.key === "+"
                  ) {
                    e.preventDefault();
                  }
                }}
                className="w-full h-12 text-base border-gray-300"
                placeholder="No. of people moving-in"
                min="1"
                disabled={isReadOnlyMode}
              />
            </div>
          </div>
        </div>

        {/* Budget Range & Move-in Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-6">
          <div>
            <h4 className="text-sm text-black mb-2">Budget Range</h4>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <DollarSign className="h-5 w-5 text-gray-400" />
              </div>
              <Input
                type="number"
                value={editFormData.rent_budget}
                onChange={(e) =>
                  handleInputChange("rent_budget", e.target.value)
                }
                onWheel={(e) => e.target.blur()} // Prevent scroll wheel changes
                onKeyDown={(e) => {
                  // Prevent minus key and certain special keys
                  if (
                    e.key === "-" ||
                    e.key === "e" ||
                    e.key === "E" ||
                    e.key === "+"
                  ) {
                    e.preventDefault();
                  }
                }}
                placeholder="Enter budget amount"
                className="pl-10 h-12 text-base border-gray-300"
                min="0"
                disabled={isReadOnlyMode}
              />
            </div>
          </div>
          <div>
            <h4 className="text-sm text-black mb-2">Preferred move-in date</h4>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Calendar className="h-5 w-5 text-gray-400" />
              </div>
              <Input
                type="date"
                value={editFormData.preferred_move_in_date}
                onChange={(e) =>
                  handleInputChange("preferred_move_in_date", e.target.value)
                }
                min={new Date().toISOString().split("T")[0]}
                className="pl-10 h-12 text-base border-gray-300"
                disabled={isReadOnlyMode}
              />
            </div>
          </div>
        </div>
      </StepSection>

      <StepSection stepId="details">
        <div className="space-y-6 mb-8">
          {/* Row 1: Stay Duration & Shared Room */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Stay Duration Card */}
            <div>
              <h4 className="text-base font-semibold text-black mb-4">
                Stay Duration
              </h4>
              <div className="flex gap-2">
                {durationOptions.map((duration) => (
                  <button
                    key={duration.value}
                    type="button"
                    onClick={() =>
                      handleInputChange("stay_duration", duration.value)
                    }
                    disabled={isReadOnlyMode}
                    className={cn(
                      "flex-1 py-3 px-4 border rounded-lg text-sm font-medium transition-all",
                      editFormData.stay_duration === duration.value
                        ? "border-[#FF6B85] bg-[#FFF5F7] text-black"
                        : "border-gray-300 bg-white text-black hover:border-gray-400",
                      isReadOnlyMode && "cursor-not-allowed opacity-60"
                    )}
                  >
                    {duration.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Shared Room Card */}
            <div>
              <h4 className="text-base font-semibold text-black mb-4">
                Shared Room
              </h4>
              <div className="flex gap-2">
                {isSharedOptions.map((shared) => (
                  <button
                    key={shared.value}
                    type="button"
                    onClick={() => handleInputChange("is_shared", shared.value)}
                    disabled={isReadOnlyMode}
                    className={cn(
                      "flex-1 py-3 px-4 border rounded-lg text-sm font-medium transition-all",
                      editFormData.is_shared === shared.value
                        ? "border-[#FF6B85] bg-[#FFF5F7] text-black"
                        : "border-gray-300 bg-white text-black hover:border-gray-400",
                      isReadOnlyMode && "cursor-not-allowed opacity-60"
                    )}
                  >
                    {shared.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Row 2: User Type */}
          <div>
            <h4 className="text-base font-semibold text-black mb-4">
              User Type
            </h4>
            <div className="flex gap-2">
              {userTypeOptions.map((usertype) => (
                <button
                  key={usertype.value}
                  type="button"
                  onClick={() => handleInputChange("user_type", usertype.value)}
                  disabled={isReadOnlyMode}
                  className={cn(
                    "flex-1 py-3 px-4 border rounded-lg text-sm font-medium transition-all text-center",
                    editFormData.user_type === usertype.value
                      ? "border-[#FF6B85] bg-[#FFF5F7] text-black"
                      : "border-gray-300 bg-white text-black hover:border-gray-400",
                    isReadOnlyMode && "cursor-not-allowed opacity-60"
                  )}
                >
                  {usertype.label}
                </button>
              ))}
            </div>
          </div>

          {/* Row 3: Preferred Gender */}
          <div>
            {editFormData.is_shared === "yes" && (
              <>
                <h4 className="text-base font-semibold text-black mb-4">
                  Preferred Gender
                </h4>
                <div className="flex gap-2">
                  {genderOptions.map((gender) => (
                    <button
                      key={gender.value}
                      type="button"
                      onClick={() =>
                        handleInputChange("preferred_gender", gender.value)
                      }
                      disabled={isReadOnlyMode}
                      className={cn(
                        "flex-1 py-3 px-3 border rounded-lg text-sm font-medium transition-all text-center",
                        editFormData.preferred_gender === gender.value
                          ? "border-[#FF6B85] bg-[#FFF5F7] text-black"
                          : "border-gray-300 bg-white text-black hover:border-gray-400",
                        isReadOnlyMode && "cursor-not-allowed opacity-60"
                      )}
                    >
                      {gender.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Amenities */}
        <div className="mb-4">
          <h4 className="text-sm sm:text-base font-medium text-black mb-4">
            Amenities
          </h4>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2 sm:gap-1">
            {amenitiesOptions.map((amenity) => {
              const IconComponent = amenity.icon;
              return (
                <button
                  key={amenity.value}
                  type="button"
                  onClick={() => handleAmenityToggle(amenity.value)}
                  disabled={isReadOnlyMode}
                  className={cn(
                    "bg-white border rounded-md flex flex-col items-center justify-center transition-all",
                    editFormData.required_amenities.includes(amenity.value)
                      ? "bg-[#FFF5F7] border-[#FF6B85]"
                      : "border-gray-300 hover:border-gray-400",
                    isReadOnlyMode && "cursor-not-allowed opacity-60"
                  )}
                  style={{
                    height: "80px",
                    gap: "6px",
                    padding: "12px 8px",
                  }}
                >
                  <IconComponent
                    className={cn(
                      "w-5 h-5",
                      editFormData.required_amenities.includes(amenity.value)
                        ? "text-[#FF6B85]"
                        : "text-gray-500"
                    )}
                  />
                  <span
                    className={cn(
                      "text-xs text-center leading-tight",
                      editFormData.required_amenities.includes(amenity.value)
                        ? "text-[#FF6B85]"
                        : "text-gray-600"
                    )}
                    style={{
                      fontSize: "11px",
                      lineHeight: "14px",
                    }}
                  >
                    {amenity.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </StepSection>
    </div>
  );
};

export default PropertySeekingForm;