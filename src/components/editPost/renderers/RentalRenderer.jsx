import React from "react";
import StatusBasedRenderer from "../components/StatusBasedRenderer";
import NewEditDetailsForm from "../NewEditDetailsForm";
import RentalPostingDetailCard from "@/components/cards/rental/room-posting-detail-card";
import { stepsrentals } from "@/utils/configs/propertySeekingConfigs";

const RentalRenderer = ({
  id,
  propertyData,
  editFormData,
  setEditFormData,
  interestedUsers,
  isLoadingUsers,
  handleExtendPost,
  handleBoostClick,
  handleUserAction,
  handleTogglePostStatus,
  isTogglingStatus,
  transformedData,
  tenantQuestions,
  activeStep,
  handleStepChange,
  stepCompletion,
  overlayMessage,
  overlaySubMessage,
  status,
  isEditMode,
  activeUpdateRequest
}) => {
  // Form component props
  const formProps = {
    setEditFormData,
    activeStep,
    handleStepChange,
    stepCompletion
  };

  // Details component props for preview
  const detailsProps = {
    propertySeekingId: id,
    transformedData,
    tenantQuestions,
    dashboard: true
  };

  return (
    <StatusBasedRenderer
      id={id}
      status={status}
      serviceType="rental"
      FormComponent={NewEditDetailsForm}
      formProps={formProps}
      DetailsComponent={RentalPostingDetailCard}
      detailsProps={detailsProps}
      propertyData={propertyData}
      editFormData={editFormData}
      transformedData={transformedData}
      tenantQuestions={tenantQuestions}
      interestedUsers={interestedUsers}
      isLoadingUsers={isLoadingUsers}
      steps={stepsrentals}
      activeStep={activeStep}
      stepCompletion={stepCompletion}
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

export default RentalRenderer;