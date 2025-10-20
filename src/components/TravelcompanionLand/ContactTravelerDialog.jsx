"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import { Send, Loader2, MapPin, Search, X } from "lucide-react";
import api from "@/lib/axios";
import { toast } from 'react-toastify';
import { useInterestRequestStore } from "@/store/useInterestRequestStore";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MultiSelect } from "@/components/ui/multi-select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { APIProvider } from "@vis.gl/react-google-maps";

const GOOGLE_MAPS_API_KEY = "AIzaSyCs-LqbJ0Fiag-5WZ8yNNHYMI6FK-F8tnA";

const ContactTravelerDialogInner = ({ open, onOpenChange, companionId, travelerName }) => {
  const { addSentRequest } = useInterestRequestStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Form data state
  const [formData, setFormData] = useState({
    age: "",
    gender: "",
    user_type: "",
    city: "",
    languages_known: []
  });

  // City search state
  const [cityQuery, setCityQuery] = useState("");
  const [citySuggestions, setCitySuggestions] = useState([]);
  const [showCitySuggestions, setShowCitySuggestions] = useState(false);

  // Refs for Google Maps services
  const autocompleteServiceRef = useRef(null);
  const citySearchTimeoutRef = useRef(null);

  // Initialize Google Maps services
  useEffect(() => {
    const initializeServices = () => {
      if (window.google?.maps?.places) {
        if (!autocompleteServiceRef.current) {
          autocompleteServiceRef.current = new google.maps.places.AutocompleteService();
        }
      } else {
        setTimeout(initializeServices, 100);
      }
    };
    initializeServices();
  }, []);

  // Search for cities
  const searchCities = useCallback((query) => {
    if (!query.trim() || !autocompleteServiceRef.current) {
      setCitySuggestions([]);
      setShowCitySuggestions(false);
      return;
    }

    if (!window.google?.maps?.places) {
      return;
    }

    const request = {
      input: query,
      types: ["(cities)"]
    };

    autocompleteServiceRef.current.getPlacePredictions(
      request,
      (predictions, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
          const suggestions = predictions.slice(0, 5).map((prediction) => ({
            place_id: prediction.place_id,
            name: prediction.structured_formatting?.main_text || prediction.description,
            formatted_address: prediction.description
          }));
          setCitySuggestions(suggestions);
          setShowCitySuggestions(true);
        } else {
          setCitySuggestions([]);
          setShowCitySuggestions(false);
        }
      }
    );
  }, []);

  // Handle city search input change
  const handleCitySearchChange = (e) => {
    const value = e.target.value;
    setCityQuery(value);

    if (citySearchTimeoutRef.current) {
      clearTimeout(citySearchTimeoutRef.current);
    }

    citySearchTimeoutRef.current = setTimeout(() => {
      searchCities(value);
    }, 300);
  };

  // Handle city selection
  const handleCitySelect = (citySuggestion) => {
    setFormData({ ...formData, city: citySuggestion.name });
    setCityQuery(citySuggestion.name);
    setShowCitySuggestions(false);
  };

  // Clear city selection
  const clearCitySelection = () => {
    setFormData({ ...formData, city: "" });
    setCityQuery("");
    setCitySuggestions([]);
    setShowCitySuggestions(false);
  };

  // Hide suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest(".city-search-container")) {
        setShowCitySuggestions(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  // Check if all required fields are filled
  const isFormValid = () => {
    return (
      formData.age &&
      formData.gender &&
      formData.user_type &&
      formData.city &&
      formData.languages_known.length > 0
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await api.post(
        "/api/v1/travel-companion/contact",{
          companion_id: companionId,
          age: formData.age,
          gender: formData.gender,
          user_type: formData.user_type,
          city: formData.city,
          languages_known: formData.languages_known
        },
      );
      if (response.status === 200 || response.status === 201) {
        toast.success(
          `Request sent successfully! ${travelerName} will review your request and respond soon. You'll receive a notification once they accept your request.`,
          {
            position: "top-right",
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
          }
        );
        addSentRequest({post_id:companionId,type:"companion",request_id:response.data.data.request_id})
        // Reset form data
        setFormData({
          age: "",
          gender: "",
          user_type: "",
          city: "",
          languages_known: []
        });
        setCityQuery("");
        onOpenChange(false);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = (isOpen) => {
    if (!isLoading && !isOpen) {
      onOpenChange(false);
      setError("");
      // Reset form data
      setFormData({
        age: "",
        gender: "",
        user_type: "",
        city: "",
        languages_known: []
      });
      setCityQuery("");
      setCitySuggestions([]);
      setShowCitySuggestions(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Contact Traveler</DialogTitle>
        </DialogHeader>

        {/* Content */}
        <div className="space-y-4">
          <p className="text-gray-600 mb-4">
            Send a contact request to <span className="font-medium text-gray-900">{travelerName}</span> for this travel companion opportunity.
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <p className="text-blue-800 text-sm">
              <strong>Note:</strong> The traveler will receive your contact request and can choose to accept or decline. You'll be notified of their response.
            </p>
          </div>

          {/* Form Fields */}
          <form className="space-y-4">
            {/* Age Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Age *
              </label>
              <Input
                type="number"
                placeholder="Enter your age"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                min="1"
                max="100"
                className="w-full"
              />
            </div>

            {/* Gender Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Gender *
              </label>
              <Select
                value={formData.gender}
                onValueChange={(value) => setFormData({ ...formData, gender: value })}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* User Type Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                User Type *
              </label>
              <Select
                value={formData.user_type}
                onValueChange={(value) => setFormData({ ...formData, user_type: value })}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select user type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="student">Student</SelectItem>
                  <SelectItem value="working_professional">Working Professional</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* City Search Field */}
            <div className="city-search-container relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                City *
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 z-10" />
                <Input
                  type="text"
                  placeholder="Search for a city..."
                  value={cityQuery}
                  onChange={handleCitySearchChange}
                  onFocus={() => cityQuery && setShowCitySuggestions(true)}
                  className="pl-10 pr-10 w-full"
                  disabled={isLoading}
                />
                {formData.city && (
                  <button
                    type="button"
                    onClick={clearCitySelection}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 h-auto p-1 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* City Suggestions Dropdown */}
              {showCitySuggestions && citySuggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-md shadow-lg z-20 max-h-60 overflow-y-auto mt-1">
                  {citySuggestions.map((suggestion, index) => (
                    <div
                      key={suggestion.place_id || index}
                      className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                      onClick={() => handleCitySelect(suggestion)}
                    >
                      <div className="flex items-start gap-3">
                        <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm text-gray-900 truncate">
                            {suggestion.name}
                          </div>
                          <div className="text-xs text-gray-500 truncate">
                            {suggestion.formatted_address}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Languages Known Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Languages Known *
              </label>
              <MultiSelect
                value={formData.languages_known}
                onChange={(value) => setFormData({ ...formData, languages_known: value })}
                options={[
                  { value: "english", label: "English" },
                  { value: "hindi", label: "Hindi" },
                  { value: "telugu", label: "Telugu" },
                  { value: "tamil", label: "Tamil" },
                  { value: "bengali", label: "Bengali" },
                  { value: "marathi", label: "Marathi" },
                  { value: "gujarati", label: "Gujarati" },
                  { value: "kannada", label: "Kannada" },
                  { value: "malayalam", label: "Malayalam" },
                  { value: "punjabi", label: "Punjabi" },
                  { value: "other", label: "Other" },
                  { value: "no_preference", label: "No Preference" }
                ]}
                placeholder="Select languages..."
                className="w-full"
              />
            </div>
          </form>
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        <DialogFooter className="sm:justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleClose(false)}
            disabled={isLoading}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isLoading || !isFormValid()}
            className="flex-1 bg-[#EE436B] text-white hover:bg-[#d63c61]"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Sending...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Send Request
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// Wrapper component with APIProvider
const ContactTravelerDialog = (props) => {
  return (
    <APIProvider apiKey={GOOGLE_MAPS_API_KEY} libraries={['places']}>
      <ContactTravelerDialogInner {...props} />
    </APIProvider>
  );
};

export default ContactTravelerDialog;