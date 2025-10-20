"use client";

import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

export default function ConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Action",
  message = "Are you sure you want to proceed?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  confirmVariant = "default",
  icon: Icon = null,
  isLoading = false,
}) {
  const getConfirmButtonStyles = () => {
    switch (confirmVariant) {
      case "destructive":
        return "bg-[#EE436B] hover:bg-[#d63259] text-white";
      case "secondary":
        return "bg-gray-100 hover:bg-gray-200 text-gray-900";
      default:
        return "bg-[#EE436B] hover:bg-[#d63259] text-white";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[400px] md:max-w-[450px] p-4 md:p-6 rounded-2xl bg-white [&>button]:hidden">
        <DialogHeader>
          <div className="flex items-center justify-between -mt-2.5 pb-3 border-b border-gray-200">
            <DialogTitle className="text-[#000] text-xl font-semibold flex items-center gap-3">
              {Icon && <Icon className="w-5 h-5 text-[#EE436B]" />}
              {title}
            </DialogTitle>
            <div 
              onClick={onClose}
              className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center -mr-2 cursor-pointer hover:bg-gray-300 transition-colors"
            >
              <X color="#9C9C9C" size={20} />
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          <p className="text-gray-600 text-sm leading-relaxed">
            {message}
          </p>

          <div className="flex justify-end gap-3">
            <Button
              onClick={onClose}
              disabled={isLoading}
              variant="outline"
              className="px-4 py-2 border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              {cancelText}
            </Button>
            <Button
              onClick={onConfirm}
              disabled={isLoading}
              className={`px-4 py-2 transition-colors ${getConfirmButtonStyles()}`}
            >
              {isLoading ? "Processing..." : confirmText}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}