"use client";

import React, { useState, useEffect } from "react"; // Added useEffect for scroll lock
import { createPortal } from "react-dom"; // Built-in React: For portal to <body>
import { 
  X, 
  User, 
  Building2, 
  Mail, 
  Phone, 
  Globe, 
  AlertCircle,
  FileText,
  Instagram,
  Youtube,
  PenLine,
  Info,
  Check,
} from "lucide-react";
import api from "@/lib/axios";

// Common style classes matching OtherDetailsForm styles
const formStyles = {
  input: (hasError) => `w-full pl-10 pr-20 h-10 text-base border rounded-md transition-colors outline-none ${
    hasError ? 'border-red-500' : 'border-gray-300'
  } focus:ring-[#EE436B] focus:border-[#EE436B] bg-white`,
  
  textarea: (hasError) => `w-full pl-10 pr-3 py-2 text-base border rounded-md transition-colors outline-none resize-none ${
    hasError ? 'border-red-500' : 'border-gray-300'
  } focus:ring-[#EE436B] focus:border-[#EE436B] bg-white`,

  iconContainer: "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400",

  checkboxGroup: (hasError) => `space-y-2 p-3 rounded-md ${
    hasError ? 'border border-red-500 bg-red-50' : 'border border-gray-300 bg-white'
  }`,

  checkboxItem: (isSelected) => `flex items-center space-x-2 cursor-pointer p-2 rounded-md hover:bg-gray-50 relative`,

  checkboxInput: `appearance-none h-5 w-5 border-2 border-gray-400 rounded-md bg-white checked:bg-[#EE436B] checked:border-transparent transition-colors cursor-pointer`,

  checkIcon: `absolute w-3.5 h-3.5 text-white pointer-events-none`,
};

// Helper components to make JSX cleaner
const ValidationMessage = ({ error, success, count }) => {
  if (error) {
    return (
      <p className="mt-1 text-red-600 text-sm font-medium flex items-center">
        <AlertCircle className="w-4 h-4 mr-1" /> {error}
      </p>
    );
  }
  
  if (success && count > 0) {
    return (
      <p className="mt-1 text-green-600 text-sm font-medium flex items-center">
        <span className="w-4 h-4 mr-1 text-green-500 font-bold select-none">✓</span> {count} option{count > 1 ? 's' : ''} selected
      </p>
    );
  }
  
  return null;
};

