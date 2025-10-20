"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import AvailabilityModal from "@/components/modals/availability-modal";
import { useAuth2Store } from "@/store/useAuth2Store";
import { getButtonConfig } from "@/utils/ctaButtonConfig";

/**
 * CheckAvailabilityCTA - Renders a "Check Availability" button that opens a modal with tenant questions
 * @param {Object} props - Component properties
 * @param {string} props.propertyId - Property ID for the rental request
 * @param {Array} props.tenantQuestions - Array of questions to display in the modal
 * @param {Function} props.onSuccess - Callback when rental request is successful
 * @param {Function} props.onError - Callback when rental request fails
 * @param {string} props.className - Additional CSS classes for the button
 * @param {boolean} props.disabled - Whether the button is disabled
 * @param {string} props.size - Button size variant
 * @param {string} props.status - Current request status (e.g., "initial", "pending", etc.)
 * @param {string} props.ownerId - Owner's user ID to check if current user is the owner
 */
const CheckAvailabilityCTA = ({
  propertyId,
  tenantQuestions = [],
  onSuccess = () => { },
  onError = () => { },
  className = "",
  disabled = false,
  size = "default",
  status = null,
  ownerId = null,
  currentStatus = ""
}) => {
  const router = useRouter();
  const { isAuthenticated, openAuthPopup, user } = useAuth2Store();
  const [isModalOpen, setIsModalOpen] = useState(false);
  // Check if current user is the owner  
  const isOwner = isAuthenticated && user?.id && ownerId && user.id === ownerId;

  const handleOpenModal = () => {
    // Get button configuration
    const buttonConfig = getButtonConfig({
      status,
      currentStatus,
      disabled,
      isOwner,
      defaultText: "Check Availability",
      fallbackText: "Check Availability"
    });

    // If owner or chat status, navigate to chat
    if (buttonConfig.is_chat) {
      router.push('/user/chat');
      return;
    }

    // Prevent click if status prevents it
    if (buttonConfig.preventClick) {
      return;
    }

    if (!isAuthenticated) {
      openAuthPopup();
      return;
    }

    if (!disabled && propertyId) {
      setIsModalOpen(true);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleSubmitSuccess = (response) => {
    setIsModalOpen(false);
    onSuccess(response);
  };

  const handleSubmitError = (error) => {
    onError(error);
  };

  if (!propertyId) {
    return null; // Don't render anything if no property ID
  }

  // Get unified button configuration for all statuses
  const buttonConfig = getButtonConfig({
    status,
    currentStatus,
    disabled,
    isOwner,
    defaultText: "Check Availability",
    fallbackText: "Check Availability"
  });

  return (
    <>
      <Button
        className={`${buttonConfig.className} font-medium transition-colors ${className}`}
        onClick={handleOpenModal}
        disabled={buttonConfig.isDisabled}
        size={size}
      >
        {buttonConfig.text}
      </Button>

      <AvailabilityModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        propertyId={propertyId}
        tenantQuestions={tenantQuestions}
        onSuccess={handleSubmitSuccess}
        onError={handleSubmitError}
      />
    </>
  );
};

export default CheckAvailabilityCTA;