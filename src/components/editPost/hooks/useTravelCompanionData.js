import { useState, useEffect, useCallback } from "react";
import { travelCompanionService } from "@/api/services/travelCompanion";
import { propertyService } from "@/api/services/property";
import { transformTravelCompanionSeekingForCard } from "@/api/utils/transformers";
import { toast } from "react-toastify";

export const useTravelCompanionData = (id) => {
  const [interestedUsers, setInterestedUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [isTogglingStatus, setIsTogglingStatus] = useState(false);
  const [originalData, setOriginalData] = useState(null);
  const [transformedData, setTransformedData] = useState(null);
  const [pendingVersionData, setPendingVersionData] = useState(null);
  const [activeUpdateRequest, setActiveUpdateRequest] = useState(null);

  // Helper function to merge date and time into datetime for form
  const mergeDateTimeForForm = (date, time) => {
    if (!date) return null;

    // Extract just the date part if date is an ISO string
    let dateString = date;
    if (date.includes('T')) {
      dateString = date.split('T')[0]; // Extract YYYY-MM-DD from ISO string
    }

    // If time is not provided, default to 00:00:00
    const timeToUse = time || '00:00:00';

    // Combine date and time into ISO string
    const datetime = new Date(`${dateString}T${timeToUse}`);
    return datetime.toISOString();
  };

  const fetchData = useCallback(async () => {
    if (!id) return;
    
    try {
      const response = await travelCompanionService.getTravelCompanionDetail(id);
      console.log('API Response:', response);
      const travelData = response.data.travelCompanion || {};

      // Transform from and to data - merge date and time into datetime
      if (travelData.from) {
        if (travelData.from.date) {
          travelData.from.datetime = mergeDateTimeForForm(travelData.from.date, travelData.from.time);
        }
      }

      if (travelData.to) {
        if (travelData.to.date) {
          travelData.to.datetime = mergeDateTimeForForm(travelData.to.date, travelData.to.time);
        }
      }

      // Ensure companion_preferences object exists
      if (!travelData.companion_preferences) {
        travelData.companion_preferences = {
          share_luggage: false,
          elderly_assistance: false,
          general_companionship: false,
          checkin_transit_help: false,
          preferred_age_group: '',
          preferred_gender: '',
          notes: ''
        };
      }

      console.log('Travel Data with datetime merged:', travelData);

      // Transform the data for the detail card
      const transformedTravelCompanionData = transformTravelCompanionSeekingForCard(travelData);
      setTransformedData(transformedTravelCompanionData);

      setOriginalData(travelData);

      // Fetch active update requests
      try {
        const updateRequestResponse = await propertyService.getActiveUpdateRequests(id, 'companion');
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
        const response = await travelCompanionService.getInterestedUsers(id, 'companion');

        if (response.status === 'success') {
          // Transform the interest requests data to match InterestedUsersCard structure
          const transformedUsers = response.data.map((request) => ({
            id: request.request_id,
            name: request.sender_details.name,
            email: request.sender_details.email,
            phone: request.sender_details.phone,
            avatar: request.sender_details.avatar || null,
            rating: request.sender_details.rating || null,
            interested_date: request.createdAt,
            responses: request.response || [],
            status: request.status,
            // Map API status to expected owner_response format
            owner_response: request.status === 'initiated' ? 'initiated' :
              request.status === 'accepted' ? 'accepted' :
                request.status === 'rejected' ? 'rejected' : 'pending',
            post_title: request.post_title,
            post_type: request.type,
            verification_status: request.sender_details.status,
            // Map companion_sender_details from API response
            companion_sender_details: request.companion_sender_details || null,
            // Extract occupation from responses only if companion_sender_details is not available
            occupation: !request.companion_sender_details ?
              (request.response?.find(r =>
                r.question && (
                  r.question.includes('student or working') ||
                  r.question.includes('occupation') ||
                  r.question.includes('profession')
                )
              )?.answer || 'Not specified') : undefined,
            // Additional travel companion specific data
            travel_preferences: request.travel_preferences || {},
            companion_type: request.companion_type || 'general',
            // Original request data for debugging
            original_status: request.status
          }));

          setInterestedUsers(transformedUsers);
          console.log('Raw API Response:', response.data);
          console.log('Transformed Users:', transformedUsers);
          console.log('First user owner_response:', transformedUsers[0]?.owner_response);
        }
      } catch (error) {
        console.error('Error fetching interested users:', error);
        setInterestedUsers([]);
      }

    } catch (error) {
      console.error('Error fetching travel companion data:', error);
      console.error('Error details:', error.response?.data);

      if (error.response?.status === 404) {
        toast.error('Travel companion not found');
      } else if (error.response?.status === 401) {
        toast.error('Unauthorized access');
      } else {
        toast.error('Failed to load travel companion details');
      }
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  // Handle accept/reject actions for interested users
  const handleUserAction = async (requestId, action) => {
    try {
      setIsLoadingUsers(true);
      const response = await travelCompanionService.respondToRequest(requestId, action);

      if (response.status === 'success') {
        toast.success(`Companion request ${action}ed successfully!`);
        // Refresh the interested users list
        await fetchData();
      }
    } catch (error) {
      console.error(`Error ${action}ing user:`, error);
      toast.error(`Failed to ${action} companion request`);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  // Helper function to split datetime into date and time for API
  const splitDateTimeForAPI = (datetime) => {
    if (!datetime) return { date: '', time: '' };

    const dateObj = new Date(datetime);
    const date = dateObj.toISOString().split('T')[0]; // YYYY-MM-DD
    const time = dateObj.toTimeString().split(' ')[0]; // HH:mm:ss

    return { date, time };
  };

  // Update travel companion data
  const updateTravelCompanion = async (data) => {
    try {
      // Transform from and to data - split datetime into date and time
      const transformedFrom = { ...data.from };
      const transformedTo = { ...data.to };

      // Handle from datetime
      if (data.from?.datetime) {
        const { date, time } = splitDateTimeForAPI(data.from.datetime);
        transformedFrom.date = date;
        transformedFrom.time = time;
        delete transformedFrom.datetime; // Remove datetime field for API
      }

      // Handle to datetime  
      if (data.to?.datetime) {
        const { date, time } = splitDateTimeForAPI(data.to.datetime);
        transformedTo.date = date;
        transformedTo.time = time;
        delete transformedTo.datetime; // Remove datetime field for API
      }

      const updateData = {
        travelcompanion_name: data.travelcompanion_name,
        passenger_name: data.passenger_name,
        age: data.age,
        gender: data.gender,
        is_ticket_booked: data.is_ticket_booked,
        from: {
          city: transformedFrom?.city,
          airport_code: transformedFrom?.airport_code,
          airport_name: transformedFrom?.airport_name,
          date: transformedFrom?.date,
          time: transformedFrom?.time,
          flexible_date: data.is_ticket_booked ? false : transformedFrom?.flexible_date
        },
        to: {
          city: transformedTo?.city,
          airport_code: transformedTo?.airport_code,
          airport_name: transformedTo?.airport_name,
          date: transformedTo?.date,
          time: transformedTo?.time,
          flexible_date: data.is_ticket_booked ? false : transformedTo?.flexible_date
        },
        flexible_airline: data.flexible_airline,
        airline_name: data.airline_name || '',
        languages_known: data.languages_known || [],
        companion_preferences: {
          share_luggage: data.companion_preferences?.share_luggage,
          elderly_assistance: data.companion_preferences?.elderly_assistance,
          general_companionship: data.companion_preferences?.general_companionship,
          checkin_transit_help: data.companion_preferences?.checkin_transit_help,
          preferred_age_group: data.companion_preferences?.preferred_age_group,
          preferred_gender: data.companion_preferences?.preferred_gender,
          notes: data.companion_preferences?.notes
        }
      };

      console.log('Sending to API:', updateData);
      const response = await travelCompanionService.updateTravelCompanion(id, updateData);
      
      if (response.status === 'success') {
        toast.success('Travel companion updated successfully!');
        return true;
      } else {
        toast.error('Failed to update travel companion. Please try again.');
        return false;
      }
    } catch (error) {
      console.error('Error updating travel companion:', error);
      toast.error(
        error.response?.data?.message || 'Failed to update travel companion'
      );
      return false;
    }
  };

  // Update post with only changed fields (diff-based update)
  const updateTravelCompanionDiff = async (updatedFields) => {
    try {
      const response = await propertyService.updatePostWithDiff(id, updatedFields, 'companion');
      if (response.success === true) {
        toast.success(response.message || "Travel companion updated successfully!");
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

  // Publish travel companion
  const publishTravelCompanion = async (data) => {
    try {
      // First update the travel companion data
      const updateSuccess = await updateTravelCompanion(data);
      if (!updateSuccess) {
        return { success: false };
      }

      // Then publish the travel companion
      const response = await travelCompanionService.publishTravelCompanion({
        travelCompanion_id: id,
        use_credits_for_posting: true,
        use_credits_for_boost: false
      });

      if (response.status === 'success') {
        setOriginalData(prev => ({ ...prev, status: 'published' }));
        toast.success('Travel companion published successfully!');
        return { success: true, data: response.data };
      } else {
        const errorMsg = response.error || response.message || 'Failed to publish travel companion.';
        toast.error(errorMsg);
        return { success: false };
      }
    } catch (error) {
      console.error('Error publishing travel companion:', error);
      const errorData = error.response?.data;
      const errorMsg = errorData?.error || errorData?.message || 'Failed to publish travel companion';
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

      const response = await propertyService.togglePostStatus(id, newStatus, 'companion', reason);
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
    updateTravelCompanion,
    updateTravelCompanionDiff,
    publishTravelCompanion,
    togglePostStatus,
  };
};