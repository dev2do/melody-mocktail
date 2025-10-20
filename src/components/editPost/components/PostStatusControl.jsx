import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Power, Loader2 } from "lucide-react";
import DisablePostDialog from "@/components/dialogs/DisablePostDialog";

const PostStatusControl = ({
  status,
  onToggleStatus,
  isToggling = false,
  serviceType = "rental",
  className = "",
}) => {
  const [showDisableDialog, setShowDisableDialog] = useState(false);

  const isActive = status === "active";
  const isInactive = status === "inactive";
  const isNotAvailable = status === "not_available";

  // Only show this component for active, inactive, or not_available statuses
  if (!isActive && !isInactive && !isNotAvailable) {
    return null;
  }

  const cardShell = "rounded-sm border-1 transition-shadow";

  // Determine title and description
  const getTitle = () => {
    if (isActive) return "Post Status";
    if (isInactive) return "Post is Inactive";
    if (isNotAvailable) return "Post is Not Available";
    return "Post Status";
  };

  const getDescription = () => {
    if (isActive) {
      switch (serviceType) {
        case 'rental':
          return "Already found a tenant? Make your post inactive to stop receiving new requests.";
        case 'seeking':
          return "Already found a place? Make your post inactive to stop receiving new property suggestions.";
        case 'companion':
          return "Already found a travel companion? Make your post inactive to stop receiving new requests.";
        default:
          return "Make your post inactive to stop receiving new requests.";
      }
    }
    if (isInactive) {
      return "Activate your post to start receiving interest requests again.";
    }
    if (isNotAvailable) {
      return "This post is currently not available. Activate it to start receiving interest requests.";
    }
    return "";
  };

  const handleToggleClick = () => {
    if (isActive) {
      // If post is active, show disable dialog to ask for reason
      setShowDisableDialog(true);
    } else {
      // If post is inactive or not_available, activate it directly
      onToggleStatus();
    }
  };

  const handleDisableConfirm = (reason) => {
    // Call onToggleStatus with the reason
    onToggleStatus(reason);
    setShowDisableDialog(false);
  };

  return (
    <div className={`${cardShell} p-3 md:p-4 ${className}`}>
      <div className="flex items-center justify-between gap-4 mb-2">
        <h3 className="text-sm md:text-base font-semibold text-gray-900">
          {getTitle()}
        </h3>
        <Button
          onClick={handleToggleClick}
          disabled={isToggling}
          className={`
            h-9 px-4 text-xs font-semibold rounded-sm flex items-center justify-center gap-2
            transition-colors duration-150 whitespace-nowrap
            ${
              isActive
                ? "border-2 border-red-500 text-red-600 hover:bg-red-50 bg-white"
                : "border-2 border-green-500 text-green-600 hover:bg-green-50 bg-white"
            }
          `}
        >
          {isToggling ? (
            <Loader2 className={`w-3 h-3 mr-1 animate-spin ${isActive ? "text-red-600" : "text-green-600"}`} />
          ) : (
            <Power className={`w-3 h-3 mr-1 ${isActive ? "text-red-600" : "text-green-600"}`} />
          )}
          {isActive ? "Make Inactive" : "Activate Post"}
        </Button>
      </div>
      <p className="text-xs md:text-sm text-gray-600">
        {getDescription()}
      </p>

      {/* Disable Post Dialog */}
      <DisablePostDialog
        isOpen={showDisableDialog}
        onClose={() => setShowDisableDialog(false)}
        onConfirm={handleDisableConfirm}
        postType={serviceType}
        isLoading={isToggling}
      />
    </div>
  );
};

export default PostStatusControl;
