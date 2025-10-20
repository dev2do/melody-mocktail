"use client";

import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import PostBuyMultiStep from "@/components/boostingUi/PostBuyMultiStep";
import PageEditHeader from "../common/PageEditHeader";
import FloatingCTA from "../common/FloatingCTA";
import UnauthorizedGuard from "../common/UnauthorizedGuard";

// Import consolidated renderer
import PropertySeekingRenderer from "./renderers/PropertySeekingRenderer";

// Import custom hooks
import { usePropertySeekingData } from "./hooks/usePropertySeekingData";
import { usePropertySeekingForm } from "./hooks/usePropertySeekingForm";
import { usePropertySeekingStatus } from "./hooks/usePropertySeekingStatus";

// Import auth store
import { useAuth2Store } from "@/store/useAuth2Store";

export default function SimplePropertySeekingForm({}) {
  const { id } = useParams();
  const router = useRouter();

  // Get logged-in user from auth store
  const { user } = useAuth2Store();

  // Data management
  const {
    originalData,
    transformedData,
    interestedUsers,
    pendingVersionData,
    activeUpdateRequest,
    isLoading,
    isLoadingUsers,
    isTogglingStatus,
    handleUserAction,
    updatePropertySeeking,
    updatePropertySeekingDiff,
    republishPost,
    togglePostStatus,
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
    republishPost,
    updatePropertySeekingDiff,
    pendingVersionData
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

  // Renderer selection logic
  const renderContent = () => {
    return (
      <PropertySeekingRenderer
        id={id}
        propertyData={propertyData}
        editFormData={editFormData}
        transformedData={transformedData}
        activeStep={activeStep}
        handleStepChange={handleStepChange}
        handlePropertyTypeToggle={handlePropertyTypeToggle}
        handleSeekingTypeToggle={handleSeekingTypeToggle}
        handleInputChange={handleInputChange}
        handleAmenityToggle={handleAmenityToggle}
        handleLocationSelect={handleLocationSelect}
        handleRemoveLocation={handleRemoveLocation}
        handleClearAllLocations={handleClearAllLocations}
        interestedUsers={interestedUsers}
        isLoadingUsers={isLoadingUsers}
        handleExtendPost={handleExtendClick}
        handleBoostClick={handleBoostClick}
        handleUserAction={handleUserAction}
        handleTogglePostStatus={togglePostStatus}
        isTogglingStatus={isTogglingStatus}
        overlayMessage={overlayMessage}
        overlaySubMessage={overlaySubMessage}
        status={status}
        isEditMode={isEditMode}
        activeUpdateRequest={activeUpdateRequest}
      />
    );
  };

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
        <UnauthorizedGuard
          redirectPath="/user/listings/seeking?status=all"
          message="You are not authorized to view this page"
          countdown={3}
        />
      </div>
    );
  }

  // Authorization check - only allow post owner to view/edit
  if (user && originalData && user.id !== originalData.user_id) {
    return (
      <UnauthorizedGuard
        redirectPath="/user/listings/seeking?status=all"
        message="You are not authorized to view this page"
        countdown={3}
      />
    );
  }

  return (
    <>
      <div className="min-h-screen pb-20 md:pb-0">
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
          onRepublishRejectedPost={handleRePostRejectedPost}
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

        {/* Render content based on status and edit mode */}
        {renderContent()}

        {/* Floating CTA for Mobile */}
        <FloatingCTA
          status={status}
          isEditMode={isEditMode}
          onSaveAsDraft={handleSubmit}
          onPublish={handlePostClick}
          onEdit={
            isActiveStatus || status === "expired"
              ? handleEditModeToggle
              : undefined
          }
          onCancel={() => setIsEditMode(false)}
          onUpdatePost={handleUpdatePost}
          onRepublishRejectedPost={handleRePostRejectedPost}
          saveButtonText={saveButtonText}
          publishButtonText={publishButtonText}
          editButtonText={editButtonText}
          updateButtonText={updateButtonText}
          cancelButtonText="Cancel"
          isSaving={isSaving}
          isPublishing={isPublishing}
          isUpdating={isUpdating}
          showSaveButton={showSaveButton}
          showPublishButton={showPublishButton}
          disabled={false}
        />

        {showPostBuy && (
          <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm">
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
