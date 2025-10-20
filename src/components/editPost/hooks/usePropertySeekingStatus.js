import { useMemo } from "react";

export const usePropertySeekingStatus = (originalData, editFormData, isEditMode) => {
  const status = originalData?.status || 'draft';
  
  // Status checks
  const isActiveStatus = status === 'active';
  const isRejectedStatus = status === 'rejected';
  const isUnderReviewStatus = status === 'under_review';
  const isDraftStatus = status === 'draft';
  const isExpiredStatus = status === 'expired';
  const isDisabledStatus = status === 'disabled';
  
  // Determine if we're in read-only mode
  const isReadOnlyMode = useMemo(() => {
    if (isDisabledStatus) return true;
    if (isActiveStatus && !isEditMode) return true;
    if (isExpiredStatus && !isEditMode) return true;
    return false;
  }, [isActiveStatus, isExpiredStatus, isDisabledStatus, isEditMode]);

  // Button visibility logic
  const buttonConfig = useMemo(() => {
    if (isDisabledStatus) {
      return {
        showSave: false,
        showPublish: false,
        showEdit: false,
        showUpdate: false,
        showCancel: false,
      };
    }
    
    if (isDraftStatus) {
      return {
        showSave: true,
        showPublish: true,
        showEdit: false,
        showUpdate: false,
        showCancel: false,
      };
    }

    if (isActiveStatus) {
      if (isEditMode) {
        return {
          showSave: true,
          showPublish: false,
          showEdit: false,
          showUpdate: true,
          showCancel: true,
        };
      } else {
        return {
          showSave: false,
          showPublish: false,
          showEdit: true,
          showUpdate: false,
          showCancel: false,
        };
      }
    }

    if (isExpiredStatus) {
      if (isEditMode) {
        return {
          showSave: true,
          showPublish: false,
          showEdit: false,
          showUpdate: true,
          showCancel: true,
        };
      } else {
        return {
          showSave: false,
          showPublish: false,
          showEdit: true,
          showUpdate: false,
          showCancel: false,
        };
      }
    }

    if (isUnderReviewStatus || isRejectedStatus) {
      return {
        showSave: false,
        showPublish: true,
        showEdit: false,
        showUpdate: false,
        showCancel: false,
      };
    }

    // Default fallback
    return {
      showSave: true,
      showPublish: true,
      showEdit: false,
      showUpdate: false,
      showCancel: false,
    };
  }, [isActiveStatus, isDisabledStatus, isDraftStatus, isExpiredStatus, isRejectedStatus, isUnderReviewStatus, isEditMode]);

  // Button text configuration
  const buttonTexts = useMemo(() => {
    if (isActiveStatus && isEditMode) {
      return {
        saveText: "Save Changes",
        publishText: "Post",
        editText: "Edit",
        updateText: "Update Post",
      };
    }

    if (isRejectedStatus) {
      return {
        saveText: "Save as Draft",
        publishText: "Repost",
        editText: "Edit",
        updateText: "Update Post",
      };
    }

    return {
      saveText: "Save as Draft",
      publishText: "Post",
      editText: "Edit",
      updateText: "Update Post",
    };
  }, [isActiveStatus, isRejectedStatus, isEditMode]);

  // Overlay messages for read-only states
  const overlayConfig = useMemo(() => {
    if (isDisabledStatus) {
      return {
        message: "Property Seeking Disabled",
        subMessage: "This property seeking has been disabled and cannot be edited.",
      };
    }

    return {
      message: null,
      subMessage: null,
    };
  }, [isDisabledStatus]);

  // Determine the current property data to use
  const propertyData = isEditMode ? editFormData : originalData;

  return {
    // Status information
    status,
    isActiveStatus,
    isRejectedStatus,
    isUnderReviewStatus,
    isDraftStatus,
    isExpiredStatus,
    isDisabledStatus,
    isReadOnlyMode,

    // Button configuration
    showPublishButton: buttonConfig.showPublish,
    showSaveButton: buttonConfig.showSave,
    showEditButton: buttonConfig.showEdit,
    showUpdateButton: buttonConfig.showUpdate,
    showCancelButton: buttonConfig.showCancel,

    // Button texts
    saveButtonText: buttonTexts.saveText,
    publishButtonText: buttonTexts.publishText,
    editButtonText: buttonTexts.editText,
    updateButtonText: buttonTexts.updateText,

    // Overlay configuration
    overlayMessage: overlayConfig.message,
    overlaySubMessage: overlayConfig.subMessage,

    // Data
    propertyData,
  };
};