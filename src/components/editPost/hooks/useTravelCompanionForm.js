import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { validateTravelCompanionAndProceedToPayment } from "@/utils/validationHelper";
import { calculateDiff } from "@/utils/objectDiff";

const defaultFormData = {
  travelcompanion_name: '',
  passenger_name: '',
  age: '',
  gender: '',
  is_ticket_booked: false,
  from: {
    city: '',
    airport_code: '',
    airport_name: '',
    date: '',
    time: '',
    datetime: null,
    flexible_date: false
  },
  to: {
    city: '',
    airport_code: '',
    airport_name: '',
    date: '',
    time: '',
    datetime: null,
    flexible_date: false
  },
  flexible_airline: false,
  airline_name: '',
  languages_known: [],
  companion_preferences: {
    share_luggage: false,
    elderly_assistance: false,
    general_companionship: false,
    checkin_transit_help: false,
    preferred_age_group: '',
    preferred_gender: '',
    notes: ''
  },
  status: 'draft'
};

export const useTravelCompanionForm = (originalData, updateTravelCompanion, publishTravelCompanion, updateTravelCompanionDiff, pendingVersionData) => {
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
  console.log("editFormData", editFormData);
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
    const travelCompanionStatus = originalData?.status || "draft";
    if (travelCompanionStatus !== 'active') {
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
    setStartFromBoost(false);
    setInitialType("post_credits");
  };

  const handlePostBuyBack = () => {
    setShowPostBuy(false);
    setStartFromBoost(false);
    setInitialType("post_credits");
  };

  // Submit handler for save as draft
  const handleSubmit = async () => {
    const travelCompanionStatus = originalData?.status || "draft";
    const isActiveStatus = travelCompanionStatus === "active";
    
    if (isActiveStatus && isEditMode) {
      console.log("Edit mode save payload:", editFormData);
      return false;
    }
    
    setIsSaving(true);
    try {
      const success = await updateTravelCompanion(editFormData);
      if (success && originalData) {
        // Update the original data to reflect the changes
        Object.assign(originalData, { ...editFormData, status: 'draft' });
      }
      return success;
    } finally {
      setIsSaving(false);
    }
  };

  // Update post handler for edit mode
  const handleUpdatePost = async () => {
    try {
      setIsUpdating(true);

      const travelCompanionStatus = originalData?.status?.toLowerCase();

      // For under_review or rejected status, use service-specific update API
      if (travelCompanionStatus === "under_review" || travelCompanionStatus === "rejected") {
        const success = await updateTravelCompanion(editFormData);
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

      // Use diff-based update if available
      const success = updateTravelCompanionDiff
        ? await updateTravelCompanionDiff(updatedFields)
        : await updateTravelCompanion(editFormData);

      if (success) {
        setIsEditMode(false);
      }
      return success;
    } finally {
      setIsUpdating(false);
    }
  };

  // Publish handler
  const handlePublish = async () => {
    setIsPublishing(true);
    try {
      const result = await publishTravelCompanion(editFormData);
      if (result.success) {
        setEditFormData(prev => ({ ...prev, status: 'published' }));
        if (originalData) {
          Object.assign(originalData, { ...editFormData, status: 'published' });
        }
      }
      return result.success;
    } finally {
      setIsPublishing(false);
    }
  };

  // Click handlers for action buttons
  const handlePostClick = () => {
    const travelCompanionStatus = originalData?.status || "draft";
    const isActiveStatus = travelCompanionStatus === "active";
    
    if (isActiveStatus && isEditMode) {
      console.log("Edit mode publish payload:", editFormData);
      return;
    }
    
    if (validateTravelCompanionAndProceedToPayment(editFormData)) {
      if (travelCompanionStatus === "draft") {
        handleSubmit();
      }
      setShowPostBuy(true);
      setInitialType("post_credits");
      setStartFromBoost(false);
    }
  };

  // Form data setter that preserves the structure
  const updateFormData = (newData) => {
    setEditFormData(prev => ({
      ...prev,
      ...newData
    }));
  };

  return {
    // Form state
    editFormData,
    setEditFormData: updateFormData,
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
    handlePostClick,
    handleUpdatePost,
    handlePublish,
  };
};