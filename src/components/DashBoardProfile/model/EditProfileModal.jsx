import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import api from "@/lib/axios";

export default function EditProfileModal({ show, onClose, currentFirstName, currentLastName, onUpdateSuccess }) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (show) {
      setFirstName(currentFirstName || "");
      setLastName(currentLastName || "");
      setError(null);
      setIsSubmitting(false);
    }
  }, [show, currentFirstName, currentLastName]);

  const handleSave = async () => {
    if (!firstName.trim()) {
      setError("Please enter your first name.");
      return;
    }

    if (!lastName.trim()) {
      setError("Please enter your last name.");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await api.put("/api/v1/dashboard/update-user-details", {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      });

      setIsSubmitting(false);
      if (onUpdateSuccess) {
        await onUpdateSuccess();
      }
      if (onClose) {
        onClose();
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update your profile. Please try again."
      );
      setIsSubmitting(false);
    }
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-xl border border-gray-200 animate-in fade-in-0 zoom-in-95 duration-300">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">Edit Profile</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-10 w-10 rounded-xl hover:bg-gray-100"
          >
            <div className="w-[40px] h-[40px] flex justify-center items-center bg-gray-200 rounded-full">
              <X className="h-5 w-5" />
            </div>
          </Button>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md mb-4">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        <div className="space-y-4 mb-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">First Name</label>
            <Input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Enter your first name"
              className={`h-10 text-base border-gray-300 ${
                error && !firstName.trim() ? "border-red-500" : ""
              }`}
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Last Name</label>
            <Input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Enter your last name"
              className={`h-10 text-base border-gray-300 ${
                error && !lastName.trim() ? "border-red-500" : ""
              }`}
              required
            />
          </div>
        </div>

        <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-6 py-2 border-gray-300 hover:bg-gray-50"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={isSubmitting || !firstName.trim() || !lastName.trim()}
            className="px-6 py-2 bg-[#EE436B] hover:bg-[#d63960] text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Saving...</span>
              </div>
            ) : (
              "Save Changes"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
