'use client'
import React from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import PageEditHeader from '@/components/common/PageEditHeader'
import FloatingCTA from '@/components/common/FloatingCTA'
import PostBuyMultiStep from '../boostingUi/PostBuyMultiStep'
import UnauthorizedGuard from '../common/UnauthorizedGuard'

// Import consolidated renderer
import TravelCompanionRenderer from './renderers/TravelCompanionRenderer'

// Import custom hooks
import { useTravelCompanionData } from './hooks/useTravelCompanionData'
import { useTravelCompanionForm } from './hooks/useTravelCompanionForm'
import { useTravelCompanionStatus } from './hooks/useTravelCompanionStatus'

// Import auth store
import { useAuth2Store } from '@/store/useAuth2Store'

const EditTravelCompanionPageNew = () => {
  const { id } = useParams()
  const router = useRouter()

  // Get logged-in user from auth store
  const { user } = useAuth2Store()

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
    updateTravelCompanion,
    updateTravelCompanionDiff,
    publishTravelCompanion,
    togglePostStatus,
  } = useTravelCompanionData(id);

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
    handlePostClick,
    handleUpdatePost,
    handlePublish,
  } = useTravelCompanionForm(originalData, updateTravelCompanion, publishTravelCompanion, updateTravelCompanionDiff, pendingVersionData);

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
    travelCompanionData,
  } = useTravelCompanionStatus(originalData, editFormData, isEditMode);

  // Use the hook's handleExtendPost
  const handleExtendClick = handleExtendPost;

  const breadcrumbs = [
    { label: 'Travel Companions', href: '/user/listings/travel-companion' },
    { label: `${editFormData.travelcompanion_name || editFormData.passenger_name || 'Travel Companion'}` }
  ];

  // Renderer selection logic
  const renderContent = () => {
    return (
      <TravelCompanionRenderer
        id={id}
        editFormData={editFormData}
        setEditFormData={setEditFormData}
        transformedData={transformedData}
        activeStep={activeStep}
        handleStepChange={handleStepChange}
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
        travelCompanionData={travelCompanionData}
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
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#EE436B]"></div>
          <p className="mt-4 text-gray-600">Loading travel companion details...</p>
        </div>
      </div>
    )
  }

  // Not found state
  if (!travelCompanionData && !isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Travel Companion Not Found</h2>
          <p className="text-gray-600 mb-4">The travel companion request you're looking for doesn't exist.</p>
          <Button onClick={() => router.push('/user/listings/travel-companion?status=active')}>Go Back</Button>
        </div>
      </div>
    )
  }

  // Authorization check - only allow post owner to view/edit
  if (user && originalData && user.id !== originalData.user_id) {
    return (
      <UnauthorizedGuard
        redirectPath="/user/listings/travel-companion?status=all"
        message="You are not authorized to view this page"
        countdown={3}
      />
    )
  }

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <PageEditHeader
        breadcrumbs={breadcrumbs}
        status={status}
        onSaveAsDraft={handleSubmit}
        onPublish={handlePostClick}
        onEdit={isActiveStatus || status === "expired" ? handleEditModeToggle : undefined}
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
        backHref="/user/listings/travel-companion"
      />

      {/* Render content based on status and edit mode */}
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
              serviceType="companion"
              initialType={initialType}
              fullScreen={true}
              onTermsClick={() => router.push('/terms-and-conditions')}
              propertyId={id}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default EditTravelCompanionPageNew