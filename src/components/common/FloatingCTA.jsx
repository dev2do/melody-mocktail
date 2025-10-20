"use client";
import React from "react";
import { Save, Send, Pencil, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const FloatingCTA = ({
  // Status props
  status = "draft",
  isEditMode = false,
  
  // Action props
  onSaveAsDraft,
  onPublish,
  onEdit,
  onCancel,
  onUpdatePost,
  onRepublishRejectedPost,

  // Button text props
  saveButtonText = "Save as Draft",
  publishButtonText = "Post It",
  editButtonText = "Edit",
  updateButtonText = "Update",
  republishButtonText = "Publish",
  cancelButtonText = "Cancel",
  
  // Loading states
  isSaving = false,
  isPublishing = false,
  isUpdating = false,
  
  // Customization props
  showSaveButton = true,
  showPublishButton = true,
  disabled = false,
}) => {
  const statusLower = status?.toLowerCase();

  // Status-based logic
  const isActive = statusLower === "active";
  const isDraft = statusLower === "draft";
  const isExpired = statusLower === "expired";
  const isUnderReview = statusLower === "under_review";
  const isRejected = statusLower === "rejected";
  const isDisabled = statusLower === "disabled";

  // Button visibility logic based on status and edit mode
  const getButtonConfig = () => {
    if (isDisabled) {
      return {
        showSave: false,
        showPublish: false,
        showEdit: false,
        showUpdate: false,
        showCancel: false,
      };
    }
    
    if (isDraft) {
      return {
        showSave: true,
        showPublish: true,
        showEdit: false,
        showUpdate: false,
        showCancel: false,
        saveText: saveButtonText,
        publishText: publishButtonText,
      };
    }

    if (isActive) {
      if (isEditMode) {
        return {
          showSave: true,
          showPublish: false,
          showEdit: false,
          showUpdate: true,
          showCancel: true,
          saveText: "Save Changes",
          updateText: updateButtonText,
        };
      } else {
        return {
          showSave: false,
          showPublish: false,
          showEdit: true,
          showUpdate: false,
          showCancel: false,
          editText: editButtonText,
        };
      }
    }

    if (isExpired) {
      if (isEditMode) {
        return {
          showSave: true,
          showPublish: false,
          showEdit: false,
          showUpdate: true,
          showCancel: true,
          saveText: "Save Changes",
          updateText: updateButtonText,
        };
      } else {
        return {
          showSave: false,
          showPublish: false,
          showEdit: false,
          showUpdate: false,
          showCancel: false,
          editText: editButtonText,
        };
      }
    }

    if (isRejected) {
      return {
        showSave: false,
        showPublish: false,
        showEdit: false,
        showUpdate: true,
        showRepublish: true,
        showCancel: false,
        updateText: updateButtonText,
        republishText: republishButtonText,
      };
    }

    if (isUnderReview) {
      return {
        showSave: false,
        showPublish: false,
        showEdit: false,
        showUpdate: true,
        showCancel: false,
        updateText: updateButtonText,
      };
    }

    // Default fallback
    return {
      showSave: showSaveButton,
      showPublish: showPublishButton,
      showEdit: false,
      showUpdate: false,
      showCancel: false,
      saveText: saveButtonText,
      publishText: publishButtonText,
    };
  };

  const buttonConfig = getButtonConfig();
  const isEditDisabled = disabled || !onEdit;

  // Don't show if no buttons to display
  const hasButtons = buttonConfig.showSave || buttonConfig.showPublish ||
                    buttonConfig.showEdit || buttonConfig.showUpdate ||
                    buttonConfig.showCancel || buttonConfig.showRepublish;

  // Count visible buttons for layout decisions
  const visibleButtonCount = [
    buttonConfig.showSave,
    buttonConfig.showPublish,
    buttonConfig.showEdit,
    buttonConfig.showUpdate,
    buttonConfig.showCancel,
    buttonConfig.showRepublish
  ].filter(Boolean).length;

  const isSingleButton = visibleButtonCount === 1;

  if (!hasButtons) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-4 md:hidden z-60 py-5">
      <div className={`flex items-center gap-2 max-w-md mx-auto ${isSingleButton ? 'justify-end' : ''}`}>
        {/* Cancel Button - Show first when in edit mode */}
        {buttonConfig.showCancel && (
          <Button
            onClick={onCancel}
            variant="outline"
            disabled={disabled}
            className={`flex items-center gap-1 px-3 py-2 text-sm h-1 ${isSingleButton ? 'w-1/2' : 'flex-1'}`}
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">{cancelButtonText}</span>
            <span className="sm:hidden">Cancel</span>
          </Button>
        )}

        {/* Save Button */}
        {buttonConfig.showSave && (
          <Button
            onClick={onSaveAsDraft}
            variant="outline"
            disabled={disabled || isSaving || isPublishing || isUpdating}
            className={`flex items-center gap-1 px-3 py-2 text-sm h-10 ${isSingleButton ? 'w-1/2' : 'flex-1'}`}
          >
            <Save className="w-4 h-4" />
            <span className="hidden sm:inline">
              {isSaving ? "Saving..." : buttonConfig.saveText}
            </span>
            <span className="sm:hidden">
              {isSaving ? "Saving..." : "Save"}
            </span>
          </Button>
        )}

        {/* Publish/Post Button */}
        {buttonConfig.showPublish && (
          <Button
            onClick={onPublish}
            disabled={disabled || isSaving || isPublishing || isUpdating}
            className={`bg-[#FF4F6E] hover:bg-[#FF3355] text-white flex items-center gap-1 px-3 py-2 text-sm h-10 ${isSingleButton ? 'w-1/2' : 'flex-1'}`}
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">
              {isPublishing ? "Creating..." : buttonConfig.publishText}
            </span>
            <span className="sm:hidden">
              {isPublishing ? "Creating..." : "Post"}
            </span>
          </Button>
        )}

        {/* Update Post Button */}
        {buttonConfig.showUpdate && (
          <Button
            onClick={onUpdatePost}
            variant={buttonConfig.showRepublish ? "outline" : undefined}
            disabled={
              disabled ||
              isSaving ||
              isPublishing ||
              isUpdating ||
              !onUpdatePost
            }
            className={
              buttonConfig.showRepublish
                ? `flex items-center gap-1 px-3 py-2 text-sm h-10 ${isSingleButton ? 'w-1/2' : 'flex-1'}`
                : `bg-[#FF4F6E] hover:bg-[#FF3355] text-white flex items-center gap-1 px-3 py-2 text-sm h-10 ${isSingleButton ? 'w-1/2' : 'flex-1'}`
            }
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">
              {isUpdating ? "Updating..." : buttonConfig.updateText}
            </span>
            <span className="sm:hidden">
              {isUpdating ? "Updating..." : "Update"}
            </span>
          </Button>
        )}

        {/* Republish Button */}
        {buttonConfig.showRepublish && (
          <Button
            onClick={onRepublishRejectedPost}
            disabled={disabled || isSaving || isPublishing || isUpdating}
            className={`bg-[#FF4F6E] hover:bg-[#FF3355] text-white flex items-center gap-1 px-3 py-2 text-sm h-10 ${isSingleButton ? 'w-1/2' : 'flex-1'}`}
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">
              {isPublishing ? "Publishing..." : buttonConfig.republishText}
            </span>
            <span className="sm:hidden">
              {isPublishing ? "Publishing..." : "Publish"}
            </span>
          </Button>
        )}

        {/* Edit Button */}
        {buttonConfig.showEdit && (
          <Button
            onClick={onEdit}
            disabled={isEditDisabled}
            className={`bg-[#FF4F6E] hover:bg-[#FF3355] text-white flex items-center gap-1 px-3 py-2 text-sm h-10 ${isSingleButton ? 'w-1/2' : 'flex-1'}`}
          >
            <Pencil className="w-4 h-4" />
            <span>{buttonConfig.editText}</span>
          </Button>
        )}
      </div>
    </div>
  );
};

export default FloatingCTA;