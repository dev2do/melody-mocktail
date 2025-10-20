'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  AlertTriangle, 
  MessageSquare,
  X
} from 'lucide-react';

const RejectionCard = ({ 
  moderationReason,
  className = "",
  showDismissButton = false,
  type = "property" // property, seeking, companion
}) => {
  const [isDismissed, setIsDismissed] = useState(false);

  const handleDismiss = () => {
    setIsDismissed(true);
    if (onDismiss) {
      onDismiss();
    }
  };

  if (isDismissed) {
    return null;
  }

  const getTypeText = () => {
    switch (type) {
      case 'companion': return 'travel companion';
      default: return 'property';
    }
  };

  return (
    <div className={`w-full border border-gray-200 rounded-lg bg-white ${className}`}>
      <div className="p-4">
        <div className="flex items-start gap-3">
          {/* Alert Icon */}
          <div className="flex-shrink-0 mt-0.5">
            <AlertTriangle className="h-5 w-5 text-red-600" />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="destructive" className="bg-red-500 text-white text-xs">
                Post Rejected
              </Badge>
              {showDismissButton && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDismiss}
                  className="h-6 w-6 p-0 ml-auto text-red-600 hover:text-red-800 hover:bg-red-100"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>

            {/* Title */}
            <h4 className="font-medium text-red-900 mb-2 text-sm">
              Your {getTypeText()} post has been rejected
            </h4>

            {/* Reason */}
            {moderationReason && (
              <div className="mb-3">
                <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded p-2">
                  <MessageSquare className="h-4 w-4 text-red-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-medium text-red-800 mb-1">Reason for rejection:</p>
                    <p className="text-xs text-red-700 leading-relaxed">
                      {moderationReason}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Action Message */}
            <p className="text-xs text-gray-600 mb-3">
              Please review and update your {getTypeText()} details according to the feedback above, then repost.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RejectionCard;