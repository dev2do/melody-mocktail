import { useMemo } from "react";

export const useEditPostStatus = (originalData, editFormData, isEditMode) => {
  const propertyData = originalData || editFormData;
  
  const statusInfo = useMemo(() => {
    const propertyStatus = propertyData?.status || "draft";

    return {
      status: propertyStatus,
      isActiveStatus: propertyStatus === "active",
      isInactiveStatus: propertyStatus === "inactive",
      isNotAvailableStatus: propertyStatus === "not_available",
      isRejectedStatus: propertyStatus === "rejected",
      isDisabledStatus: propertyStatus === "disabled",
      isExpiredStatus: propertyStatus === "expired",
      isDraftStatus: propertyStatus === "draft",
      isUnderReviewStatus: propertyStatus === "under_review",
      isReadOnlyMode: propertyStatus === "disabled",
      
      // UI Configuration based on status
      showStepper: propertyStatus === "draft" || ((propertyStatus === "active" || propertyStatus === "inactive" || propertyStatus === "not_available") && isEditMode) || propertyStatus === "under_review",
      showStats: (propertyStatus === "active" || propertyStatus === "expired" || propertyStatus === "inactive" || propertyStatus === "not_available") && !isEditMode,
      showRejectionCard: propertyStatus === "rejected",
      showDetailCard: (propertyStatus === "active" || propertyStatus === "expired" || propertyStatus === "inactive" || propertyStatus === "not_available") && !isEditMode,

      // Button configurations
      showPublishButton: propertyStatus !== "active" && propertyStatus !== "expired" && propertyStatus !== "inactive" && propertyStatus !== "not_available",
      showSaveButton: (propertyStatus !== "active" && propertyStatus !== "expired" && propertyStatus !== "inactive" && propertyStatus !== "not_available") || isEditMode,
      showEditButton: propertyStatus === "active" || propertyStatus === "expired" || propertyStatus === "inactive" || propertyStatus === "not_available",

      // Text configurations
      saveButtonText: (propertyStatus === "active" || propertyStatus === "expired" || propertyStatus === "inactive" || propertyStatus === "not_available") ? "Save Changes" : "Save as Draft",
      publishButtonText: propertyStatus === "rejected" ? "Repost" : "Post",
      editButtonText: (propertyStatus === "active" || propertyStatus === "expired" || propertyStatus === "inactive" || propertyStatus === "not_available")
        ? (isEditMode ? "Exit Edit Mode" : "Edit")
        : "Edit",
      
      // Overlay configurations for read-only mode
      overlayMessage: propertyStatus === "disabled" 
        ? "This post is disabled." 
        : "This post has expired.",
      overlaySubMessage: propertyStatus === "disabled"
        ? "You can view the details, but edits are locked."
        : "Extend the post to make further changes.",
    };
  }, [propertyData?.status, isEditMode]);

  // Determine which renderer to use
  const getRendererType = () => {
    if (statusInfo.isRejectedStatus) return "rejected";
    if (statusInfo.isUnderReviewStatus) return "under_review";
    if ((statusInfo.isActiveStatus || statusInfo.isExpiredStatus || statusInfo.isInactiveStatus || statusInfo.isNotAvailableStatus) && !isEditMode) return "active";
    if (statusInfo.isDraftStatus || ((statusInfo.isActiveStatus || statusInfo.isInactiveStatus || statusInfo.isNotAvailableStatus) && isEditMode)) return "draft";
    if (statusInfo.isDisabledStatus) return "readonly";
    return "draft"; // fallback
  };

  return {
    ...statusInfo,
    propertyData,
    rendererType: getRendererType(),
  };
};