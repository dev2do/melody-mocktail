"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogOverlay,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import api from "@/lib/axios";

/**
 * AvailabilityModal - Modal component that displays tenant questions and submits rental request
 * @param {Object} props - Component properties
 * @param {boolean} props.isOpen - Whether the modal is open
 * @param {Function} props.onClose - Callback when modal should close
 * @param {string} props.propertyId - Property ID for the rental request
 * @param {Array} props.tenantQuestions - Array of questions to display
 * @param {Function} props.onSuccess - Callback when request is successful
 * @param {Function} props.onError - Callback when request fails
 */
const AvailabilityModal = ({
  isOpen,
  onClose,
  propertyId,
  tenantQuestions = [],
  onSuccess = () => {},
  onError = () => {},
}) => {
  const [formData, setFormData] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [submissionError, setSubmissionError] = useState("");
  const [submissionSuccess, setSubmissionSuccess] = useState(false);

  // Initialize form data when modal opens
  React.useEffect(() => {
    if (isOpen && tenantQuestions.length > 0) {
      const initialData = {};
      tenantQuestions.forEach((question) => {
        initialData[question] = "";
      });
      setFormData(initialData);
      setErrors({});
      setSubmissionError("");
      setSubmissionSuccess(false);
    }
  }, [isOpen, tenantQuestions]);

  const handleInputChange = (question, value) => {
    setFormData((prev) => ({
      ...prev,
      [question]: value,
    }));

    // Clear error for this field when user starts typing
    if (errors[question]) {
      setErrors((prev) => ({
        ...prev,
        [question]: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;

    tenantQuestions.forEach((question) => {
      if (!formData[question] || formData[question].trim() === "") {
        newErrors[question] = "This field is required";
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setSubmissionError("");

    try {
      // Format data for API
      const response = tenantQuestions.map((question) => ({
        question,
        answer: formData[question].trim(),
      }));

      const payload = {
        property_id: propertyId,
        response,
      };

      // Make API call
      const result = await api.post("/api/v1/property/rental-request", payload);

      setSubmissionSuccess(true);
      setTimeout(() => {
        onSuccess(result.data);
        handleClose();
      }, 1500);
    } catch (error) {
      console.error("Rental request failed:", error);

      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to submit rental request. Please try again.";

      setSubmissionError(errorMessage);
      onError(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData({});
    setErrors({});
    setSubmissionError("");
    setSubmissionSuccess(false);
    setIsSubmitting(false);
    onClose();
  };

  const isFormValid =
    tenantQuestions.length > 0 &&
    tenantQuestions.every(
      (question) => formData[question] && formData[question].trim() !== ""
    );

  if (!propertyId || tenantQuestions.length === 0) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose} size="lg">
      <DialogOverlay className="fixed inset-0 z-[70] bg-black/50" />
      <DialogContent className="fixed top-[50%] left-[50%] z-[70] max-w-md mx-auto translate-x-[-50%] translate-y-[-50%]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-gray-900">
            Check Availability
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-600 mt-2">
            These responses makes the decision simpler
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 max-h-96 overflow-y-auto pl-1 pr-3">
          {tenantQuestions.map((question, index) => (
            <div key={index} className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                {question}
                <span className="text-red-500 ml-1">*</span>
              </label>
              {question.toLowerCase().includes("how long") ||
              question.toLowerCase().includes("describe") ||
              question.toLowerCase().includes("why") ? (
                <Textarea
                  value={formData[question] || ""}
                  onChange={(e) => handleInputChange(question, e.target.value)}
                  placeholder="Enter your answer..."
                  className={`w-full ${
                    errors[question]
                      ? "border-red-500 focus-visible:ring-red-500/50"
                      : ""
                  }`}
                  rows={3}
                />
              ) : (
                <Input
                  value={formData[question] || ""}
                  onChange={(e) => handleInputChange(question, e.target.value)}
                  placeholder="Enter your answer..."
                  className={`w-full ${
                    errors[question]
                      ? "border-red-500 focus-visible:ring-red-500/50"
                      : ""
                  }`}
                />
              )}
              {errors[question] && (
                <p className="text-xs text-red-500 mt-1">{errors[question]}</p>
              )}
            </div>
          ))}
        </div>

        {submissionError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-600">{submissionError}</p>
          </div>
        )}

        {submissionSuccess && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-md">
            <p className="text-sm text-green-600">
              ✓ Your rental request has been submitted successfully!
            </p>
          </div>
        )}

        <DialogFooter className="flex flex-col sm:flex-row gap-2 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
            className="order-2 sm:order-1"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={!isFormValid || isSubmitting || submissionSuccess}
            className="bg-[#EE436B] hover:bg-[#d63a5f] text-white order-1 sm:order-2"
          >
            {isSubmitting ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Submitting...
              </div>
            ) : submissionSuccess ? (
              "Submitted ✓"
            ) : (
              "Submit"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AvailabilityModal;
