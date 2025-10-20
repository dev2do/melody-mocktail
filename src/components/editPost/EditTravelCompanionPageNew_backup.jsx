'use client'
import React from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import PageEditHeader from '@/components/common/PageEditHeader'
import { Stepper } from '@/components/ui/stepper'
import StepperFormRenderer from '../forms/StepperFormRenderer'
import { travelCompanionFormConfig, formSections, steps } from '@/utils/configs/travelCompanionFormConfig'
import InterestedUsersCard from '@/components/common/InterestedUserCard'
import PostStatusExtension from '@/components/common/PostStatusExtension'
import PostBuyMultiStep from '../boostingUi/PostBuyMultiStep'

// Import custom hooks
import { useTravelCompanionData } from './hooks/useTravelCompanionData'
import { useTravelCompanionForm } from './hooks/useTravelCompanionForm'
import { useTravelCompanionStatus } from './hooks/useTravelCompanionStatus'

const EditTravelCompanionPageNew = () => {
  const { id } = useParams()
  const router = useRouter()

  // Data management
  const {
    originalData,
    interestedUsers,
    isLoading,
    isLoadingUsers,
    handleUserAction,
    updateTravelCompanion,
    publishTravelCompanion,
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
  } = useTravelCompanionForm(originalData, updateTravelCompanion, publishTravelCompanion);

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

  return (
    <div className="min-h-screen">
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
      <div className="sticky top-25 md:top-15 z-40 bg-white py-2 md:py-3 px-2 md:px-6">
        <div className="w-full max-w-md md:max-w-7xl mx-auto">
          <Stepper
            steps={steps}
            activeStep={activeStep}
            onStepChange={handleStepChange}
            themeColor='#ff4f6e'
            formValues={editFormData}
            showConnector={true}
          />
        </div>
      </div>

      {/* Mobile Layout: Stack vertically */}
      <div className="block lg:hidden w-full max-w-md mx-auto px-3 py-4 space-y-6">
        {/* Conditional order based on post status */}
        {status === 'active' ? (
          <>
            {/* Show InterestedUsers first when active */}
            <div className="w-full">
              <PostStatusExtension
                status={status}
                onExtend={handleExtendClick}
              />
              <InterestedUsersCard
                title="Interested Companions"
                interestedUsers={interestedUsers}
                onUserAction={handleUserAction}
                type="companion"
                showActions={true}
              />
            </div>
            {/* Then show form */}
            <div className="w-full">
              <StepperFormRenderer
                config={travelCompanionFormConfig}
                sections={formSections}
                formData={editFormData}
                onFormDataChange={setEditFormData}
                columnLayout="single-column"
              />
            </div>
          </>
        ) : (
          <>
            {/* Show form first when not active */}
            <div className="w-full">
              <StepperFormRenderer
                config={travelCompanionFormConfig}
                sections={formSections}
                formData={editFormData}
                onFormDataChange={setEditFormData}
                columnLayout="single-column"
              />
            </div>
            {/* Then show InterestedUsers */}
            <div className="w-full">
              <PostStatusExtension
                status={status}
                onExtend={handleExtendClick}
              />
              <InterestedUsersCard
                title="Interested Companions"
                interestedUsers={interestedUsers}
                onUserAction={handleUserAction}
                type="companion"
                showActions={true}
              />
            </div>
          </>
        )}
      </div>

      {/* Desktop Layout: Side by side */}
      <div className="hidden lg:flex justify-between mx-auto p-3 gap-6 max-w-7xl">
        <div className="flex-1 max-w-4xl">
          <StepperFormRenderer
            config={travelCompanionFormConfig}
            sections={formSections}
            formData={editFormData}
            onFormDataChange={setEditFormData}
            columnLayout="two-column"
          />
        </div>
        <div className="w-80 flex-shrink-0">
          <div className="sticky top-32 space-y-4">
            <PostStatusExtension
              status={status}
              onExtend={handleExtendClick}
            />
            <InterestedUsersCard
            title="Interested Companions"
            interestedUsers={interestedUsers}
            onUserAction={handleUserAction}
            type="companion"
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