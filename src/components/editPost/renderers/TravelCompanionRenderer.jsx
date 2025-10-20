import React from "react";
import StatusBasedRenderer from "../components/StatusBasedRenderer";
import StepperFormRenderer from "../../forms/StepperFormRenderer";
import TravelCompanionSeekingDetailCard from "@/components/cards/travel/travel-companion-seeking-detail-card";
import { travelCompanionFormConfig, formSections, steps } from "@/utils/configs/travelCompanionFormConfig";

const TravelCompanionRenderer = ({
  id,
  editFormData,
  setEditFormData,
  transformedData,
  activeStep,
  handleStepChange,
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
  travelCompanionData,
  isEditMode,
  activeUpdateRequest
}) => {
  // Form component props
  const formProps = {
    config: travelCompanionFormConfig,
    sections: formSections,
    formData: editFormData,
    onFormDataChange: setEditFormData,
    showButtons: false, // Let StatusBasedRenderer handle buttons
  };

  // Details component props for preview
  const detailsProps = {
    companionSeekingId: id,
    transformedData,
    isRequestSent: false,
    status: status,
    apiResponse: { data: { travelCompanion: travelCompanionData } },
    dashboard: true,
  };

  console.log("ghjd",travelCompanionData)
  return (
    <StatusBasedRenderer
      id={id}
      status={status}
      serviceType="companion"
      FormComponent={StepperFormRenderer}
      formProps={formProps}
      DetailsComponent={TravelCompanionSeekingDetailCard}
      detailsProps={detailsProps}
      propertyData={travelCompanionData}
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

export default TravelCompanionRenderer;