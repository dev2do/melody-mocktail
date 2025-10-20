import React from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import StickyContentWrapper from "./StickyContentWrapper";
import FormOverlay from "./FormOverlay";
import { Stepper } from "@/components/ui/stepper";
import StatsCard from "../statsCard";
import InterestedUsersCard from "../../common/InterestedUserCard";
import RejectionCard from "../../common/RejectionCard";
import PostStatusExtension from "../../common/PostStatusExtension";
import PostStatusControl from "./PostStatusControl";

// Status configuration helper
const getStatusConfig = (status, isEditMode = false) => {
  const formStatuses = ["draft", "rejected", "under_review"];
  const previewStatuses = ["active", "expired", "inactive", "not_available"];
  const overlayStatuses = ["disabled"];

  return {
    showStepper: formStatuses.includes(status) || isEditMode,
    showStats: previewStatuses.includes(status) && !isEditMode,
    showInterestedUsers: previewStatuses.includes(status) && !isEditMode,
    showStatusControl:
      ["active", "inactive", "not_available"].includes(status) && !isEditMode,
    showOverlay: overlayStatuses.includes(status),
    showRejectionCard: status === "rejected",
    showStatusExtension: ["rejected", "expired"].includes(status),
    isReadOnly: !formStatuses.includes(status) && !isEditMode,
    showPreview: previewStatuses.includes(status) && !isEditMode,
  };
};

