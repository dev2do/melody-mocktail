import React, { useState, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogOverlay,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, Home } from "lucide-react";
import { useAuth } from "@/store/useAuth2Store";
import { propertyService } from "@/api/services/property";
import { transformPropertiesListForCards } from "@/api/utils/transformers";
import RentalCard from "@/components/cards/rental/rental-posting";
import RentalCardSkeleton from "@/components/cards/rental/seeking/rental-seeking-skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { useRouter } from "next/navigation";
import { useInterestRequestStore } from "@/store/useInterestRequestStore";

const SuggestYourPropertyModal = ({
  open,
  onClose,
  seekingId = "",
}) => {
  const { token } = useAuth();
  const router = useRouter();
  const { isPropertySuggestionDisabled, addSentRequest, getPostStatus, fetchSentRequests } = useInterestRequestStore();
  const [properties, setProperties] = useState([]);
  const [selectedProperties, setSelectedProperties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Get the status for the current seekingId
  const status = getPostStatus(seekingId, "seeking");
  

  // Function to get color based on status
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'initiated':
        return 'bg-blue-500';  // Blue for initiated
      case 'accepted':
        return 'bg-green-500';  // Green for accepted
      case 'rejected':
        return 'bg-red-500';  // Red for rejected
      default:
        return 'bg-gray-500';  // Gray for any other status
    }
  };

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await propertyService.getMyProperties(token, "active");
      if (response.status === "success" && response.data) {
        const rawProperties = response.data.properties || [];
        const transformedProperties = transformPropertiesListForCards(rawProperties);
        setProperties(transformedProperties);
      } else {
        throw new Error(response.message || "Failed to fetch properties");
      }
    } catch (error) {
      console.error("Error fetching properties:", error);
      setError("Failed to load your properties. Please try again.");
      setProperties([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (open && token) {
      fetchProperties();
      fetchSentRequests();  // Fetch sent requests to ensure status is available
    }
  }, [open, token, fetchProperties, fetchSentRequests]);

  const handlePropertySelect = (propertyId, isChecked) => {
    setSelectedProperties((prev) => {
      if (isChecked) {
        return [...prev, propertyId];
      } else {
        return prev.filter((id) => id !== propertyId);
      }
    });
  };

  const handleSubmit = async () => {
    if (selectedProperties.length === 0) {
      setError("Please select at least one property to suggest.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await propertyService.suggestProperties(
        seekingId,
        selectedProperties,
        token
      );

      if (response.status === "success") {
        // Add the sent request to the store
        const requestData = {
          request_id: response.data?.request_id || `temp_${Date.now()}`,
          type: "seeking",
          post_id: seekingId,
          post_model: "PropertySeeking",
          post_title: properties.find(p => selectedProperties.includes(p.id))?.title || "Property suggestion",
          property_suggestions: selectedProperties.map(propertyId => ({
            property_id: propertyId,
            time: new Date().toISOString(),
            title: properties.find(p => p.id === propertyId)?.title || ""
          })),
          status: "initiated",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        addSentRequest(requestData);
        
        onClose();
        setSelectedProperties([]);
        // Could add success toast here
      } else {
        throw new Error(response.message || "Failed to suggest properties");
      }
    } catch (error) {
      console.error("Error suggesting properties:", error);
      setError("Failed to suggest properties. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setSelectedProperties([]);
    setError(null);
    onClose();
  };

  const handlePostRental = () => {
    handleClose(); // Close the modal before navigating
    router.push("/user/listings"); // Use Next.js router to push to the page
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogOverlay className="fixed inset-0 z-[70] bg-black/50" />
      <DialogContent className="fixed top-[50%] left-[50%] z-[70] w-full max-w-md sm:max-w-3xl md:max-w-5xl lg:max-w-7xl max-h-[90vh] min-h-[600px] p-0 overflow-hidden flex flex-col translate-x-[-50%] translate-y-[-50%]">
        <DialogHeader className="flex-shrink-0 p-4 pb-2">
          <div className="flex items-center justify-between pb-2 border-b">
            <DialogTitle className="text-xl font-semibold text-gray-900">
              Suggest Your Properties
            </DialogTitle>
            {status && (
              <span className="text-sm font-medium text-gray-600 ml-4">
                Request Status: {status}
              </span>
            )}
          </div>
        </DialogHeader>

        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Error Message */}
          {error && (
            <div className="flex-shrink-0 mx-4 mt-2">
              <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm">
                {error}
              </div>
            </div>
          )}
          
          {/* Content Area with Fixed Height */}
          <div className="flex-1 overflow-hidden flex flex-col min-h-[400px] max-h-[500px] relative">
            {/* Loading State */}
            {loading && (
              <div className="overflow-y-auto flex-1 px-4 animate-fadeIn">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 py-4 min-h-[400px] auto-rows-fr">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <div 
                      key={index} 
                      className="flex justify-center items-stretch animate-fadeIn"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <RentalCardSkeleton size="medium" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {!loading && properties.length === 0 && (
              <div className="flex-1 flex items-center justify-center px-4 animate-fadeIn">
                <div className="text-center py-12 max-w-md">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                    <Home className="h-8 w-8 text-gray-400" />
                  </div>
                  <h3 className="text-gray-800 text-lg font-semibold mb-2">
                    No Active Properties Found
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed mb-4">
                    You need to have active property listings to suggest them.
                    Create a property listing first to get started.
                  </p>
                  <Button
                    onClick={handlePostRental}
                    className="bg-[#EE436B] hover:bg-[#A8324F] text-white shadow-sm transition-all duration-200 transform hover:scale-105"
                  >
                    Post a Rental
                  </Button>
                </div>
              </div>
            )}

            {/* Properties Grid */}
            {!loading && properties.length > 0 && (
              <div className="overflow-y-auto flex-1 px-4 animate-fadeIn">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 py-6 min-h-[400px] auto-rows-fr">
                  {properties.map((property, index) => {
                    const isDisabled = isPropertySuggestionDisabled(property.id, seekingId);
                    return (
                      <div 
                        key={property.id} 
                        className="relative flex justify-center items-stretch animate-slideUp"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <div className="absolute top-2 left-8 z-10">
                          <Checkbox
                            checked={selectedProperties.includes(property.id)}
                            onCheckedChange={(checked) =>
                              !isDisabled && handlePropertySelect(property.id, checked === true)
                            }
                            disabled={isDisabled}
                            className="bg-white/95 border-2 border-gray-300 data-[state=checked]:bg-[#EE436B] data-[state=checked]:border-[#EE436B] h-5 w-5 shadow-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                          />
                        </div>
                        {isDisabled && status && (
                          <div className={`absolute top-2 right-2 z-10 ${getStatusColor(status)} text-white text-xs px-2 py-1 rounded-full`}>
                            {status}
                          </div>
                        )}
                        <div
                          className={` transition-all duration-300 ease-in-out transform ${
                            isDisabled
                              ? "opacity-50 cursor-not-allowed"
                              : selectedProperties.includes(property.id)
                              ? "ring-2 ring-[#EE436B] rounded-lg scale-[1.02] shadow-lg"
                              : "hover:shadow-md hover:rounded-lg hover:scale-[1.01]"
                          }`}
                      >
                        <RentalCard
                          size="medium"
                          images={property.images}
                          title={property.title}
                          distance={property.distance}
                          beds={property.beds}
                          baths={property.baths}
                          area={property.area}
                          price={property.price}
                          propertyType={property.propertyType}
                          rentalType={property.rentalType}
                          // amenities={property.amenities}
                          postedBy={property.postedBy}
                          redirectUrl=""
                          handleMoreDetails={() => {}}
                        />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Footer with Actions */}
          {!loading && properties.length > 0 && (
            <div className="flex-shrink-0 border-t bg-white/95 backdrop-blur-sm animate-fadeIn">
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-600 font-medium">
                    {selectedProperties.length} of {properties.length} selected
                  </span>
                  {selectedProperties.length > 0 && (
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-[#EE436B] rounded-full animate-pulse"></div>
                      <span className="text-xs text-[#EE436B] font-medium">
                        Ready to suggest
                      </span>
                    </div>
                  )}
                  {selectedProperties.length === properties.length && (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                      All selected
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={handleClose}
                    disabled={submitting}
                    size="sm"
                    className="hover:bg-gray-50 transition-colors duration-200"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={submitting || selectedProperties.length === 0}
                    className="bg-[#EE436B] hover:bg-[#A8324F] disabled:bg-gray-300 disabled:text-gray-500 text-white shadow-sm transition-all duration-200 transform hover:scale-105"
                    size="sm"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Suggesting...
                      </>
                    ) : selectedProperties.length === 0 ? (
                      'Select Properties'
                    ) : (
                      `Suggest ${selectedProperties.length} ${selectedProperties.length === 1 ? 'Property' : 'Properties'}`
                    )}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Loading Footer */}
          {loading && (
            <div className="flex-shrink-0 border-t bg-white/95 backdrop-blur-sm animate-fadeIn">
              <div className="flex items-center justify-center px-4 py-3">
                <div className="flex items-center gap-2 text-gray-600">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm">Loading your properties...</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SuggestYourPropertyModal;