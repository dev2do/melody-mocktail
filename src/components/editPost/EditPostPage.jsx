"use client";
import React from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import PageEditHeader from "../common/PageEditHeader";
import FloatingCTA from "../common/FloatingCTA";
import PostBuyMultiStep from "../boostingUi/PostBuyMultiStep";
import UnauthorizedGuard from "../common/UnauthorizedGuard";

// Import custom hooks
import { useEditPostData } from "./hooks/useEditPostData";
import { useEditPostForm } from "./hooks/useEditPostForm";
import { useEditPostStatus } from "./hooks/useEditPostStatus";

// Import auth store
import { useAuth2Store } from "@/store/useAuth2Store";

// Import consolidated renderer
import RentalRenderer from "./renderers/RentalRenderer";

const EditPostPage = () => {
  const { id } = useParams();
  const router = useRouter();

  // Get logged-in user from auth store
  const { user } = useAuth2Store();

  // Data management
  const {
    originalData,
    transformedData,
    interestedUsers,
    tenantQuestions,
    pendingVersionData,
    activeUpdateRequest,
    isLoading,
    isLoadingUsers,
    isTogglingStatus,
    handleUserAction,
    updateProperty,
    updatePostDiff,
    republishPost,
    togglePostStatus,
  } = useEditPostData(id);

  // Form management
  const {
    editFormData,
    setEditFormData,
    isEditMode,
    setIsEditMode,
    activeStep,
    stepCompletion,
    isPublishing,
    isUpdating,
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
  } = useEditPostForm(originalData, updateProperty, republishPost, updatePostDiff, pendingVersionData);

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
    saveButtonText,
    publishButtonText,
    editButtonText,
    overlayMessage,
    overlaySubMessage,
    propertyData,
    rendererType,
  } = useEditPostStatus(originalData, editFormData, isEditMode);

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#EE436B]"></div>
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
            Property Not Found
          </h2>
          <p className="text-gray-600 mb-4">
            The property you're looking for doesn't exist.
          </p>
          <Button onClick={() => router.push("/user/listings")}>Go Back</Button>
        </div>
      </div>
    );
  }

  // Authorization check - only allow post owner to view/edit
  if (user && originalData && user.id !== originalData.user_id) {
    return (
      <UnauthorizedGuard
        redirectPath="/user/listings/rentals?status=all"
        message="You are not authorized to view this page"
        countdown={3}
      />
    );
  }

  // Renderer component selection
  const renderContent = () => {
    return (
      <RentalRenderer
        id={id}
        propertyData={propertyData}
        editFormData={editFormData}
        setEditFormData={setEditFormData}
        interestedUsers={interestedUsers}
        isLoadingUsers={isLoadingUsers}
        handleExtendPost={handleExtendPost}
        handleBoostClick={handleBoostClick}
        handleUserAction={handleUserAction}
        handleTogglePostStatus={togglePostStatus}
        isTogglingStatus={isTogglingStatus}
        transformedData={transformedData}
        tenantQuestions={tenantQuestions}
        activeStep={activeStep}
        handleStepChange={handleStepChange}
        stepCompletion={stepCompletion}
        overlayMessage={overlayMessage}
        overlaySubMessage={overlaySubMessage}
        status={status}
        isEditMode={isEditMode}
        activeUpdateRequest={activeUpdateRequest}
      />
    );
  };

  return (
    <div className="min-h-screen pb-20 md:pb-0 bg-white">
      {/* Page Header */}
      <div className="bg-white sticky top-0 z-50 bg-amber-800">
        <PageEditHeader
          breadcrumbs={[
            { label: "Rental Posts", href: "/user/listings" },
            { label: propertyData?.property_name },
          ]}
          status={status}
          onSaveAsDraft={handleSubmit}
          onPublish={handlePostClick}
          onEdit={(isActiveStatus || status === "expired") ? handleEditModeToggle : undefined}
          onUpdatePost={handleUpdatePost}
          saveButtonText={saveButtonText}
          publishButtonText={publishButtonText}
          updateButtonText="Update Post"
          showPublishButton={showPublishButton}
          showSaveButton={showSaveButton}
          editButtonText={editButtonText}
          isEditMode={isEditMode}
          isSaving={false}
          isPublishing={isPublishing}
          isUpdating={isUpdating}
          backHref="/user/listings/rentals"
          onCancel={() => {
            setIsEditMode(false);
          }}
          onRepublishRejectedPost={handleRePostRejectedPost}
        />
      </div>

      {/* Main Content */}
      {renderContent()}

      {/* Floating CTA for Mobile */}
      <FloatingCTA
        status={status}
        isEditMode={isEditMode}
        onSaveAsDraft={handleSubmit}
        onPublish={handlePostClick}
        onEdit={isActiveStatus || status === "expired" ? handleEditModeToggle : undefined}
        onCancel={() => setIsEditMode(false)}
        onUpdatePost={handleUpdatePost}
        saveButtonText={saveButtonText}
        publishButtonText={publishButtonText}
        editButtonText={editButtonText}
        updateButtonText="Update Post"
        cancelButtonText="Cancel"
        isSaving={false}
        isPublishing={isPublishing}
        isUpdating={isUpdating}
        showSaveButton={showSaveButton}
        showPublishButton={showPublishButton}
        disabled={false}

      />

      {/* PostBuy Modal */}
      {showPostBuy && (
        <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm">
          <div className="w-full h-full bg-white overflow-hidden">
            <PostBuyMultiStep
              onProceed={handlePostBuyProceed}
              onClose={handlePostBuyClose}
              onBack={handlePostBuyBack}
              startFromBoost={startFromBoost}
              serviceType="rental"
              initialType={initialType}
              fullScreen={true}
              onTermsClick={() => router.push("/terms-and-conditions")}
              propertyId={id}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default EditPostPage;