const StatusBasedRenderer = ({
  // ID
  id,

  // Status and config
  status,
  serviceType, // 'rental', 'seeking', 'companion'

  // Form component and props
  FormComponent,
  formProps = {},

  // Data
  propertyData,
  editFormData,
  transformedData,
  tenantQuestions,
  interestedUsers = [],
  activeUpdateRequest = null,

  // Stepper
  steps = [],
  activeStep = 0,
  stepCompletion = {},
  handleStepChange,
  themeColor = "#ff4f6e",

  // Actions
  handleExtendPost,
  handleBoostClick,
  handleUserAction,
  handleTogglePostStatus,

  // Overlay messages
  overlayMessage = "",
  overlaySubMessage = "",

  // Toggle status loading state
  isTogglingStatus = false,

  // Details component for preview (optional)
  DetailsComponent = null,
  detailsProps = {},

  // Edit mode
  isEditMode = false,
}) => {
  const isMobile = useIsMobile();
  const config = getStatusConfig(status, isEditMode);

  // Service-specific configurations
  const serviceConfig = {
    rental: {
      interestedUsersTitle: "Interested Users",
      type: "rental",
      urlPath: `/rentals/posting/${id}`,
      postTitle: "Rental Posting",
    },
    seeking: {
      interestedUsersTitle: "Property Suggestions",
      type: "seeking",
      urlPath: `/rentals/seeking/${id}`,
      postTitle: "Property Seeking",
    },
    companion: {
      interestedUsersTitle: "Interested Companions",
      type: "companion",
      urlPath: `/travel-companion/seeking/${id}`,
      postTitle: "Travel Companion",
    },
  };

  const currentServiceConfig =
    serviceConfig[serviceType] || serviceConfig.rental;

  // Determine if core property fields should be read-only (active posts being edited)
  const isCoreFieldsReadOnly = status === "active" && isEditMode;

  // Render form with overlay if needed
  const renderForm = () => (
    <FormOverlay
      showOverlay={config.isReadOnly || config.showOverlay}
      overlayMessage={
        config.showOverlay
          ? `Post is ${status.replace("_", " ")}`
          : config.isReadOnly
          ? overlayMessage || "Preview Mode"
          : ""
      }
      overlaySubMessage={
        config.showOverlay
          ? "Contact support if this is unexpected"
          : config.isReadOnly
          ? overlaySubMessage || "Click Edit to modify"
          : ""
      }
    >
      <FormComponent
        {...formProps}
        propertyData={propertyData}
        editFormData={editFormData}
        isReadOnlyMode={config.isReadOnly}
        isCoreFieldsReadOnly={isCoreFieldsReadOnly}
      />
    </FormOverlay>
  );

  // Render stepper if needed
  const renderStepper = () => {
    if (!config.showStepper || !steps.length) return null;

    return (
      <StickyContentWrapper>
        <Stepper
          steps={steps}
          activeStep={activeStep}
          onStepChange={handleStepChange}
          formValues={editFormData}
          showConnector={true}
          stepCompletion={stepCompletion}
          themeColor={themeColor}
        />
      </StickyContentWrapper>
    );
  };

  // Render stats card
  const renderStatsCard = () => {
    if (!config.showStats || !propertyData) return null;
    console.log("Rendering Stats Card with data:", propertyData);
    return (
      <StatsCard
        postingDate={propertyData?.published_at}
        socialMediaBoosts={propertyData?.social_media_boosts}
        postingExpiry={propertyData?.post_expires_at}
        boostDate={propertyData?.boost_added_at}
        boostExpiry={propertyData?.boost_expires_at}
        viewCount={propertyData?.view_count || 0}
        interestedCount={interestedUsers.length}
        wishlistCount={propertyData?.wishlist_count || 0}
        onExtendPosting={handleExtendPost}
        onExtendBoost={handleBoostClick}
        isExtendingPosting={false}
        isExtendingBoost={false}
        className="mb-6"
        postStatus={propertyData.status}
        activeUpdateRequest={activeUpdateRequest}
        postUrl={currentServiceConfig.urlPath}
        shareableUrl={currentServiceConfig.urlPath}
        postTitle={currentServiceConfig.postTitle}
        shareText="Share this post with your friends!"
      />
    );
  };

  // Render interested users card
  const renderInterestedUsersCard = () => {
    if (!config.showInterestedUsers) return null;

    return (
      <InterestedUsersCard
        title={currentServiceConfig.interestedUsersTitle}
        interestedUsers={interestedUsers}
        onUserAction={handleUserAction}
        type={currentServiceConfig.type}
        showActions={true}
      />
    );
  };

  // Render post status control
  const renderPostStatusControl = () => {
    if (!config.showStatusControl) return null;

    return (
      <PostStatusControl
        status={status}
        onToggleStatus={handleTogglePostStatus}
        isToggling={isTogglingStatus}
        serviceType={serviceType}
        className="mb-4"
      />
    );
  };

  // Render side content (rejection card, status extension)
  const renderSideContent = () => {
    const components = [];

    if (config.showRejectionCard) {
      components.push(
        <RejectionCard
          key="rejection"
          moderationReason={propertyData?.moderation_reason}
          type={serviceType}
        />
      );
    }

    if (config.showStatusExtension) {
      components.push(
        <PostStatusExtension
          key="status-extension"
          status={propertyData?.status}
          onExtend={handleExtendPost}
        />
      );
    }

    return components.length > 0 ? (
      <div className="sticky top-24 space-y-3">{components}</div>
    ) : null;
  };

  // Render preview section
  const renderPreview = () => {
    if (!config.showPreview || !DetailsComponent) return null;

    return (
      <div className="border-1 rounded-sm">
        <div className="p-3 pr-10">
          <h3 className="text-sm md:text-base font-semibold text-gray-900 mb-2">
            Preview
          </h3>
          <div className="max-w-[70vw] overflow-hidden w-[50vw]">
            <DetailsComponent {...detailsProps} />
          </div>
        </div>
      </div>
    );
  };

  // Mobile layout
  if (isMobile) {
    return (
      <div className="w-full max-w-md mx-auto px-3 py-4 space-y-6">
        {renderStepper()}

        {config.showStats && (
          <div className="w-full mb-6">{renderStatsCard()}</div>
        )}

        {config.showStatusControl && (
          <div className="w-full">{renderPostStatusControl()}</div>
        )}

        {config.showInterestedUsers && (
          <div className="w-full">{renderInterestedUsersCard()}</div>
        )}

        {config.showRejectionCard && (
          <div className="w-full">
            <RejectionCard
              moderationReason={propertyData?.moderation_reason}
              type={serviceType}
              className="mb-3"
            />
          </div>
        )}

        <div className="w-full">
          {config.showPreview ? (
            <div className="border-1 rounded-sm">
              <div className="w-full p-3">
                <h3 className="text-sm md:text-base font-semibold text-gray-900 mb-2">
                  {serviceType === "seeking"
                    ? "Your Search Criteria"
                    : "Preview"}
                </h3>
                {DetailsComponent && <DetailsComponent {...detailsProps} />}
              </div>
            </div>
          ) : (
            renderForm()
          )}
        </div>
      </div>
    );
  }

  // Desktop layout
  if (config.showStats) {
    // Preview layout (active/expired/inactive statuses)
    return (
      <div className="w-full">
        <div className="flex w-full relative">
          <div className="w-[30%] flex flex-col justify-start p-3 sticky top-3 space-y-4">
            {config.showStatusControl && renderPostStatusControl()}
            {renderInterestedUsersCard()}
          </div>
          <div className="w-[70%] p-3 pr-3">
            {renderStatsCard()}
            {config.showPreview ? renderPreview() : renderForm()}
          </div>
        </div>
      </div>
    );
  } else {
    // Form layout (draft/rejected/under_review statuses)
    const sideContent = renderSideContent();

    if (sideContent) {
      // Layout with sidebar
      return (
        <div className="flex-col w-full align-center justify-center">
          {renderStepper()}
          <div className="flex justify-center gap-6 p-4 w-full">
            <div className="w-[30%] flex-shrink-0 space-y-3">{sideContent}</div>
            <div className="flex-1">{renderForm()}</div>
          </div>
        </div>
      );
    } else {
      // Simple centered layout
      return (
        <div className="flex-col w-full align-center justify-center">
          {renderStepper()}
          <div className="flex justify-center">{renderForm()}</div>
        </div>
      );
    }
  }
};

export default StatusBasedRenderer;
