import { useState, useEffect, useCallback } from "react";
import { propertyService } from "@/api/services/property";
import { transformPropertyPostingForCard } from "@/api/utils/transformers";
import { toast } from "react-toastify";
import { checkRentalType } from "@/utils/listingConfig";

// Helper function to normalize date format for form compatibility
const normalizeDateForForm = (dateString) => {
  if (!dateString) return "";
  try {
    // If it's already in YYYY-MM-DD format, return as-is
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      return dateString;
    }
    // Otherwise, extract date part from ISO string
    return dateString.split('T')[0];
  } catch {
    return dateString;
  }
};

export const useEditPostData = (id) => {
  const [interestedUsers, setInterestedUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [isTogglingStatus, setIsTogglingStatus] = useState(false);
  const [originalData, setOriginalData] = useState(null);
  const [transformedData, setTransformedData] = useState(null);
  const [tenantQuestions, setTenantQuestions] = useState([]);
  const [pendingVersionData, setPendingVersionData] = useState(null);
  const [activeUpdateRequest, setActiveUpdateRequest] = useState(null);

  const fetchData = useCallback(async () => {
    if (!id) return;
    try {
      const propertyResponse = await propertyService.getPropertyById(id);
      const propertyData = propertyResponse.data.property;

      // Transform the API response for the detail card
      const transformedPropertyData =
        transformPropertyPostingForCard(propertyResponse);
      setTransformedData(transformedPropertyData);

      // Extract tenant questions from API response
      const questions = propertyResponse.data.property.tenant_questions || [];
      setTenantQuestions(questions);

      const normalizedPropertyData = {
        ...propertyData,
        title: propertyData.title || "",
        overview: propertyData.overview || "",
        rent_price: propertyData.rent_price || "",
        available_from_date: normalizeDateForForm(propertyData.available_from_date),
        property_size: propertyData.property_size || "",
        stay_duration: propertyData.stay_duration || "",
        amenities: propertyData.property_amenities || [],
        bills_included: propertyData.bills_included || [],
        preferences: propertyData.preferences || {},
        address: propertyData.address || {},
        latitude: propertyData.latitude || "",
        longitude: propertyData.longitude || "",
        rent_currency: propertyData.rent_currency || "USD",
        rental_type: checkRentalType(propertyData.rental_type),
        property_amenities: propertyData.property_amenities,
        // Normalize dates in room_details array
        room_details: propertyData.room_details?.map(room => ({
          ...room,
          available_from_date: normalizeDateForForm(room.available_from_date)
        })) || [],
      };

      setOriginalData(normalizedPropertyData);

      // Fetch pending update requests to check for under_review changes
      try {
        const updateRequestsResponse = await propertyService.getPostUpdateRequests();
        if (updateRequestsResponse.success && updateRequestsResponse.data.requests) {
          // Find under_review request for this post
          const underReviewRequest = updateRequestsResponse.data.requests.find(
            (request) => request.post_id === id && request.status === "under_review"
          );

          if (underReviewRequest) {
            // Fetch the version data for this request
            const versionResponse = await propertyService.getPostVersion(underReviewRequest.id);
            if (versionResponse.success && versionResponse.data.version_data) {
              setPendingVersionData(versionResponse.data.version_data);
            }
          } else {
            setPendingVersionData(null);
          }
        }
      } catch (error) {
        console.error("Error fetching pending version data:", error);
        // Don't show error toast - this is optional feature
        setPendingVersionData(null);
      }

      // Fetch active update requests
      try {
        const updateRequestResponse = await propertyService.getActiveUpdateRequests(id, 'rental');
        if (updateRequestResponse.success && updateRequestResponse.data.requests?.length > 0) {
          setActiveUpdateRequest(updateRequestResponse.data.requests[0]);
        } else {
          setActiveUpdateRequest(null);
        }
      } catch (error) {
        console.error("Error fetching active update requests:", error);
        setActiveUpdateRequest(null);
      }

      try {
        const interestedResponse = await propertyService.getInterestedUsers(
          id,
          "rental"
        );
        if (interestedResponse.status === "success") {
          // Transform the interest requests data to match our UI structure
          const transformedUsers = interestedResponse.data.map((request) => ({
            id: request.request_id,
            name: request.sender_details.name,
            email: "Coming soon", // Will be updated in API
            phone: "Coming soon", // Will be updated in API
            avatar: null,
            rating: null, // Not available yet
            interested_date: request.createdAt,
            responses: request.response || [],
            status: request.status,
            owner_response: request.status,
            post_title: request.post_title,
            post_type: request.type,
            verification_status: request.sender_details.status,
            property_suggestions: request.property_suggestions || [],
            // Extract occupation from responses if available
            occupation:
              request.response?.find((r) =>
                r.question.includes("student or working")
              )?.answer || "Not specified",
          }));

          setInterestedUsers(transformedUsers);
        }
      } catch (error) {
        console.error("Error fetching interest requests:", error);
        // Fallback to empty array on error
        setInterestedUsers([]);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load property details");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  // Handle user action (accept/reject)
  const handleUserAction = async (userId, action) => {
    try {
      setIsLoadingUsers(true);
      const response = await propertyService.respondToInterestRequest(
        userId,
        action
      );
      if (response.status === "success") {
        toast.success(`Request ${action}ed successfully!`);
        // Refresh interested users list
        await fetchData();
      }
    } catch (error) {
      console.error("Error updating request status:", error);
      toast.error(`Failed to ${action} request`);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  // Update property data
  const updateProperty = async (data) => {
    try {
      const rentalType =
        data.rental_type === "rooms"
          ? data.room_details.length == 1
            ? "single_room"
            : "multiple_rooms"
          : data.rental_type;
      const { ...apiData } = data;
      const response = await propertyService.updateProperty(id, {
        ...apiData,
        rent_duration: data.rent_duration || null,
        preferred_tenant: data.preferred_tenant || null,
        rental_type: rentalType,
      });
      if (response.status == "success") {
        toast.success("Property listing updated successfully!");
        return true;
      } else {
        const errorMsg = response.error || response.message || "Failed to update property listing. Please try again.";
        toast.error(errorMsg);
        return false;
      }
    } catch (error) {
      const errorData = error.response?.data;
      const errorMsg = errorData?.error || errorData?.message || "Failed to update property listing";
      toast.error(errorMsg);
      return false;
    }
  };

  // Update post with only changed fields (diff-based update)
  const updatePostDiff = async (updatedFields) => {
    try {
      const response = await propertyService.updatePostWithDiff(id, updatedFields, 'rental');
      if (response.success === true) {
        // Use the API's message for better context
        toast.success(response.message || "Post updated successfully!");
        // Refresh the data to get the latest version
        await fetchData();
        return true;
      } else {
        // Handle response with success: false
        const errorMsg = response.error || response.message || "Failed to update post. Please try again.";
        toast.error(errorMsg);
        return false;
      }
    } catch (error) {
      // Handle axios error response
      const errorData = error.response?.data;
      const errorMsg = errorData?.error || errorData?.message || "Failed to update post";
      toast.error(errorMsg);
      return false;
    }
  };

  // Republish rejected post
  const republishPost = async () => {
    try {
      const response = await propertyService.republishRejectedPost(
        "rental",
        id
      );
      if (response.status === "success") {
        setOriginalData((prev) => ({ ...prev, ...response.data }));
        toast.success("Property reposted successfully!");
        return { success: true, data: response.data };
      } else {
        const errorMsg = response.error || response.message || "Failed to repost property.";
        toast.error(errorMsg);
        return { success: false };
      }
    } catch (error) {
      console.error("Error reposting property:", error);
      const errorData = error.response?.data;
      const errorMsg = errorData?.error || errorData?.message || "Failed to repost property. Please try again.";
      toast.error(errorMsg);
      return { success: false };
    }
  };

  // Toggle post status (active/inactive/not_available)
  const togglePostStatus = async (reason = null) => {
    try {
      setIsTogglingStatus(true);
      const currentStatus = originalData?.status;
      // If status is active, change to inactive
      // If status is inactive or not_available, change to active
      const newStatus = currentStatus === "active" ? "inactive" : "active";

      const response = await propertyService.togglePostStatus(id, newStatus, 'rental', reason);
      if (response.status === 'success') {
        toast.success(response.message || `Post ${newStatus === "inactive" ? "deactivated" : "activated"} successfully!`);
        // Refresh the data to get the updated status
        await fetchData();
        return true;
      } else {
        const errorMsg = response.error || response.message || "Failed to update post status.";
        toast.error(errorMsg);
        return false;
      }
    } catch (error) {
      console.error("Error toggling post status:", error);
      const errorData = error.response?.data;
      const errorMsg = errorData?.error || errorData?.message || "Failed to update post status. Please try again.";
      toast.error(errorMsg);
      return false;
    } finally {
      setIsTogglingStatus(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    // Data
    originalData,
    transformedData,
    interestedUsers,
    tenantQuestions,
    pendingVersionData,
    activeUpdateRequest,

    // Loading states
    isLoading,
    isLoadingUsers,
    isTogglingStatus,

    // Actions
    refetchData: fetchData,
    handleUserAction,
    updateProperty,
    updatePostDiff,
    republishPost,
    togglePostStatus,
  };
};