const AdvertisePopup = ({ isOpen, onClose }) => {
  // Form state
  const [formData, setFormData] = useState({
    fullName: "",
    companyName: "",
    email: "",
    phone: "",
    website: "",
    lookingFor: [], 
    adTypes: [],
    socialPlatforms: [],
    adDescription: ""
  });

  // Validation state
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [apiError, setApiError] = useState(null);

  // Prevent background scroll when open (reinforces Navbar's lock)
  useEffect(() => {
    if (isOpen) {
      document.body.classList.add("overflow-hidden"); // Lock body
    } else {
      document.body.classList.remove("overflow-hidden"); // Unlock
    }

    // Cleanup on unmount
    return () => {
      document.body.classList.remove("overflow-hidden");
    };
  }, [isOpen]);

  // Handle input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  // Universal checkbox handler for any checkbox group
  const handleCheckboxChange = (field, value) => {
    setFormData(prev => {
      const currentValues = prev[field];
      const updatedValues = currentValues.includes(value)
        ? currentValues.filter(item => item !== value)
        : [...currentValues, value];
        
      return { ...prev, [field]: updatedValues };
    });
    
    // Clear error for the field when user makes a selection
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: null
      }));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};
    const requiredFields = {
      fullName: "We need your first name to proceed.",
      companyName: "Company name is required",
      adDescription: "Please provide a description of your requirements"
    };
    
    // Check required text fields
    Object.entries(requiredFields).forEach(([field, message]) => {
      if (!formData[field].trim()) newErrors[field] = message;
    });
    
    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = "Valid email address is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Hmm, that doesn’t look like a valid email address. Could you try again?";
    }
    
    // Phone validation
    if (!formData.phone.trim()) {
      newErrors.phone = "Valid We need your phone number to complete this step.";
    } else if (!/^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/.test(formData.phone)) {
      newErrors.phone = "Hmm, that doesn’t look like a valid phone number. Could you try again?";
    }
    
    // Check required checkbox groups
    if (formData.lookingFor.length === 0) {
      newErrors.lookingFor = "Please select at least one option";
    }
    
    if (formData.adTypes.length === 0) {
      newErrors.adTypes = "Please select at least one ad type";
    }
    
    // If social media is selected, require at least one platform
    if (formData.adTypes.includes('social-media') && formData.socialPlatforms.length === 0) {
      newErrors.socialPlatforms = "Please select at least one social media platform";
    }
    
    return newErrors;
  };

  // Convert form values to API format
  const prepareApiData = () => {
    // Map our form values to the API's expected format
    const lookingForMapped = formData.lookingFor.map(item => {
      // Convert to snake_case format expected by API
      switch (item) {
        case 'brand-awareness': return 'brand_awareness';
        case 'lead-generation': return 'lead_generation';
        case 'product-launch': return 'product_launch';
        case 'event-promotion': return 'event_promotion';
        case 'others': return 'others';
        default: return item;
      }
    });

    const adTypesMapped = formData.adTypes.map(item => {
      // Convert to snake_case format expected by API
      switch (item) {
        case 'banner-ads': return 'banner_ads';
        case 'sponsored-content': return 'sponsored_content';
        case 'social-media': return 'social_media_promotions';
        default: return item;
      }
    });

    // For social platforms, only add if they were selected
    if (formData.socialPlatforms.length > 0 && formData.adTypes.includes('social-media')) {
      formData.socialPlatforms.forEach(platform => {
        adTypesMapped.push(`${platform}_promotion`);
      });
    }

    return {
      fullName: formData.fullName,
      companyName: formData.companyName,
      email: formData.email,
      phone: formData.phone,
      websiteOrSocialLinks: formData.website || "", // Use empty string if not provided
      description: formData.adDescription,
      lookingFor: lookingForMapped,
      adTypeInterestedIn: adTypesMapped
    };
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError(null);
    
    const formErrors = validateForm();
    
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Prepare data for API
      const apiData = prepareApiData();
      
      // Call the API
      const response = await api.post('/api/v1/advertisements/submit', apiData, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = response.data;

      if (response.status !== 200 && response.status !== 201) {
        throw new Error(data.message || 'Failed to submit advertisement request');
      }
      
      setIsSubmitting(false);
      setSubmitSuccess(true);
      
      // Reset form after success
      setTimeout(() => {
        setSubmitSuccess(false);
        setFormData({
          fullName: "",
          companyName: "",
          email: "",
          phone: "",
          website: "",
          lookingFor: [],
          adTypes: [],
          socialPlatforms: [],
          adDescription: ""
        });
        onClose();
      }, 2000);
      
    } catch (error) {
      setIsSubmitting(false);
      const errorMsg = error.response?.data?.message || error.message || 'Failed to submit advertisement request. Please try again.';
      setApiError(errorMsg);
    }
  };

  if (!isOpen) return null;

  // Modal content to be portaled
  const modalContent = (
    <>
      {/* Backdrop with blur effect - Closes on click */}
      <div 
        className="fixed inset-0 bg-primary/30 backdrop-blur-sm z-[9998]"
        onClick={onClose} // <-- UPDATED: Close on backdrop click
      />
      
      {/* Modal container - Fixed centering */}
      <div 
        className="fixed inset-0 flex items-center justify-center z-[9999] px-4 h-screen" // <-- FIXED: h-screen (was h-min-screen), viewport-relative
        onClick={onClose} // Close on container click (outside content)
      >
        <div 
          className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[70vh] overflow-y-auto scrollbar-thin relative" // <-- UPDATED: Added relative for better stacking
          onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside content
          style={{ 
            scrollbarWidth: 'thin', 
            msOverflowStyle: 'none',
            scrollbarColor: 'rgba(203, 213, 225, 0.5) transparent' 
          }}
        >
          {submitSuccess ? (
            <div className="p-5 text-center">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">Thank You!</h2>
              <p className="text-sm text-gray-600">Your advertising request has been submitted successfully. We'll get back to you soon!</p>
            </div>
          ) : apiError ? (
            <div className="p-5 text-center">
              <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-3">
                <Info className="h-8 w-8 text-red-500" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">Submission Error</h2>
              <p className="text-sm text-red-600 mb-4">{apiError}</p>
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => setApiError(null)}
                  className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                >
                  Try Again
                </button>
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-sm bg-[#EE436B] text-white rounded-md hover:bg-[#d63960]"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="border-b-2 px-6 py-4 rounded-t-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">Advertise With Us</h2>
                    <p className="text-xs text-gray-600">Partner with MelodyMocktail to reach your target audience</p>
                  </div>
                  <button
                    onClick={onClose}
                    className="p-1.5 hover:bg-white/80 rounded-full transition-colors"
                    aria-label="Close"
                  >
                    <div className="w-12 h-12 bg-gray-200 flex items-center justify-center rounded-full cursor-pointer">
                      <X size={18} />
                    </div>
                  </button>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {/* Contact Information Section */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center">
                    <User className="h-5 w-5 mr-2 text-[#EE436B]" />
                    Contact Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Full Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Full Name *
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleInputChange}
                          className={formStyles.input(errors.fullName)}
                          placeholder="Enter your full name"
                        />
                        <User className={formStyles.iconContainer} />
                      </div>
                      <ValidationMessage error={errors.fullName} />
                    </div>

                    {/* Company Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Company Name *
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          name="companyName"
                          value={formData.companyName}
                          onChange={handleInputChange}
                          className={formStyles.input(errors.companyName)}
                          placeholder="Company Inc."
                        />
                        <Building2 className={formStyles.iconContainer} />
                      </div>
                      <ValidationMessage error={errors.companyName} />
                    </div>

                    {/* Email Address */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email Address *
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          className={formStyles.input(errors.email)}
                          placeholder="email@example.com"
                        />
                        <Mail className={formStyles.iconContainer} />
                      </div>
                      <ValidationMessage error={errors.email} />
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Phone *
                      </label>
                      <div className="relative">
                        <input
                                                    type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          className={formStyles.input(errors.phone)}
                          placeholder="(123) 456-7890"
                        />
                        <Phone className={formStyles.iconContainer} />
                      </div>
                      <ValidationMessage error={errors.phone} />
                    </div>

                    {/* Website / Social Media (Optional) */}
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Website / Social Media Links <span className="text-gray-400 text-xs">(Optional)</span>
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          name="website"
                          value={formData.website}
                          onChange={handleInputChange}
                          className={formStyles.input(false)}
                          placeholder="https://yourwebsite.com"
                        />
                        <Globe className={formStyles.iconContainer} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Ad Requirements Section */}
                <div className="pt-4 border-t border-gray-200">
                  <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                    <FileText className="h-5 w-5 mr-2 text-[#EE436B]" />
                    Ad Requirements
                  </h3>

                  {/* Looking For (Multi-selectable) */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      What are you looking for? * <span className="text-xs text-gray-500">(Select one or more)</span>
                    </label>
                    <div className={formStyles.checkboxGroup(errors.lookingFor)}>
                      {/* Brand Awareness */}
                      <label className={formStyles.checkboxItem(formData.lookingFor.includes('brand-awareness'))}>
                        <div className="relative flex items-center justify-center">
                          <input
                            type="checkbox"
                            checked={formData.lookingFor.includes('brand-awareness')}
                            onChange={() => handleCheckboxChange('lookingFor', 'brand-awareness')}
                            className={formStyles.checkboxInput}
                          />
                          <Check className={formStyles.checkIcon} style={{opacity: formData.lookingFor.includes('brand-awareness') ? 1 : 0}} />
                        </div>
                        <span className="text-sm select-none">Brand Awareness</span>
                      </label>
                      
                      {/* Lead Generation */}
                      <label className={formStyles.checkboxItem(formData.lookingFor.includes('lead-generation'))}>
                        <div className="relative flex items-center justify-center">
                          <input
                            type="checkbox"
                            checked={formData.lookingFor.includes('lead-generation')}
                            onChange={() => handleCheckboxChange('lookingFor', 'lead-generation')}
                            className={formStyles.checkboxInput}
                          />
                          <Check className={formStyles.checkIcon} style={{opacity: formData.lookingFor.includes('lead-generation') ? 1 : 0}} />
                        </div>
                        <span className="text-sm select-none">Lead Generation</span>
                      </label>
                      
                      {/* Product Launch */}
                      <label className={formStyles.checkboxItem(formData.lookingFor.includes('product-launch'))}>
                        <div className="relative flex items-center justify-center">
                          <input
                            type="checkbox"
                            checked={formData.lookingFor.includes('product-launch')}
                            onChange={() => handleCheckboxChange('lookingFor', 'product-launch')}
                            className={formStyles.checkboxInput}
                          />
                          <Check className={formStyles.checkIcon} style={{opacity: formData.lookingFor.includes('product-launch') ? 1 : 0}} />
                        </div>
                        <span className="text-sm select-none">Product Launch</span>
                      </label>
                      
                      {/* Event Promotion */}
                      <label className={formStyles.checkboxItem(formData.lookingFor.includes('event-promotion'))}>
                        <div className="relative flex items-center justify-center">
                          <input
                            type="checkbox"
                            checked={formData.lookingFor.includes('event-promotion')}
                            onChange={() => handleCheckboxChange('lookingFor', 'event-promotion')}
                            className={formStyles.checkboxInput}
                          />
                          <Check className={formStyles.checkIcon} style={{opacity: formData.lookingFor.includes('event-promotion') ? 1 : 0}} />
                        </div>
                        <span className="text-sm select-none">Event Promotion</span>
                      </label>
                      
                      {/* Others */}
                      <label className={formStyles.checkboxItem(formData.lookingFor.includes('others'))}>
                        <div className="relative flex items-center justify-center">
                          <input
                            type="checkbox"
                            checked={formData.lookingFor.includes('others')}
                            onChange={() => handleCheckboxChange('lookingFor', 'others')}
                            className={formStyles.checkboxInput}
                          />
                          <Check className={formStyles.checkIcon} style={{opacity: formData.lookingFor.includes('others') ? 1 : 0}} />
                        </div>
                        <span className="text-sm select-none">Others</span>
                      </label>
                    </div>
                    <ValidationMessage 
                      error={errors.lookingFor}
                      success={!errors.lookingFor}
                      count={formData.lookingFor.length}
                    />
                  </div>

                  {/* Ad Types (Multi-selectable) */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Ad Types Interested In * <span className="text-xs text-gray-500">(Select one or more)</span>
                    </label>
                    
                    <div className={formStyles.checkboxGroup(errors.adTypes)}>
                      {/* Banner Ads */}
                      <label className={formStyles.checkboxItem(formData.adTypes.includes('banner-ads'))}>
                        <div className="relative flex items-center justify-center">
                          <input
                            type="checkbox"
                            checked={formData.adTypes.includes('banner-ads')}
                            onChange={() => handleCheckboxChange('adTypes', 'banner-ads')}
                            className={formStyles.checkboxInput}
                          />
                          <Check className={formStyles.checkIcon} style={{opacity: formData.adTypes.includes('banner-ads') ? 1 : 0}} />
                        </div>
                        <span className="text-sm select-none">Banner Ads (website)</span>
                      </label>
                      
                      {/* Sponsored Content */}
                      <label className={formStyles.checkboxItem(formData.adTypes.includes('sponsored-content'))}>
                        <div className="relative flex items-center justify-center">
                          <input
                            type="checkbox"
                            checked={formData.adTypes.includes('sponsored-content')}
                            onChange={() => handleCheckboxChange('adTypes', 'sponsored-content')}
                            className={formStyles.checkboxInput}
                          />
                          <Check className={formStyles.checkIcon} style={{opacity: formData.adTypes.includes('sponsored-content') ? 1 : 0}} />
                        </div>
                        <span className="text-sm select-none">Sponsored Content / Blogs</span>
                      </label>
                      
                      {/* Social Media */}
                      <div>
                        <label className={formStyles.checkboxItem(formData.adTypes.includes('social-media'))}>
                          <div className="relative flex items-center justify-center">
                            <input
                              type="checkbox"
                              checked={formData.adTypes.includes('social-media')}
                              onChange={() => handleCheckboxChange('adTypes', 'social-media')}
                              className={formStyles.checkboxInput}
                            />
                            <Check className={formStyles.checkIcon} style={{opacity: formData.adTypes.includes('social-media') ? 1 : 0}} />
                          </div>
                          <span className="text-sm select-none">Social Media Promotions</span>
                        </label>
                        
                        {/* Sub-options for Social Media - only shown when social media is selected */}
                        {formData.adTypes.includes('social-media') && (
                          <div className="pl-6 mt-3 space-y-3">
                            {/* YouTube Option */}
                            <label className={formStyles.checkboxItem(formData.socialPlatforms.includes('youtube'))}>
                              <div className="relative flex items-center justify-center">
                                <input
                                  type="checkbox"
                                  checked={formData.socialPlatforms.includes('youtube')}
                                  onChange={() => handleCheckboxChange('socialPlatforms', 'youtube')}
                                  className={formStyles.checkboxInput}
                                />
                                <Check className={formStyles.checkIcon} style={{opacity: formData.socialPlatforms.includes('youtube') ? 1 : 0}} />
                              </div>
                              <div className="flex items-center space-x-2">
                                <Youtube className="h-4 w-4 text-gray-600" />
                                <span className="text-sm select-none">YouTube <span className="text-xs text-gray-500">(700k+ subscribers)</span></span>
                              </div>
                            </label>
                            
                            {/* Instagram Option */}
                            <label className={formStyles.checkboxItem(formData.socialPlatforms.includes('instagram'))}>
                              <div className="relative flex items-center justify-center">
                                <input
                                  type="checkbox"
                                  checked={formData.socialPlatforms.includes('instagram')}
                                  onChange={() => handleCheckboxChange('socialPlatforms', 'instagram')}
                                  className={formStyles.checkboxInput}
                                />
                                <Check className={formStyles.checkIcon} style={{opacity: formData.socialPlatforms.includes('instagram') ? 1 : 0}} />
                              </div>
                              <div className="flex items-center space-x-2">
                                <Instagram className="h-4 w-4 text-gray-600" />
                                <span className="text-sm select-none">Instagram <span className="text-xs text-gray-500">(700k+ followers)</span></span>
                              </div>
                            </label>
                            
                            <ValidationMessage 
                              error={errors.socialPlatforms}
                              success={!errors.socialPlatforms}
                              count={formData.socialPlatforms.length}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <ValidationMessage 
                      error={errors.adTypes}
                      success={!errors.adTypes}
                      count={formData.adTypes.length}
                    />
                  </div>
                </div>
                
                {/* Description Section */}
                <div className="pt-4 border-t border-gray-200">
                  <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                    <PenLine className="h-5 w-5 mr-2 text-[#EE436B]" />
                    Describe Your Ad Requirements *
                  </h3>
                  
                  <div className="relative">
                    <textarea
                      name="adDescription"
                      value={formData.adDescription}
                      onChange={handleInputChange}
                      rows="3"
                      className={formStyles.textarea(errors.adDescription)}
                      placeholder="Please describe your advertising requirements in detail."
                    ></textarea>
                    <PenLine className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  </div>
                  <ValidationMessage error={errors.adDescription} />
                </div>

                {/* Submit Buttons */}
                <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-sm border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 text-sm bg-[#EE436B] text-white rounded-md hover:bg-[#d63960] font-medium transition-colors flex items-center justify-center"
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Submitting...
                      </>
                    ) : "Submit Application"}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </>
  );

  // Render via Portal to <body> for scroll-proof positioning
  return createPortal(modalContent, document.body);
};

export default AdvertisePopup;
