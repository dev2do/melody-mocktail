"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import ContactTravelerDialog from "@/components/TravelcompanionLand/ContactTravelerDialog";
import { useAuth2Store } from "@/store/useAuth2Store";
import { getButtonConfig } from "@/utils/ctaButtonConfig";
/**
 * ContactTravelerCTA - Renders a "Get in Touch" button that opens a modal to contact traveler
 * @param {Object} props - Component properties
 * @param {string} props.companionId - Travel companion ID for the contact request
 * @param {string} props.travelerName - Name of the traveler to contact
 * @param {Function} props.onSuccess - Callback when contact request is successful
 * @param {Function} props.onError - Callback when contact request fails
 * @param {string} props.className - Additional CSS classes for the button
 * @param {boolean} props.disabled - Whether the button is disabled
 * @param {string} props.size - Button size variant
 * @param {string} props.buttonText - Custom button text (default: "Get in Touch")
 * @param {string} props.status - Current request status (e.g., "initial", "pending", etc.)
 * @param {string} props.ownerId - Owner's user ID to check if current user is the owner
 */
const ContactTravelerCTA = ({
  companionId,
  travelerName = "",
  onSuccess = () => {},
  onError = () => {},
  className = "",
  disabled = false,
  size = "default",
  buttonText = "Get in Touch",
  status = null,
  ownerId = null,
  currentStatus = ""
}) => {
  const router = useRouter();
  const { isAuthenticated, openAuthPopup, user } = useAuth2Store();
  const [isContactDialogOpen, setIsContactDialogOpen] = useState(false);
  // Check if current user is the owner
  const isOwner = isAuthenticated && user?.id && ownerId && user.id === ownerId;

  const handleOpenDialog = () => {
    // Get button configuration with all status info
    const buttonConfig = getButtonConfig({
      status,
      currentStatus,
      disabled,
      isOwner,
      defaultText: "Get in Touch",
      fallbackText: buttonText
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
    if (!disabled && companionId) {
      setIsContactDialogOpen(true);
    }
  };

  const handleDialogSuccess = (response) => {
    setIsContactDialogOpen(false);
    onSuccess(response);
  };

  const handleDialogError = (error) => {
    onError(error);
  };

  if (!companionId) {
    return null;
  }

  // Get unified button configuration for all statuses
  const buttonConfig = getButtonConfig({
    status,
    currentStatus,
    disabled,
    isOwner,
    defaultText: "Get in Touch",
    fallbackText: buttonText
  });

  return (
    <>
      <Button
        onClick={handleOpenDialog}
        className={`${buttonConfig.className} font-medium transition-colors ${className}`}
        disabled={buttonConfig.isDisabled}
        size={size}
      >
        {buttonConfig.text}
      </Button>

      <ContactTravelerDialog
        open={isContactDialogOpen}
        onOpenChange={setIsContactDialogOpen}
        companionId={companionId}
        travelerName={travelerName}
        onSuccess={handleDialogSuccess}
        onError={handleDialogError}
      />
    </>
  );
};

export default ContactTravelerCTA;