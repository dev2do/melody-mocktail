import React from "react";
import StatusBasedRenderer from "../components/StatusBasedRenderer";
import PropertySeekingForm from "../components/PropertySeekingForm";
import RoomSeekingDetailCard from "@/components/cards/rental/room-seeking-detail-card";
import { steps } from "@/utils/configs/propertySeekingConfigs";

const PropertySeekingRenderer = ({
  id,
  propertyData,
  editFormData,
  transformedData,
  activeStep,
  handleStepChange,
  handlePropertyTypeToggle,
  handleSeekingTypeToggle,
  handleInputChange,
  handleAmenityToggle,
  handleLocationSelect,
  handleRemoveLocation,
  handleClearAllLocations,
  interestedUsers,
  isLoadingUsers,
  handleExtendPost,
  handleBoostClick,
  handleUserAction,
  handleTogglePostStatus,
  isTogglingStatus,
  overlayMessage,
  overlaySubMessage,
  status,
  isEditMode,
  activeUpdateRequest
}) => {
  // Form component props
  const formProps = {
    handlePropertyTypeToggle,
    handleSeekingTypeToggle,
    handleInputChange,
    handleAmenityToggle,
    handleLocationSelect,
    handleRemoveLocation,
    handleClearAllLocations,
  };

  // Details component props for preview
  const detailsProps = {
    propertySeekingId: id,
    transformedData,
    postedByInfo: propertyData?.posted_by || {},
    seekingRequirements: editFormData,
    dashboard: true,
  };

  return (
    <StatusBasedRenderer
      id={id}
      status={status}
      serviceType="seeking"
      FormComponent={PropertySeekingForm}
      formProps={formProps}
      DetailsComponent={RoomSeekingDetailCard}
      detailsProps={detailsProps}
      propertyData={propertyData}
      editFormData={editFormData}
      interestedUsers={interestedUsers}
      isLoadingUsers={isLoadingUsers}
      steps={steps}
      activeStep={activeStep}
      handleStepChange={handleStepChange}
      themeColor="#ff4f6e"
      handleExtendPost={handleExtendPost}
      handleBoostClick={handleBoostClick}
      handleUserAction={handleUserAction}
      handleTogglePostStatus={handleTogglePostStatus}
      isTogglingStatus={isTogglingStatus}
      overlayMessage={overlayMessage}
      overlaySubMessage={overlaySubMessage}
      isEditMode={isEditMode}
      activeUpdateRequest={activeUpdateRequest}
    />
  );
};

export default PropertySeekingRenderer;