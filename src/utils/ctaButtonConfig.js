/**
 * Utility function to determine button text and styling based on status
 * @param {Object|string} config - Configuration object or status string (for backward compatibility)
 * @param {string} config.status - Current request status (e.g., "initial", "completed", etc.)
 * @param {string} config.currentStatus - Alternative status field (e.g., "not_available", "expired")
 * @param {boolean} config.disabled - Whether the button is disabled
 * @param {boolean} config.isOwner - Whether the current user is the owner
 * @param {string} config.defaultText - Default button text when no status
 * @param {string} config.fallbackText - Fallback button text for return case
 * @param {boolean} disabled - Legacy parameter for backward compatibility
 * @param {string} defaultText - Legacy parameter for backward compatibility
 * @param {string} fallbackText - Legacy parameter for backward compatibility
 * @returns {Object} Button configuration object with text, className, isDisabled, preventClick, shouldRender
 */
export const getButtonConfig = (config, disabled = false, defaultText = "Get in Touch", fallbackText = "Get in Touch") => {
  // Handle both old (positional) and new (object) parameter styles
  let status, currentStatus, isOwner, isDisabled, buttonDefaultText, buttonFallbackText;
  if (typeof config === 'object' && config !== null) {
    status = config.status;
    currentStatus = config.currentStatus;
    isOwner = config.isOwner || false;
    isDisabled = config.disabled || false;
    buttonDefaultText = config.defaultText || "Get in Touch";
    buttonFallbackText = config.fallbackText || "Get in Touch";
  } else {
    // Legacy support: first parameter is status string
    status = config;
    currentStatus = null;
    isOwner = false;
    isDisabled = disabled;
    buttonDefaultText = defaultText;
    buttonFallbackText = fallbackText;
  }

  // Priority 1: Check currentStatus for not_available and expired
  if (currentStatus === "not_available") {
    return {
      text: "Not Available",
      className: "bg-orange-100 text-orange-800 border-orange-200 cursor-not-allowed hover:bg-orange-100",
      isDisabled: false,
      preventClick: true,
      shouldRender: true
    };
  }

  if (currentStatus === "expired") {
    return {
      text: "Expired",
      className: "bg-red-100 text-red-800 border-red-200 cursor-not-allowed  hover:bg-red-100",
      isDisabled: false,
      preventClick: true,
      shouldRender: true
    };
  }

  // Priority 2: Check if user is owner
  if (isOwner) {
    return {
      text: "Chat",
      className: "bg-[#EE436B] hover:bg-[#d63a5f] text-white cursor-pointer",
      isDisabled: false,
      preventClick: false,
      is_chat: true,
      shouldRender: true
    };
  }
  if(status === "rejected" || status === "Rejected"){
    return {
      text: "Request Rejected",
      className: "bg-red-100 text-red-800 border-red-200 cursor-not-allowed  hover:bg-red-100",
      isDisabled: false,
      preventClick: true,
      shouldRender: true
    };
  }
  // Priority 3: Check status field for other statuses
  if (status === "Initial" || status === "initial" || status === "initiated" || status === "Initiated") {
    return {
      text: "Waiting for owner response",
      className: "bg-orange-100 text-orange-800 border border-orange-200 cursor-default hover:bg-orange-100",
      isDisabled: false,
      preventClick: true,
      shouldRender: true
    };
  }

  if (status === "Completed" || status === "completed") {
    return {
      text: status,
      className: "bg-green-100 text-green-800 border border-green-200 cursor-default hover:bg-green-100",
      isDisabled: false,
      preventClick: true,
      shouldRender: true
    };
  }

  // For other statuses with values, show "Start chatting"
  if (status) {
    return {
      text: "Start chatting",
      className: "bg-green-500 text-white cursor-default hover:bg-green-500 cursor-pointer",
      isDisabled: false,
      preventClick: true,
      is_chat: true,
      shouldRender: true
    };
  }

  // Default: No status or request not sent
  if (!status && !isDisabled) {
    return {
      text: buttonDefaultText,
      className: "bg-[#EE436B] hover:bg-[#d63a5f] text-white cursor-pointer",
      isDisabled: false,
      preventClick: false,
      shouldRender: true
    };
  }

  // Fallback
  return {
    text: buttonFallbackText,
    className: "bg-[#EE436B] hover:bg-[#d63a5f] text-white cursor-pointer",
    isDisabled: isDisabled,
    preventClick: false,
    shouldRender: true
  };
};