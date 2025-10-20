import { useState, useEffect, useCallback } from "react";
import { propertyService } from "@/api/services/property";
import { transformPropertySeekingForCard } from "@/api/utils/transformers";
import { toast } from "react-toastify";

export const usePropertySeekingData = (id) => {
  const [interestedUsers, setInterestedUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [isTogglingStatus, setIsTogglingStatus] = useState(false);
  const [originalData, setOriginalData] = useState(null);
  const [transformedData, setTransformedData] = useState(null);
  const [pendingVersionData, setPendingVersionData] = useState(null);
  const [activeUpdateRequest, setActiveUpdateRequest] = useState(null);

  const fetchData = useCallback(async () => {
    if (!id) return;
    try {
      const response = await propertyService.getPropertySeekingByIdDirect(id);

      if (response.data && response.data.propertySeeking) {
        const propertyData = response.data.propertySeeking;

        // Transform the API response for the detail card
        const transformedPropertySeekingData = transformPropertySeekingForCard(response);
        setTransformedData(transformedPropertySeekingData);

        const normalizedPropertyData = {
          ...propertyData, // Preserve all fields from API response
          // Override only fields that need transformation
          seeking_type: Array.isArray(propertyData.seeking_type)
            ? propertyData.seeking_type
            : (propertyData.seeking_type ? [propertyData.seeking_type] : []),
          property_type: Array.isArray(propertyData.property_type)
            ? propertyData.property_type
            : (propertyData.property_type ? [propertyData.property_type] : []),
          preferred_location: propertyData.preferred_location || {
            city: '',
            locations: []
          },
          preferred_move_in_date: propertyData.preferred_move_in_date
            ? (() => {
              try {
                const date = new Date(propertyData.preferred_move_in_date);
                return isNaN(date.getTime()) ? '' : date.toISOString().split('T')[0];
              } catch {
                console.warn('Invalid date format for preferred_move_in_date:', propertyData.preferred_move_in_date);
                return '';
              }
            })()
            : '',
          // Add derived field while preserving original room_type
          is_shared: propertyData.room_type == "shared_room" ? 'yes' : 'no',
        };

        setOriginalData(normalizedPropertyData);

        // Fetch active update requests
        try {
          const updateRequestResponse = await propertyService.getActiveUpdateRequests(id, 'seeking');
          if (updateRequestResponse.success && updateRequestResponse.data.requests?.length > 0) {
            setActiveUpdateRequest(updateRequestResponse.data.requests[0]);
          } else {
            setActiveUpdateRequest(null);
          }
        } catch (error) {
          console.error("Error fetching active update requests:", error);
          setActiveUpdateRequest(null);
        }

        // Fetch pending version data for under_review updates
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

        // Fetch interested users
        try {
          const interestedResponse = await propertyService.getInterestedUsers(id, 'seeking');
          if (interestedResponse.status === 'success') {
            const transformedUsers = interestedResponse.data.map((request) => ({
              id: request.request_id,
              name: request.sender_details.name,
              email: 'Coming soon',
              phone: 'Coming soon',
              avatar: null,
              rating: null,
              interested_date: request.createdAt,
              responses: request.response || [],
              status: request.status,
              owner_response: request.status === 'initiated' ? 'pending' :
              request.status === 'accepted' ? 'accepted' :
                request.status === 'rejected' ? 'rejected' : 'pending',
              post_title: request.post_title,
              post_type: request.type,
              verification_status: request.sender_details.status,
              property_suggestions: request.property_suggestions || [],
              occupation: request.response?.find(r => 
                r.question.includes('student or working'))?.answer || 'Not specified'
            }));

            setInterestedUsers(transformedUsers);
          }
        } catch (error) {
          console.error('Error fetching interested users:', error);
          setInterestedUsers([]);
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load property seeking details');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  // Handle user action (accept/reject)
  const handleUserAction = async (userId, action) => {
    try {
      setIsLoadingUsers(true);
      const response = await propertyService.respondToInterestRequest(userId, action);
      if (response.status === "success") {
        toast.success(`Request ${action}ed successfully!`);
        await fetchData();
      }
    } catch (error) {
      console.error("Error updating request status:", error);
      toast.error(`Failed to ${action} request`);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  // Update property seeking data
  const updatePropertySeeking = async (data) => {
    try {
      const submitData = { 
        ...data, 
        rent_budget: +data.rent_budget, 
        room_type: data.is_shared === 'yes' ? 'shared_room' : 'single_room' 
      };
      delete submitData.is_shared;
      
      if (data.is_shared === "no") {
        submitData.preferred_gender = null;
      }

      const response = await propertyService.updatePropertySeeking(id, submitData);
      if (response.status === 'success') {
        toast.success('Property seeking updated successfully!');
        return true;
      } else {
        toast.error('Failed to update property seeking. Please try again.');
        return false;
      }
    } catch (error) {
      toast.error(
        error.response?.data.message || 'Failed to update property seeking'
      );
      return false;
    }
  };

  // Update post with only changed fields (diff-based update)
  const updatePropertySeekingDiff = async (updatedFields) => {
    try {
      const response = await propertyService.updatePostWithDiff(id, updatedFields, 'seeking');
      if (response.success === true) {
        toast.success(response.message || "Property seeking updated successfully!");
        await fetchData();
        return true;
      } else {
        const errorMsg = response.error || response.message || "Failed to update. Please try again.";
        toast.error(errorMsg);
        return false;
      }
    } catch (error) {
      const errorData = error.response?.data;
      const errorMsg = errorData?.error || errorData?.message || "Failed to update";
      toast.error(errorMsg);
      return false;
    }
  };

  // Republish rejected post
  const republishPost = async () => {
    try {
      const response = await propertyService.republishRejectedPost("seeking", id);
      if (response.status === "success") {
        setOriginalData((prev) => ({ ...prev, ...response.data }));
        toast.success("Property seeking reposted successfully!");
        return { success: true, data: response.data };
      } else {
        const errorMsg = response.error || response.message || "Failed to repost property seeking.";
        toast.error(errorMsg);
        return { success: false };
      }
    } catch (error) {
      console.error("Error reposting property seeking:", error);
      const errorData = error.response?.data;
      const errorMsg = errorData?.error || errorData?.message || "Failed to repost property seeking. Please try again.";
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

      const response = await propertyService.togglePostStatus(id, newStatus, 'seeking', reason);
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
    pendingVersionData,
    activeUpdateRequest,

    // Loading states
    isLoading,
    isLoadingUsers,
    isTogglingStatus,

    // Actions
    refetchData: fetchData,
    handleUserAction,
    updatePropertySeeking,
    updatePropertySeekingDiff,
    republishPost,
    togglePostStatus,
  };
};