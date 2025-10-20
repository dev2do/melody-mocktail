"use client"
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth2Store } from "@/store/useAuth2Store";
import { useInterestRequestStore } from "@/store/useInterestRequestStore";
import SuggestYourPropertyModal from "@/components/modals/rentals/seeking/suggest-your-property";

/**
 * SuggestYourProperty - Renders a "Suggest your Property" button that opens a modal for property suggestions
 * @param {Object} props - Component properties
 * @param {string} props.propertySeekingId - Property seeking ID for the suggestion request
 * @param {Array} props.seekingRequirements - Array of seeking requirements to display in the modal
 * @param {Function} props.onSuccess - Callback when suggestion request is successful
 * @param {Function} props.onError - Callback when suggestion request fails
 * @param {string} props.className - Additional CSS classes for the button
 * @param {boolean} props.disabled - Whether the button is disabled
 * @param {string} props.size - Button size variant
 * @param {string} props.ownerId - Owner's user ID to check if current user is the owner
 */
const SuggestYourProperty = ({
  propertySeekingId,
  seekingRequirements = [],
  onSuccess = () => {},
  onError = () => {},
  className = "",
  disabled = false,
  size = "default",
  ownerId = null,
  currentStatus = "",
}) => {
  const router = useRouter();
  const { isAuthenticated, openAuthPopup, user } = useAuth2Store();
  const { hasAcceptedRequest } = useInterestRequestStore();
  const [modalOpen, setModalOpen] = useState(false);


  const isOwner = isAuthenticated && user?.id && ownerId && user.id === ownerId;

  // Check if request has been accepted for this seeking post
  const isAccepted = hasAcceptedRequest(propertySeekingId, 'seeking');

  const handleOpenModal = () => {
    // If request is accepted or owner, navigate to chat
    if (isAccepted || isOwner) {
      router.push('/user/chat');
      return;
    }

    if (!disabled && propertySeekingId) {
      if (isAuthenticated) {
        setModalOpen(true);
      } else {
        openAuthPopup();
      }
    }
  };

  const handleCloseModal = () => {
    setModalOpen(false);
  };

  const handleSubmitSuccess = (response) => {
    setModalOpen(false);
    onSuccess(response);
  };

  const handleSubmitError = (error) => {
    onError(error);
  };

  if (!propertySeekingId) {
    return null; // Don't render anything if no property seeking ID
  }

  // Priority 1: If owner (post belongs to self), show "Chat" button
  if (isOwner) {
    return (
      <Button
        className={`bg-[#EE436B] hover:bg-[#d63a5f] text-white cursor-pointer font-medium transition-colors ${className}`}
        onClick={handleOpenModal}
        size={size}
      >
        Chat
      </Button>
    );
  }

  // Priority 2: If request is accepted, show Chat button
  if (isAccepted) {
    return (
      <Button
        className={`bg-[#EE436B] hover:bg-[#d63a5f] text-white cursor-pointer font-medium transition-colors ${className}`}
        onClick={handleOpenModal}
        size={size}
      >
        Chat
      </Button>
    );
  }

  // Priority 3: Check post status - Not Available
  if (currentStatus === "not_available") {
    return (
      <Button
        className={`bg-orange-100 text-orange-800 border-orange-200 cursor-not-allowed hover:bg-orange-100 ${className}`}
        size={size}
        disabled
      >
        Not Available
      </Button>
    );
  }

  // Priority 4: Check post status - Expired
  if (currentStatus === "expired") {
    return (
      <Button
        className={`bg-red-100 text-red-800 border-red-200 cursor-not-allowed hover:bg-red-100 ${className}`}
        size={size}
        disabled
      >
        Expired
      </Button>
    );
  }

  // Default: Show "Suggest your Property" button
  // Note: Modal will handle disabling individual properties that were already suggested
  return (
    <>
      <Button
        onClick={handleOpenModal}
        disabled={disabled}
        size={size}
        className={`bg-[#EE436B] hover:bg-[#A8324F] w-auto px-4 py-2 text-white ${className}`}  // Fixed: w-auto for text-based width, added default padding
      >
        Suggest your Property
      </Button>
      <SuggestYourPropertyModal
        open={modalOpen}
        onClose={handleCloseModal}
        seekingId={propertySeekingId}
        seekingRequirements={seekingRequirements}
        onSuccess={handleSubmitSuccess}
        onError={handleSubmitError}
      />
    </>
  );
};

export default SuggestYourProperty;
