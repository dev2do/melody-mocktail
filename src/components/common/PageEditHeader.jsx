"use client";
import React, { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronRight, Pencil, Save, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const PageEditHeader = ({
  // Navigation props
  onBackClick,
  backHref,
  breadcrumbs = [],

  // Status props
  status = "draft",
  statusText,

  // Action props
  onSaveAsDraft,
  onPublish,
  onEdit,
  onCancel,
  onUpdatePost,
  onRepublishRejectedPost,
  saveButtonText = "Save as Draft",
  publishButtonText = "Post It",
  editButtonText = "Edit",
  updateButtonText = "Update",
  republishButtonText = "Publish",
  cancelButtonText = "Cancel",
  isEditMode = false,
  isSaving = false,
  isPublishing = false,
  isUpdating = false,

  // Customization props
  showSaveButton = true,
  showPublishButton = true,
  disabled = false,
}) => {
  const router = useRouter();
  const headerRef = useRef(null);

  useEffect(() => {
    const updateHeaderHeight = () => {
      if (!headerRef.current) return;
      const { offsetHeight } = headerRef.current;
      if (offsetHeight) {
        document.documentElement.style.setProperty(
          "--edit-page-header-height",
          `${offsetHeight}px`
        );
      }
    };

    updateHeaderHeight();
    window.addEventListener("resize", updateHeaderHeight);

    return () => {
      window.removeEventListener("resize", updateHeaderHeight);
      document.documentElement.style.removeProperty(
        "--edit-page-header-height"
      );
    };
  }, []);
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
          showSave: false,
          showPublish: false,
          showEdit: false,
          showUpdate: true,
          showCancel: true,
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
          showSave: false,
          showPublish: false,
          showEdit: false,
          showUpdate: true,
          showCancel: true,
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

  const handleBackClick = () => {
    if (onBackClick) {
      onBackClick();
    } else if (backHref) {
      router.push(backHref);
    } else {
      router.back();
    }
  };

  const BreadcrumbItem = ({ item, isLast }) => (
    <div className="flex items-center">
      {item.href && !isLast ? (
        <button
          onClick={() => router.push(item.href)}
          className="text-gray-600 hover:text-gray-800 font-medium transition-colors text-sm"
        >
          {item.label}
        </button>
      ) : (
        <span
          className={`text-sm ${
            isLast ? "text-gray-900 font-semibold" : "text-gray-600 font-medium"
          }`}
        >
          {item.label}
        </span>
      )}
      {!isLast && <ChevronRight className="w-4 h-4 mx-2 text-gray-400" />}
    </div>
  );

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "published":
      case "active":
        return "bg-green-100 text-green-800 border-green-200";
      case "draft":
        return "bg-yellow-200 text-yellow-800 border-yellow";
      case "pending":
      case "under_review":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "expired":
        return "bg-red-100 text-red-800 border-red-200";
      case "inactive":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "rejected":
        return "bg-red-100 text-red-800 border-orange-200";
      case "disabled":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusText = (status) => {
    if (typeof status !== "string" || status.length === 0) {
      return "Draft";
    }

    const statusKey = status.toLowerCase();
    const statusMap = {
      draft: "Draft",
      published: "Published",
      active: "Active",
      pending: "Pending",
      under_review: "Under Review",
      expired: "Expired",
      inactive: "Inactive",
      rejected: "Rejected",
      disabled: "Disabled",
    };

    if (statusMap[statusKey]) {
      return statusMap[statusKey];
    }

    return status
      .split(/[_\s-]+/)
      .filter(Boolean)
      .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
      .join(" ");
  };

  const resolvedStatusText =
    typeof statusText === "string"
      ? getStatusText(statusText)
      : statusText || getStatusText(status);

  return (
    <div ref={headerRef} className="bg-white sticky top-0 z-50">
      <div className="py-2 md:py-3 px-2 md:px-3">  
        {/* Mobile Layout */}
        <div className="block md:hidden">
          {/* Single Row: Back button + Breadcrumbs on left, Status on right */}
          <div className="flex items-center justify-between">
            {/* Left Side: Back button and Breadcrumbs */}
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <button
                onClick={handleBackClick}
                className="flex items-center gap-1 text-gray-600 hover:text-gray-800 transition-colors p-1 hover:bg-gray-50 rounded-lg flex-shrink-0"
                aria-label="Go back"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              {/* Breadcrumbs with truncation */}
              {breadcrumbs.length > 0 && (
                <nav className="flex items-center min-w-0 flex-1">
                  {breadcrumbs.map((breadcrumb, index) => {
                    const isLast = index === breadcrumbs.length - 1;
                    return (
                      <div key={breadcrumb.key || index} className="flex items-center min-w-0">
                        {breadcrumb.href && !isLast ? (
                          <button
                            onClick={() => router.push(breadcrumb.href)}
                            className="text-gray-600 hover:text-gray-800 font-medium transition-colors text-sm truncate"
                          >
                            {breadcrumb.label}
                          </button>
                        ) : (
                          <span
                            className={`text-sm truncate ${
                              isLast ? "text-gray-900 font-semibold" : "text-gray-600 font-medium"
                            }`}
                          >
                            {breadcrumb.label}
                          </span>
                        )}
                        {!isLast && <ChevronRight className="w-3 h-3 mx-1 text-gray-400 flex-shrink-0" />}
                      </div>
                    );
                  })}
                </nav>
              )}
            </div>

            {/* Right Side: Status */}
            <div className="flex-shrink-0 ml-2">
              <Badge
                className={`px-2 py-1 text-xs font-medium border ${getStatusColor(
                  status
                )}`}
                variant="outline"
              >
                {resolvedStatusText}
              </Badge>
            </div>
          </div>
        </div>

        {/* Mobile Action Buttons Row - Hidden */}
        <div className="hidden">
          <div className="flex items-center gap-2">
            {/* Cancel Button */}
            {buttonConfig.showCancel && (
              <Button
                onClick={onCancel}
                variant="outline"
                disabled={disabled}
                className="flex items-center gap-1 px-3 py-2 text-xs h-8 flex-1"
              >
                <X className="w-3 h-3" />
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
                className="flex items-center gap-1 px-3 py-2 text-xs h-8 flex-1"
              >
                <Save className="w-3 h-3" />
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
                className="bg-[#FF4F6E] hover:bg-[#FF3355] text-white flex items-center gap-1 px-3 py-2 text-xs h-8 flex-1"
              >
                <Send className="w-3 h-3" />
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
                disabled={disabled || isSaving || isPublishing || isUpdating}
                className={
                  buttonConfig.showRepublish
                    ? "flex items-center gap-1 px-3 py-2 text-xs h-8 flex-1"
                    : "bg-[#FF4F6E] hover:bg-[#FF3355] text-white flex items-center gap-1 px-3 py-2 text-xs h-8 flex-1"
                }
              >
                <Send className="w-3 h-3" />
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
                className="bg-[#FF4F6E] hover:bg-[#FF3355] text-white flex items-center gap-1 px-3 py-2 text-xs h-8 flex-1"
              >
                <Send className="w-3 h-3" />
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
                className="bg-[#FF4F6E] hover:bg-[#FF3355] text-white flex items-center gap-1 px-3 py-2 text-xs h-8 flex-1"
              >
                <Pencil className="w-3 h-3" />
                <span>{buttonConfig.editText}</span>
              </Button>
            )}
          </div>
        </div>

        {/* Desktop Layout */}
        <div className="hidden md:flex items-center">
          {/* Left Side - Back Button & Breadcrumbs */}
          <div className="flex items-center gap-4 flex-1">
            {/* Back Button */}
            <button
              onClick={handleBackClick}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors p-2 hover:bg-gray-50 rounded-lg"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            {/* Breadcrumbs */}
            {breadcrumbs.length > 0 && (
              <nav className="flex items-center">
                {breadcrumbs.map((breadcrumb, index) => (
                  <BreadcrumbItem
                    key={breadcrumb.key || index}
                    item={breadcrumb}
                    isLast={index === breadcrumbs.length - 1}
                  />
                ))}
              </nav>
            )}
          </div>

          {/* Middle - Status */}
          <div className="flex justify-center flex-1">
            <Badge
              className={`px-3 py-1 text-sm font-medium border ${getStatusColor(
                status
              )}`}
              variant="outline"
            >
              {resolvedStatusText}
            </Badge>
          </div>

          {/* Right Side - Action Buttons */}
          <div className="flex items-center gap-3 flex-1 justify-end">
            {/* Save Button */}
            {/* Cancel Button */}
            {buttonConfig.showCancel && (
              <Button
                onClick={onCancel}
                variant="outline"
                disabled={disabled}
                className="flex items-center gap-2 px-4 py-2"
              >
                <X className="w-4 h-4" />
                {cancelButtonText}
              </Button>
            )}
            {buttonConfig.showSave && (
              <Button
                onClick={onSaveAsDraft}
                variant="outline"
                disabled={disabled || isSaving || isPublishing || isUpdating}
                className="flex items-center gap-2 px-4 py-2"
              >
                <Save className="w-4 h-4" />
                {isSaving ? "Saving..." : buttonConfig.saveText}
              </Button>
            )}

            {/* Publish/Post Button */}
            {buttonConfig.showPublish && (
              <Button
                onClick={onPublish}
                disabled={disabled || isSaving || isPublishing || isUpdating}
                className="bg-[#FF4F6E] hover:bg-[#FF3355] text-white shadow-none flex items-center gap-2 px-4 py-2"
              >
                <Send className="w-4 h-4" />
                {isPublishing ? "Creating..." : buttonConfig.publishText}
              </Button>
            )}

            {/* Update Post Button */}
            {buttonConfig.showUpdate && (
              <Button
                onClick={onUpdatePost}
                variant={buttonConfig.showRepublish ? "outline" : undefined}
                disabled={disabled || isSaving || isPublishing || isUpdating}
                className={
                  buttonConfig.showRepublish
                    ? "flex items-center gap-2 px-4 py-2"
                    : "bg-[#FF4F6E] hover:bg-[#FF3355] text-white shadow-none flex items-center gap-2 px-4 py-2"
                }
              >
                <Send className="w-4 h-4" />
                {isUpdating ? "Updating..." : buttonConfig.updateText}
              </Button>
            )}

            {/* Republish Button */}
            {buttonConfig.showRepublish && (
              <Button
                onClick={onRepublishRejectedPost}
                disabled={disabled || isSaving || isPublishing || isUpdating}
                className="bg-[#FF4F6E] hover:bg-[#FF3355] text-white shadow-none flex items-center gap-2 px-4 py-2"
              >
                <Send className="w-4 h-4" />
                {isPublishing ? "Publishing..." : buttonConfig.republishText}
              </Button>
            )}

            {/* Edit Button */}
            {buttonConfig.showEdit && (
              <Button
                onClick={onEdit}
                disabled={isEditDisabled}
                className="bg-[#FF4F6E] hover:bg-[#FF3355] text-white flex items-center gap-2 px-4 py-2"
              >
                <Pencil className="w-4 h-4" />
                {buttonConfig.editText}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PageEditHeader;
