'use client';
import { StepSection } from '@/components/ui/stepper';
import EditCombinedFirstStep from './components/EditCombinedFirstStep';
import EditPropertyDetails from './components/EditPropertyDetails';
import EditRoomConfiguration from './components/EditRoomConfiguration';
import EditAmenities from './components/EditAmenities';
import EditAdditionalDetails from './components/EditAdditionalDetails';
import EditMediaUpload from './components/EditMediaUpload';

export default function NewEditDetailsForm({
  propertyData,
  setEditFormData,
  editFormData,
  isCoreFieldsReadOnly = false
}) {

  const updateFormData = (stepData) => {
    setEditFormData(prev => ({
      ...prev,
      ...stepData
    }));
  };


  return (
    <>
      <div className="w-full">
        <div className="flex-1 space-y-6">
          {/* Section 1: Property Details */}
          <StepSection 
            stepId="property-details" 
            className="scroll-mt-32 bg-gray-50 rounded-lg p-6 border border-gray-100"
          >
            <div className="space-y-6">
              <EditCombinedFirstStep
                formData={editFormData}
                propertyData={propertyData}
                updateFormData={updateFormData}
                isCoreFieldsReadOnly={isCoreFieldsReadOnly}
              />
              {/* Step 2: Room Configuration (conditionally shown) */}
              {["rooms"].includes(editFormData.rental_type) && (
                <EditRoomConfiguration
                  formData={editFormData}
                  updateFormData={updateFormData}
                />
              )}
            </div>
          </StepSection>

          {/* Section 2: Location & Amenities */}
          <StepSection
            stepId="location-amenities"
            className="scroll-mt-32 bg-gray-50 rounded-lg p-6 border border-gray-100"
          >
            <div className="space-y-6">
              {/* Step 3: Property Location & Questions */}
              <EditPropertyDetails
                formData={editFormData}
                updateFormData={updateFormData}
                isCoreFieldsReadOnly={isCoreFieldsReadOnly}
              />

              {/* Step 4: Amenities */}
              <EditAmenities
                formData={editFormData}
                updateFormData={updateFormData}
              />

              {/* Step 5: Media Upload */}
              <EditMediaUpload
                formData={editFormData}
                updateFormData={updateFormData}
              />
            </div>
          </StepSection>

          {/* Section 3: Preferences */}
          <StepSection
            stepId="preferences"
            className="scroll-mt-32 bg-gray-50 rounded-lg p-6 border border-green-100"
          >
            <div className="space-y-6">
              <EditAdditionalDetails
                formData={editFormData}
                updateFormData={updateFormData}
              />
            </div>
          </StepSection>
        </div>
      </div>

    </>
  );
}