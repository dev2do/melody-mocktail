/**
 * Configuration for listing status filter tabs
 * Used across different listing types (property, seeking, companion, etc.)
 */

export const statusTabs = [
  { label: "All", color: "text-rose-500", border: "border-rose-500" },
  { label: "Active", color: "text-green-600" },
  { label: "Draft", color: "text-gray-600" },
  { label: "Expired", color: "text-red-500" },
  { label: "Under review", color: "text-yellow-500" },
  { label: "Disabled", color: "text-gray-500" },
  { label: "Rejected", color: "text-red-500" },
  { label: "In Active", color: "text-red-500" },
];

/**
 * Map status tab label to API status parameter
 * @param {string} label - Status tab label
 * @returns {string} API status parameter (empty string for "All")
 */
export const getStatusParam = (label) => {
  if (label === "All") return ""; // Don't pass "all" to API
  if (label === "Under review") return "under_review";
  if (label === "In Active") return "not_available";
  return label.toLowerCase();
};

/**
 * Map status tab label to URL status parameter
 * @param {string} label - Status tab label
 * @returns {string} URL status parameter (includes "all")
 */
export const getUrlStatusParam = (label) => {
  if (label === "All") return "all"; // Include "all" in URL
  if (label === "Under review") return "under_review";
  if (label === "In Active") return "not_available";
  return label.toLowerCase();
};

/**
 * Get count for specific status tab from status counts object
 * @param {string} label - Status tab label
 * @param {Object} statusCounts - Status counts object from API
 * @returns {number} Status count
 */
export const getStatusCount = (label, statusCounts = {}) => {
  switch (label) {
    case "All":
      return statusCounts.all || 0;
    case "Draft":
      return statusCounts.draft || 0;
    case "Active":
      return statusCounts.active || 0;
    case "Expired":
      return statusCounts.expired || 0;
    case "Under review":
      return statusCounts.under_review || 0;
    case "Disabled":
      return statusCounts.disabled || 0;
    case "Rejected":
      return statusCounts.rejected || 0;
    case "In Active":
      return statusCounts.not_available || 0;
    default:
      return 0;
  }
};
export const checkRentalType = (type) => {
    if (["multiple_rooms", "single_room"].includes(type)) {
      return "rooms";
    } else {
      return type;
    }
  };