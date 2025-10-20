"use client";

import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, AlertCircle } from "lucide-react";

// Reason configurations for each post type
const DISABLE_REASONS = {
  rental: [
    { key: "found_tenant_platform", label: "Found a tenant through the platform" },
    { key: "found_tenant_outside", label: "Found a tenant outside the platform" },
    { key: "paused_search", label: "Paused — not looking for tenants right now" },
    { key: "too_many_spam_leads", label: "Too many spam/unwanted leads" },
  ],
  seeking: [
    { key: "found_property_platform", label: "Found a property through the platform" },
    { key: "found_property_outside", label: "Found a property outside the platform" },
    { key: "paused_property_search", label: "Paused search for now" },
    { key: "too_many_spam_leads", label: "Too many spam/unwanted leads" },
  ],
  companion: [
    { key: "found_companion_platform", label: "Found a companion through the platform" },
    { key: "found_companion_outside", label: "Found a companion outside the platform" },
    { key: "trip_completed_cancelled", label: "Trip completed or canceled" },
    { key: "no_longer_looking", label: "No longer looking for companion" },
    { key: "too_many_spam_leads", label: "Too many spam/unwanted leads" },
  ],
};

export default function DisablePostDialog({
  isOpen,
  onClose,
  onConfirm,
  postType = "rental", // rental, seeking, or companion
  isLoading = false,
}) {
  const [selectedReason, setSelectedReason] = useState("");

  const reasons = DISABLE_REASONS[postType] || DISABLE_REASONS.rental;

  const handleConfirm = () => {
    if (selectedReason && onConfirm) {
      onConfirm(selectedReason);
    }
  };

  const handleClose = () => {
    setSelectedReason("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose} modal={true} onClick={(e) => e.stopPropagation()}>
      <DialogContent
        className="max-w-[500px] md:max-w-[550px] p-0 rounded-2xl bg-white [&>button]:hidden"
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 md:p-6">
          <DialogHeader>
            <div className="flex items-center justify-between pb-3 border-b border-gray-200">
              <DialogTitle className="text-[#000] text-xl font-semibold flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-[#EE436B]" />
                Make this post inactive
              </DialogTitle>
              <div
                onClick={handleClose}
                className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center cursor-pointer hover:bg-gray-300 transition-colors"
              >
                <X color="#9C9C9C" size={20} />
              </div>
            </div>
          </DialogHeader>

          <div className="mt-4">
            <p className="text-sm text-gray-600 mb-4">
              Please select a reason for inactivating this post:
            </p>

            {/* Reasons Selection Box - Styled like PostBuy */}
            <div className="w-full space-y-3 rounded-lg">
              {reasons.map(({ key, label }) => (
                <label
                  key={key}
                  onClick={(e) => e.stopPropagation()}
                  className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all duration-200 ${
                    selectedReason === key
                      ? "bg-[#EE436B]/5 border-2 border-[#EE436B]"
                      : "border-2 border-transparent hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="disable-reason"
                    value={key}
                    checked={selectedReason === key}
                    onChange={() => setSelectedReason(key)}
                    onClick={(e) => e.stopPropagation()}
                    className="accent-[#EE436B] cursor-pointer w-4 h-4 flex-shrink-0"
                  />
                  <span className={`text-sm transition-colors ${
                    selectedReason === key
                      ? "text-gray-900 font-medium"
                      : "text-gray-700"
                  }`}>
                    {label}
                  </span>
                </label>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 mt-6">
              <Button
                onClick={handleClose}
                disabled={isLoading}
                variant="outline"
                className="px-5 py-2 border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </Button>
              <Button
                onClick={handleConfirm}
                disabled={isLoading || !selectedReason}
                className="px-5 py-2 bg-[#EE436B] hover:bg-[#d63259] text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? "Processing..." : "Continue"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
