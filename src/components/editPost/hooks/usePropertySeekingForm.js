import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { validatePropertySeekingAndProceedToPayment } from "@/utils/validationHelper";
import { calculateDiff } from "@/utils/objectDiff";

const defaultFormData = {
  propertyseeking_name: '',
  user_type: '',
  seeking_type: [],
  property_type: [],
  preferred_location: {
    city: '',
    locations: []
  },
  rent_budget: '',
  preferred_move_in_date: '',
  stay_duration: '',
  required_amenities: [],
  preferred_no_of_people: '',
  number_of_rooms: null,
  preferred_gender: null,
  is_shared: 'no'
};

export const usePropertySeekingForm = (originalData, updatePropertySeeking, republishPost, updatePropertySeekingDiff, pendingVersionData) => {
  const router = useRouter();
  const [editFormData, setEditFormData] = useState(defaultFormData);
  const [isEditMode, setIsEditMode] = useState(false);
  const [activeStep, setActiveStep] = useState('basic-info');
  const [isPublishing, setIsPublishing] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // PostBuy related state
  const [showPostBuy, setShowPostBuy] = useState(false);
  const [startFromBoost, setStartFromBoost] = useState(false);
  const [initialType, setInitialType] = useState("post_credits");

  // Update form data when original data changes
  useEffect(() => {
    if (originalData && !isEditMode) {
      setEditFormData(originalData);
    }
  }, [originalData, isEditMode]);

  // Handlers
  const handleStepChange = (stepId) => {
    setActiveStep(stepId);
  };

  const handleEditModeToggle = () => {
    setIsEditMode((prev) => {
      const newEditMode = !prev;

      // When entering edit mode, merge pending version data if available
      if (newEditMode && pendingVersionData) {
        setEditFormData((currentData) => ({
          ...currentData,
          ...pendingVersionData
        }));
      } else if (!newEditMode) {
        // When exiting edit mode, reset to original data
        if (originalData) {
          setEditFormData(originalData);
        }
      }

      return newEditMode;
    });
  };

  const handleBoostClick = () => {
    const propertyStatus = originalData?.status || "draft";
    if (propertyStatus !== 'active') {
      toast.warning('Post must be active to boost. Please publish your post first.');
      return;
    }
    setShowPostBuy(true);
    setInitialType("boost_credits");
    setStartFromBoost(true);
  };

  const handleExtendPost = () => {
    setShowPostBuy(true);
    setInitialType("expiry_extension");
    setStartFromBoost(false);
  };

  // PostBuy handlers
  const handlePostBuyProceed = () => {
    setShowPostBuy(false);
  };

  const handlePostBuyClose = () => {
    setShowPostBuy(false);
  };

  const handlePostBuyBack = () => {
    setShowPostBuy(false);
    setStartFromBoost(false);
    setInitialType("post_credits");
  };

  // Submit handler for save as draft
  const handleSubmit = async (e) => {
    if (e && e.preventDefault) {
      e.preventDefault();
    }

    if (!editFormData.seeking_type.length) {
      toast.error('Please select what type of property you are looking for');
      return false;
    }

    const propertyStatus = originalData?.status || "draft";
    const isActiveStatus = propertyStatus === "active";
    
    if (isActiveStatus && isEditMode) {
      console.log("Edit mode save payload:", editFormData);
      return false;
    }
    
    setIsSaving(true);
    try {
      const success = await updatePropertySeeking(editFormData);
      if (success && originalData) {
        // Update the original data to reflect the changes
        Object.assign(originalData, editFormData);
      }
      return success;
    } finally {
      setIsSaving(false);
    }
  };

  const handleRePostRejectedPost = async () => {
    try {
      setIsPublishing(true);
      const propertyStatus = originalData?.status || "draft";
      
      if (propertyStatus === "rejected") {
        const result = await republishPost();
        if (result.success) {
          setEditFormData((prev) => ({ ...prev, ...result.data }));
          router.push("/user/listings/seeking?status=under_review");
        }
      } else {
        toast.error("Property must be in rejected status to repost.");
      }
    } finally {
      setIsPublishing(false);
    }
  };

  // Update post handler for edit mode
  const handleUpdatePost = async () => {
    try {
      setIsUpdating(true);

      const propertyStatus = originalData?.status?.toLowerCase();

      // For under_review or rejected status, use service-specific update API
      if (propertyStatus === "under_review" || propertyStatus === "rejected") {
        const success = await updatePropertySeeking(editFormData);
        if (success) {
          setIsEditMode(false);
        }
        return success;
      }

      // For other statuses, use diff-based update
      // Calculate only the changed fields
      const updatedFields = calculateDiff(originalData, editFormData, {
        excludeKeys: ['_id', 'id', 'created_at', 'updated_at', 'createdAt', 'updatedAt', 'status']
      });

      // Check if there are any changes
      if (Object.keys(updatedFields).length === 0) {
        toast.info("No changes detected");
        setIsEditMode(false);
        return true;
      }

      console.log("Updated fields (diff):", updatedFields);

      // Use the new diff-based update API if available
      const success = updatePropertySeekingDiff
        ? await updatePropertySeekingDiff(updatedFields)
        : await updatePropertySeeking(editFormData);

      if (success) {
        setIsEditMode(false);
      }
      return success;
    } finally {
      setIsUpdating(false);
    }
  };

  // Click handlers for action buttons
  const handlePostClick = (e) => {
    const propertyStatus = originalData?.status || "draft";
    const isActiveStatus = propertyStatus === "active";
    
    if (isActiveStatus && isEditMode) {
      console.log("Edit mode publish payload:", editFormData);
      return;
    }
    
    if (validatePropertySeekingAndProceedToPayment(editFormData)) {
      if (propertyStatus === "draft") {
        handleSubmit(e);
      }
      if (propertyStatus === "rejected") {
        handleRePostRejectedPost();
      } else {
        setShowPostBuy(true);
        setInitialType("post_credits");
        setStartFromBoost(false);
      }
    }
  };

  // Form input handlers
  const handleInputChange = (field, value) => {
    // Handle number input validation
    if (field === 'preferred_no_of_people' || field === 'number_of_rooms' || field === 'rent_budget') {
      const numValue = parseFloat(value);

      if ((field === 'preferred_no_of_people' || field === 'number_of_rooms') && (numValue <= 0 || isNaN(numValue))) {
        if (value === '' || value === null) {
          setEditFormData(prev => ({ ...prev, [field]: value }));
        }
        return;
      }

      if (field === 'rent_budget' && numValue < 0) {
        if (value === '' || value === null) {
          setEditFormData(prev => ({ ...prev, [field]: value }));
        }
        return;
      }
    }

    setEditFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAmenityToggle = (amenityValue) => {
    setEditFormData(prev => ({
      ...prev,
      required_amenities: prev.required_amenities.includes(amenityValue)
        ? prev.required_amenities.filter(a => a !== amenityValue)
        : [...prev.required_amenities, amenityValue]
    }));
  };

  const handlePropertyTypeToggle = (propertyTypeValue) => {
    setEditFormData(prev => ({
      ...prev,
      property_type: prev.property_type.includes(propertyTypeValue)
        ? prev.property_type.filter(t => t !== propertyTypeValue)
        : [...prev.property_type, propertyTypeValue]
    }));
  };

  const handleSeekingTypeToggle = (seekingTypeValue) => {
    setEditFormData(prev => {
      const newSeekingTypes = prev.seeking_type.includes(seekingTypeValue)
        ? prev.seeking_type.filter(t => t !== seekingTypeValue)
        : [...prev.seeking_type, seekingTypeValue];

      const updatedFormData = {
        ...prev,
        seeking_type: newSeekingTypes
      };

      if (newSeekingTypes.length === 1 && newSeekingTypes.includes('single_room')) {
        updatedFormData.number_of_rooms = 1;
      } else if (newSeekingTypes.length > 1 || !newSeekingTypes.includes('single_room')) {
        if (updatedFormData.number_of_rooms === 1) {
          updatedFormData.number_of_rooms = null;
        }
      }

      if (newSeekingTypes.length === 1 && newSeekingTypes[0] === 'single_room') {
        updatedFormData.preferred_gender = null;
      }

      return updatedFormData;
    });
  };

  const handleLocationSelect = (locationData) => {
    const newLocation = {
      name: locationData.address.name || locationData.address.formatted_address || locationData.address.city || '',
      latitude: locationData.latitude,
      longitude: locationData.longitude
    };

    setEditFormData(prev => {
      const locationExists = prev.preferred_location.locations.some(
        loc => Math.abs(loc.latitude - newLocation.latitude) < 0.001 && 
               Math.abs(loc.longitude - newLocation.longitude) < 0.001
      );

      if (locationExists) {
        toast.warning('This location is already selected');
        return prev;
      }

      if (prev.preferred_location.locations.length >= 3) {
        toast.warning('Maximum 3 locations can be selected');
        return prev;
      }

      return {
        ...prev,
        preferred_location: {
          city: locationData.address.city || prev.preferred_location.city,
          locations: [...prev.preferred_location.locations, newLocation]
        }
      };
    });
  };

  const handleRemoveLocation = (indexToRemove) => {
    setEditFormData(prev => ({
      ...prev,
      preferred_location: {
        ...prev.preferred_location,
        locations: prev.preferred_location.locations.filter((_, index) => index !== indexToRemove)
      }
    }));
  };

  const handleClearAllLocations = () => {
    setEditFormData(prev => ({
      ...prev,
      preferred_location: {
        ...prev.preferred_location,
        locations: []
      }
    }));
  };

  return {
    // Form state
    editFormData,
    setEditFormData,
    isEditMode,
    setIsEditMode,
    activeStep,
    isPublishing,
    isUpdating,
    isSaving,

    // PostBuy state
    showPostBuy,
    startFromBoost,
    initialType,

    // Handlers
    handleStepChange,
    handleEditModeToggle,
    handleBoostClick,
    handleExtendPost,
    handlePostBuyProceed,
    handlePostBuyClose,
    handlePostBuyBack,
    handleSubmit,
    handleRePostRejectedPost,
    handlePostClick,
    handleUpdatePost,

    // Form input handlers
    handleInputChange,
    handleAmenityToggle,
    handlePropertyTypeToggle,
    handleSeekingTypeToggle,
    handleLocationSelect,
    handleRemoveLocation,
    handleClearAllLocations,
  };
};