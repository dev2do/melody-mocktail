import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import {
  stepsrentals,
  payloadRentalPost,
  validateStepCompletion
} from "@/utils/configs/propertySeekingConfigs";
import { validatePropertyRentalAndProceedToPayment } from "@/utils/validationHelper";
import { calculateDiff } from "@/utils/objectDiff";

export const useEditPostForm = (originalData, updateProperty, republishPost, updatePostDiff, pendingVersionData) => {
  const router = useRouter();
  const [editFormData, setEditFormData] = useState(payloadRentalPost);
  const [isEditMode, setIsEditMode] = useState(false);
  const [activeStep, setActiveStep] = useState("property-details");
  const [stepCompletion, setStepCompletion] = useState({});
  const [isPublishing, setIsPublishing] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // PostBuy related state
  const [showPostBuy, setShowPostBuy] = useState(false);
  const [startFromBoost, setStartFromBoost] = useState(false);
  const [initialType, setInitialType] = useState("post_credits");

  // Function to update step completion status
  const updateStepCompletion = useCallback(() => {
    const completion = {};
    stepsrentals.forEach((step) => {
      const isComplete = validateStepCompletion(step.id, editFormData);
      completion[step.id] = isComplete;
    });
    setStepCompletion(completion);
  }, [editFormData]);

  useEffect(() => {
    updateStepCompletion();
  }, [updateStepCompletion]);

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

  // Submit handler
  const handleSubmit = async () => {
    const propertyStatus = originalData?.status || "draft";
    const isActiveStatus = propertyStatus === "active";
    
    if (isActiveStatus && isEditMode) {
      console.log("Edit mode save payload:", editFormData);
      return;
    }
    
    const success = await updateProperty(editFormData);
    return success;
  };

  const handleRePostRejectedPost = async () => {
    try {
      setIsPublishing(true);
      const propertyStatus = originalData?.status || "draft";
      
      if (propertyStatus === "rejected") {
        const result = await republishPost();
        if (result.success) {
          setEditFormData((prev) => ({ ...prev, ...result.data }));
          router.push("/user/listings/rentals?status=under_review");
        }
      } else {
        toast.error("Property must be in draft or rejected status to repost.");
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
        const success = await updateProperty(editFormData);
        if (success) {
          setIsEditMode(false);
        }
        return success;
      }

      // For other statuses, use diff-based update
      // Calculate only the changed fields
      const updatedFields = calculateDiff(originalData, editFormData, {
        excludeKeys: ['_id', 'id', 'created_at', 'updated_at', 'createdAt', 'updatedAt']
      });

      // Check if there are any changes
      if (Object.keys(updatedFields).length === 0) {
        toast.info("No changes detected");
        setIsEditMode(false);
        return true;
      }

      console.log("Updated fields (diff):", updatedFields);

      // Use the new diff-based update API if available
      const success = updatePostDiff
        ? await updatePostDiff(updatedFields)
        : await updateProperty(editFormData);

      if (success) {
        setIsEditMode(false);
      }
      return success;
    } finally {
      setIsUpdating(false);
    }
  };

  // Click handlers for action buttons
  const handlePostClick = () => {
    const propertyStatus = originalData?.status || "draft";
    const isActiveStatus = propertyStatus === "active";
    
    if (isActiveStatus && isEditMode) {
      console.log("Edit mode publish payload:", editFormData);
      return;
    }
    
    if (validatePropertyRentalAndProceedToPayment(editFormData)) {
      if (propertyStatus === "draft" || propertyStatus === "rejected") {
        handleSubmit();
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

  return {
    // Form state
    editFormData,
    setEditFormData,
    isEditMode,
    setIsEditMode,
    activeStep,
    stepCompletion,
    isPublishing,
    isUpdating,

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
  };
};