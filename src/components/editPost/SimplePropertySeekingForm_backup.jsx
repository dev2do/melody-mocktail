"use client";

import { useParams, useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Calendar, DollarSign } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import PostBuyMultiStep from "@/components/boostingUi/PostBuyMultiStep";
import {
  propertyTypeOptions,
  seekingTypeOptions,
  durationOptions,
  genderOptions,
  isSharedOptions,
  userTypeOptions,
  amenitiesOptions,
} from "@/utils/configs/propertySeekingConfigs";
import PageEditHeader from "../common/PageEditHeader";
import { Stepper } from "@/components/ui/stepper";
import InterestedUsersCard from "../common/InterestedUserCard";
import PostStatusExtension from "../common/PostStatusExtension";
import { StepSection } from "@/components/ui/stepper";
import { steps } from "@/utils/configs/propertySeekingConfigs";
import LocationDropdownSearch from "./components/LocationDropdownSearch";

// Import custom hooks
import { usePropertySeekingData } from "./hooks/usePropertySeekingData";
import { usePropertySeekingForm } from "./hooks/usePropertySeekingForm";
import { usePropertySeekingStatus } from "./hooks/usePropertySeekingStatus";

export default function SimplePropertySeekingForm({}) {
  const { id } = useParams();
  const router = useRouter();

  // Data management
  const {
    originalData,
    interestedUsers,
    isLoading,
    isLoadingUsers,
    handleUserAction,
    updatePropertySeeking,
    republishPost,
  } = usePropertySeekingData(id);

  // Form management
  const {
    editFormData,
    setEditFormData,
    isEditMode,
    setIsEditMode,
    activeStep,
    isPublishing,
    isUpdating,
    isSaving,
    showPostBuy,
    startFromBoost,
    initialType,
    handleStepChange,
    handleEditModeToggle,
    handleBoostClick,
    handleExtendPost,
    handlePostBuyProceed,
    handlePostBuyClose,
    handlePostBuyBack,
    handleSubmit,
    handleRePostRejectedPost,
    handlePostClick,
    handleUpdatePost,
    handleInputChange,
    handleAmenityToggle,
    handlePropertyTypeToggle,
    handleSeekingTypeToggle,
    handleLocationSelect,
    handleRemoveLocation,
    handleClearAllLocations,
  } = usePropertySeekingForm(
    originalData,
    updatePropertySeeking,
    republishPost
  );

  // Status management
  const {
    status,
    isActiveStatus,
    isRejectedStatus,
    isUnderReviewStatus,
    isReadOnlyMode,
    showPublishButton,
    showSaveButton,
    showEditButton,
    showUpdateButton,
    showCancelButton,
    saveButtonText,
    publishButtonText,
    editButtonText,
    updateButtonText,
    overlayMessage,
    overlaySubMessage,
    propertyData,
  } = usePropertySeekingStatus(originalData, editFormData, isEditMode);

  // Use the hook's handleExtendPost instead of handleExtendClick
  const handleExtendClick = handleExtendPost;

  const breadcrumbs = [
    { label: "Seeking", href: "/user/listings/seeking" },
    {
      label: `${editFormData.propertyseeking_name || "Property Seeking"}`,
    },
  ];

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#ff4f6e]"></div>
          <p className="mt-4 text-gray-600">Loading property details...</p>
        </div>
      </div>
    );
  }

  // Not found state
  if (!propertyData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Property Seeking Not Found
          </h2>
          <p className="text-gray-600 mb-4">
            The property seeking you're looking for doesn't exist.
          </p>
          <Button onClick={() => router.push("/user/listings/seeking")}>
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen">
        <PageEditHeader
          breadcrumbs={breadcrumbs}
          status={status}
          onSaveAsDraft={handleSubmit}
          onPublish={handlePostClick}
          onEdit={
            isActiveStatus || status === "expired"
              ? handleEditModeToggle
              : undefined
          }
          onUpdatePost={handleUpdatePost}
          onCancel={() => setIsEditMode(false)}
          saveButtonText={saveButtonText}
          publishButtonText={publishButtonText}
          editButtonText={editButtonText}
          updateButtonText={updateButtonText}
          isEditMode={isEditMode}
          isSaving={isSaving}
          isPublishing={isPublishing}
          isUpdating={isUpdating}
          showSaveButton={showSaveButton}
          showPublishButton={showPublishButton}
          backHref="/user/listings/seeking"
        />
        <div className="sticky top-25 md:top-15 z-40 bg-white py-2 md:py-3 px-2 md:px-6">
          <div className="w-full max-w-md md:max-w-7xl mx-auto">
            <Stepper
              steps={steps}
              activeStep={activeStep}
              onStepChange={handleStepChange}
              themeColor="#ff4f6e"
              formValues={editFormData}
              showConnector={true}
            />
          </div>
        </div>

        {/* Mobile Layout: Stack vertically */}
        <div className="block lg:hidden w-full max-w-md mx-auto px-3 py-4 space-y-6">
          {/* Conditional order based on post status */}
          {status === "active" ? (
            <>
              {/* Show InterestedUsers first when active */}
              <div className="w-full">
                <PostStatusExtension
                  status={status}
                  onExtend={handleExtendClick}
                />
                <InterestedUsersCard
                  title="Interested Users"
                  interestedUsers={interestedUsers}
                  onUserAction={handleUserAction}
                  type="seeking"
                  showActions={true}
                />
              </div>
              {/* Then show form */}
              <div className="w-full space-y-4">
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
                          className={cn(
                            "flex flex-col items-center p-3 sm:p-2 border rounded-lg transition-all min-h-[80px] sm:min-h-[70px]",
                            editFormData.property_type.includes(type.value)
                              ? "border-[#FF6B85] bg-[#FFF5F7]"
                              : "border-gray-200 bg-white hover:border-gray-300"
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
                          className={cn(
                            "flex items-center gap-4 sm:gap-6 px-3 sm:px-2 py-3 border rounded-lg transition-all flex-1",
                            editFormData.seeking_type.includes(type.value)
                              ? "border-[#FF6B85] bg-[#FFF5F7]"
                              : "border-gray-200 bg-white hover:border-gray-300"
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
                    <h4 className="text-sm text-black mb-3">
                      Preferred Location
                    </h4>

                    {/* Location Dropdown Search */}
                    <LocationDropdownSearch
                      selectedLocations={
                        editFormData.preferred_location.locations
                      }
                      onLocationSelect={handleLocationSelect}
                      onRemoveLocation={handleRemoveLocation}
                      onClearAllLocations={handleClearAllLocations}
                      initialCity={editFormData.preferred_location.city}
                      maxLocations={3}
                      className=""
                    />
                  </div>

                  {/* No. of people / bedrooms section */}
                  <div className="mb-6 sm:mb-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                      {/* Always show rooms field, disabled only for pure single_room selection */}
                      <div>
                        <h4 className="text-sm text-black mb-2">
                          No. of rooms required
                        </h4>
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
                              editFormData.seeking_type.includes(
                                "single_room"
                              ) &&
                              "bg-gray-100 text-gray-500"
                          )}
                          placeholder={
                            editFormData.seeking_type.length === 1 &&
                            editFormData.seeking_type.includes("single_room")
                              ? "1"
                              : "2"
                          }
                          min="1"
                          disabled={
                            editFormData.seeking_type.length === 1 &&
                            editFormData.seeking_type.includes("single_room")
                          }
                        />
                      </div>

                      <div>
                        <h4 className="text-sm text-black mb-2">
                          No. of people
                        </h4>
                        <Input
                          type="number"
                          value={editFormData.preferred_no_of_people}
                          onChange={(e) =>
                            handleInputChange(
                              "preferred_no_of_people",
                              e.target.value
                            )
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
                          placeholder="2"
                          min="1"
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
                        />
                      </div>
                    </div>
                    <div>
                      <h4 className="text-sm text-black mb-2">
                        Preferred move-in date
                      </h4>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Calendar className="h-5 w-5 text-gray-400" />
                        </div>
                        <Input
                          type="date"
                          value={editFormData.preferred_move_in_date}
                          onChange={(e) =>
                            handleInputChange(
                              "preferred_move_in_date",
                              e.target.value
                            )
                          }
                          min={new Date().toISOString().split("T")[0]}
                          className="pl-10 h-12 text-base border-gray-300"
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
                                handleInputChange(
                                  "stay_duration",
                                  duration.value
                                )
                              }
                              className={cn(
                                "flex-1 py-3 px-4 border rounded-lg text-sm font-medium transition-all",
                                editFormData.stay_duration === duration.value
                                  ? "border-[#FF6B85] bg-[#FFF5F7] text-black"
                                  : "border-gray-300 bg-white text-black hover:border-gray-400"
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
                              onClick={() =>
                                handleInputChange("is_shared", shared.value)
                              }
                              className={cn(
                                "flex-1 py-3 px-4 border rounded-lg text-sm font-medium transition-all",
                                editFormData.is_shared === shared.value
                                  ? "border-[#FF6B85] bg-[#FFF5F7] text-black"
                                  : "border-gray-300 bg-white text-black hover:border-gray-400"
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
                            onClick={() =>
                              handleInputChange("user_type", usertype.value)
                            }
                            className={cn(
                              "flex-1 py-3 px-4 border rounded-lg text-sm font-medium transition-all text-center",
                              editFormData.user_type === usertype.value
                                ? "border-[#FF6B85] bg-[#FFF5F7] text-black"
                                : "border-gray-300 bg-white text-black hover:border-gray-400"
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
                                  handleInputChange(
                                    "preferred_gender",
                                    gender.value
                                  )
                                }
                                className={cn(
                                  "flex-1 py-3 px-3 border rounded-lg text-sm font-medium transition-all text-center",
                                  editFormData.preferred_gender === gender.value
                                    ? "border-[#FF6B85] bg-[#FFF5F7] text-black"
                                    : "border-gray-300 bg-white text-black hover:border-gray-400"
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
                            className={cn(
                              "bg-white border rounded-md flex flex-col items-center justify-center transition-all",
                              editFormData.required_amenities.includes(
                                amenity.value
                              )
                                ? "bg-[#FFF5F7] border-[#FF6B85]"
                                : "border-gray-300 hover:border-gray-400"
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
                                editFormData.required_amenities.includes(
                                  amenity.value
                                )
                                  ? "text-[#FF6B85]"
                                  : "text-gray-500"
                              )}
                            />
                            <span
                              className={cn(
                                "text-xs text-center leading-tight",
                                editFormData.required_amenities.includes(
                                  amenity.value
                                )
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
              {/* Then show InterestedUsers when active */}
              <div className="w-full">
                <PostStatusExtension
                  status={status}
                  onExtend={handleExtendClick}
                />
                <InterestedUsersCard
                  title="Property Suggestions"
                  interestedUsers={interestedUsers}
                  onUserAction={handleUserAction}
                  type="seeking"
                  showActions={true}
                />
              </div>
            </>
          ) : (
            <>
              {/* Show form first when not active */}
              <div className="w-full space-y-4">
                {/* All the same form content */}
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
                          className={cn(
                            "flex flex-col items-center p-3 sm:p-2 border rounded-lg transition-all min-h-[80px] sm:min-h-[70px]",
                            editFormData.property_type.includes(type.value)
                              ? "border-[#FF6B85] bg-[#FFF5F7]"
                              : "border-gray-200 bg-white hover:border-gray-300"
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
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
                      {seekingTypeOptions.map((seeking) => (
                        <button
                          key={seeking.value}
                          type="button"
                          onClick={() => handleSeekingTypeToggle(seeking.value)}
                          className={cn(
                            "flex flex-col items-center p-3 sm:p-2 border rounded-lg transition-all min-h-[80px] sm:min-h-[70px]",
                            editFormData.seeking_type.includes(seeking.value)
                              ? "border-[#FF6B85] bg-[#FFF5F7]"
                              : "border-gray-200 bg-white hover:border-gray-300"
                          )}
                        >
                          <div className="w-6 h-6 sm:w-5 sm:h-5 mb-2">
                            <img
                              src={`/svg/${seeking.icon}`}
                              alt={seeking.label}
                              className="w-full h-full object-contain transition-all"
                            />
                          </div>
                          <span
                            className={cn(
                              "text-xs sm:text-sm font-medium text-center leading-tight",
                              editFormData.seeking_type.includes(seeking.value)
                                ? "text-black"
                                : "text-black"
                            )}
                          >
                            {seeking.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </StepSection>

                {/* Location & Budget */}
                <StepSection stepId="location">
                  <div className="space-y-4">
                    <h3 className="text-base sm:text-lg font-semibold text-black mb-2 px-1">
                      Location & Budget
                    </h3>

                    {/* Location Search */}
                    <div>
                      <LocationDropdownSearch
                        selectedLocations={
                          editFormData.preferred_location.locations
                        }
                        onLocationSelect={handleLocationSelect}
                        onRemoveLocation={handleRemoveLocation}
                        onClearAllLocations={handleClearAllLocations}
                        initialCity={editFormData.preferred_location.city}
                        maxLocations={3}
                        className=""
                      />
                    </div>

                    {/* Budget Range */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Min Budget (₹)*
                        </label>
                        <div className="relative">
                          <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <Input
                            type="number"
                            placeholder="Min budget"
                            value={editFormData.min_budget}
                            onChange={(e) =>
                              handleInputChange("min_budget", e.target.value)
                            }
                            onWheel={(e) => e.target.blur()}
                            onKeyDown={(e) => {
                              if (
                                e.key === "-" ||
                                e.key === "+" ||
                                e.key === "e" ||
                                e.key === "E"
                              ) {
                                e.preventDefault();
                              }
                            }}
                            className="pl-10 border-gray-300 focus:border-[#FF6B85] focus:ring-[#FF6B85]"
                            min="0"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Max Budget (₹)*
                        </label>
                        <div className="relative">
                          <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <Input
                            type="number"
                            placeholder="Max budget"
                            value={editFormData.max_budget}
                            onChange={(e) =>
                              handleInputChange("max_budget", e.target.value)
                            }
                            onWheel={(e) => e.target.blur()}
                            onKeyDown={(e) => {
                              if (
                                e.key === "-" ||
                                e.key === "+" ||
                                e.key === "e" ||
                                e.key === "E"
                              ) {
                                e.preventDefault();
                              }
                            }}
                            className="pl-10 border-gray-300 focus:border-[#FF6B85] focus:ring-[#FF6B85]"
                            min="0"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Move-in Date */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Move-in Date*
                      </label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                          type="date"
                          value={editFormData.move_in_date}
                          onChange={(e) =>
                            handleInputChange("move_in_date", e.target.value)
                          }
                          className="pl-10 border-gray-300 focus:border-[#FF6B85] focus:ring-[#FF6B85]"
                        />
                      </div>
                    </div>

                    {/* Number of People and Rooms */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Number of People*
                        </label>
                        <Input
                          type="number"
                          placeholder="Number of people"
                          value={editFormData.number_of_people}
                          onChange={(e) =>
                            handleInputChange(
                              "number_of_people",
                              e.target.value
                            )
                          }
                          onWheel={(e) => e.target.blur()}
                          onKeyDown={(e) => {
                            if (
                              e.key === "-" ||
                              e.key === "+" ||
                              e.key === "e" ||
                              e.key === "E"
                            ) {
                              e.preventDefault();
                            }
                          }}
                          className="border-gray-300 focus:border-[#FF6B85] focus:ring-[#FF6B85]"
                          min="1"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Number of Rooms*
                        </label>
                        <Input
                          type="number"
                          placeholder="Number of rooms"
                          value={editFormData.number_of_rooms}
                          onChange={(e) =>
                            handleInputChange("number_of_rooms", e.target.value)
                          }
                          onWheel={(e) => e.target.blur()}
                          onKeyDown={(e) => {
                            if (
                              e.key === "-" ||
                              e.key === "+" ||
                              e.key === "e" ||
                              e.key === "E"
                            ) {
                              e.preventDefault();
                            }
                          }}
                          className="border-gray-300 focus:border-[#FF6B85] focus:ring-[#FF6B85]"
                          min="1"
                        />
                      </div>
                    </div>
                  </div>
                </StepSection>

                {/* Additional Details */}
                <StepSection stepId="additional">
                  <div className="space-y-4">
                    <h3 className="text-base sm:text-lg font-semibold text-black mb-2 px-1">
                      Additional Details
                    </h3>

                    {/* Row 1: Duration, Shared Room */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Duration Card */}
                      <div>
                        <h4 className="text-base font-semibold text-black mb-4">
                          Duration
                        </h4>
                        <div className="flex gap-2">
                          {durationOptions.map((duration) => (
                            <button
                              key={duration.value}
                              type="button"
                              onClick={() =>
                                handleInputChange("duration", duration.value)
                              }
                              className={cn(
                                "flex-1 py-3 px-4 border rounded-lg text-sm font-medium transition-all",
                                editFormData.duration === duration.value
                                  ? "border-[#FF6B85] bg-[#FFF5F7] text-black"
                                  : "border-gray-300 bg-white text-black hover:border-gray-400"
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
                              onClick={() =>
                                handleInputChange("is_shared", shared.value)
                              }
                              className={cn(
                                "flex-1 py-3 px-4 border rounded-lg text-sm font-medium transition-all",
                                editFormData.is_shared === shared.value
                                  ? "border-[#FF6B85] bg-[#FFF5F7] text-black"
                                  : "border-gray-300 bg-white text-black hover:border-gray-400"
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
                            onClick={() =>
                              handleInputChange("user_type", usertype.value)
                            }
                            className={cn(
                              "flex-1 py-3 px-4 border rounded-lg text-sm font-medium transition-all text-center",
                              editFormData.user_type === usertype.value
                                ? "border-[#FF6B85] bg-[#FFF5F7] text-black"
                                : "border-gray-300 bg-white text-black hover:border-gray-400"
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
                                  handleInputChange(
                                    "preferred_gender",
                                    gender.value
                                  )
                                }
                                className={cn(
                                  "flex-1 py-3 px-3 border rounded-lg text-sm font-medium transition-all text-center",
                                  editFormData.preferred_gender === gender.value
                                    ? "border-[#FF6B85] bg-[#FFF5F7] text-black"
                                    : "border-gray-300 bg-white text-black hover:border-gray-400"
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
                            className={cn(
                              "bg-white border rounded-md flex flex-col items-center justify-center transition-all",
                              editFormData.required_amenities.includes(
                                amenity.value
                              )
                                ? "bg-[#FFF5F7] border-[#FF6B85]"
                                : "border-gray-300 hover:border-gray-400"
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
                                editFormData.required_amenities.includes(
                                  amenity.value
                                )
                                  ? "text-[#FF6B85]"
                                  : "text-gray-500"
                              )}
                            />
                            <span
                              className={cn(
                                "text-xs text-center leading-tight",
                                editFormData.required_amenities.includes(
                                  amenity.value
                                )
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
              {/* Then show InterestedUsers when not active */}
              <div className="w-full">
                <PostStatusExtension
                  status={status}
                  onExtend={handleExtendClick}
                />
                <InterestedUsersCard
                  title="Property Suggestions"
                  interestedUsers={interestedUsers}
                  onUserAction={handleUserAction}
                  type="seeking"
                  showActions={true}
                />
              </div>
            </>
          )}
        </div>

        {/* Desktop Layout: Side by side */}
        <div className="hidden lg:flex justify-between mx-auto p-3 gap-6 max-w-7xl">
          <div className="flex-1 max-w-4xl space-y-4">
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
                      className={cn(
                        "flex flex-col items-center p-3 sm:p-2 border rounded-lg transition-all min-h-[80px] sm:min-h-[70px]",
                        editFormData.property_type.includes(type.value)
                          ? "border-[#FF6B85] bg-[#FFF5F7]"
                          : "border-gray-200 bg-white hover:border-gray-300"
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
                      className={cn(
                        "flex items-center gap-4 sm:gap-6 px-3 sm:px-2 py-3 border rounded-lg transition-all flex-1",
                        editFormData.seeking_type.includes(type.value)
                          ? "border-[#FF6B85] bg-[#FFF5F7]"
                          : "border-gray-200 bg-white hover:border-gray-300"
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
                />
              </div>

              {/* No. of people / bedrooms section */}
              <div className="mb-6 sm:mb-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  {/* Always show rooms field, disabled only for pure single_room selection */}
                  <div>
                    <h4 className="text-sm text-black mb-2">
                      No. of rooms required
                    </h4>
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
                          : "2"
                      }
                      min="1"
                      disabled={
                        editFormData.seeking_type.length === 1 &&
                        editFormData.seeking_type.includes("single_room")
                      }
                    />
                  </div>

                  <div>
                    <h4 className="text-sm text-black mb-2">No. of people</h4>
                    <Input
                      type="number"
                      value={editFormData.preferred_no_of_people}
                      onChange={(e) =>
                        handleInputChange(
                          "preferred_no_of_people",
                          e.target.value
                        )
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
                      placeholder="2"
                      min="1"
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
                    />
                  </div>
                </div>
                <div>
                  <h4 className="text-sm text-black mb-2">
                    Preferred move-in date
                  </h4>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Calendar className="h-5 w-5 text-gray-400" />
                    </div>
                    <Input
                      type="date"
                      value={editFormData.preferred_move_in_date}
                      onChange={(e) =>
                        handleInputChange(
                          "preferred_move_in_date",
                          e.target.value
                        )
                      }
                      min={new Date().toISOString().split("T")[0]}
                      className="pl-10 h-12 text-base border-gray-300"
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
                          className={cn(
                            "flex-1 py-3 px-4 border rounded-lg text-sm font-medium transition-all",
                            editFormData.stay_duration === duration.value
                              ? "border-[#FF6B85] bg-[#FFF5F7] text-black"
                              : "border-gray-300 bg-white text-black hover:border-gray-400"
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
                          onClick={() =>
                            handleInputChange("is_shared", shared.value)
                          }
                          className={cn(
                            "flex-1 py-3 px-4 border rounded-lg text-sm font-medium transition-all",
                            editFormData.is_shared === shared.value
                              ? "border-[#FF6B85] bg-[#FFF5F7] text-black"
                              : "border-gray-300 bg-white text-black hover:border-gray-400"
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
                        onClick={() =>
                          handleInputChange("user_type", usertype.value)
                        }
                        className={cn(
                          "flex-1 py-3 px-4 border rounded-lg text-sm font-medium transition-all text-center",
                          editFormData.user_type === usertype.value
                            ? "border-[#FF6B85] bg-[#FFF5F7] text-black"
                            : "border-gray-300 bg-white text-black hover:border-gray-400"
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
                              handleInputChange(
                                "preferred_gender",
                                gender.value
                              )
                            }
                            className={cn(
                              "flex-1 py-3 px-3 border rounded-lg text-sm font-medium transition-all text-center",
                              editFormData.preferred_gender === gender.value
                                ? "border-[#FF6B85] bg-[#FFF5F7] text-black"
                                : "border-gray-300 bg-white text-black hover:border-gray-400"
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
                        className={cn(
                          "bg-white border rounded-md flex flex-col items-center justify-center transition-all",
                          editFormData.required_amenities.includes(
                            amenity.value
                          )
                            ? "bg-[#FFF5F7] border-[#FF6B85]"
                            : "border-gray-300 hover:border-gray-400"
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
                            editFormData.required_amenities.includes(
                              amenity.value
                            )
                              ? "text-[#FF6B85]"
                              : "text-gray-500"
                          )}
                        />
                        <span
                          className={cn(
                            "text-xs text-center leading-tight",
                            editFormData.required_amenities.includes(
                              amenity.value
                            )
                              ? "text-[#FF6B85] font-medium"
                              : "text-gray-600"
                          )}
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
          <div className="w-80 flex-shrink-0">
            <div className="sticky top-32 space-y-4">
              <PostStatusExtension
                status={status}
                onExtend={handleExtendClick}
              />
              <InterestedUsersCard
                title="Property Suggestions"
                interestedUsers={interestedUsers}
                onUserAction={handleUserAction}
                type="seeking"
                showActions={true}
              />
            </div>
          </div>
        </div>
        {showPostBuy && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm">
            <div className="w-full h-full bg-white overflow-hidden">
              <PostBuyMultiStep
                onProceed={handlePostBuyProceed}
                onClose={handlePostBuyClose}
                onBack={handlePostBuyBack}
                startFromBoost={startFromBoost}
                serviceType="seeking"
                initialType={initialType}
                fullScreen={true}
                onTermsClick={() => router.push("/terms-and-conditions")}
                propertyId={id}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
