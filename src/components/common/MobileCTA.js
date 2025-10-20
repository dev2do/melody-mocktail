"use client";

import React, { useState } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import PostedBySection from "@/components/common/PostedBySection";
import { useScrollVisibility } from "../cards/rental/ScrollVisibility"; // Adjust the import path as needed (based on your file structure)

/**
 * MobileCTA - Mobile-specific CTA component with fixed bottom positioning
 * 
 * @param {Object} props - Component properties
 * @param {React.ReactNode} props.ctaComponent - CTA component to display (90% width)
 * @param {Object} props.postedByInfo - Posted by information for the info sheet
 * @param {Object} props.shareInfo - Share functionality props
 * @param {Object} props.wishlistInfo - Wishlist functionality props
 * @param {Object} props.statusInfo - Status information (status)
 * @param {string} props.sheetTitle - Title for the info sheet (default: "Listing Information")
 * @param {string} props.sheetDescription - Description for the info sheet
 * @param {React.ReactNode} props.additionalSheetContent - Additional content for the sheet
 * @param {string} props.className - Additional CSS classes
 * @param {boolean} props.showInfoButton - Whether to show the info button (default: true)
 * @param {number} [props.hideThreshold=2500] - Scroll threshold (in px) to hide the CTA (default: 2500)
 */
export default function MobileCTA({
  ctaComponent,
  postedByInfo = {},
  shareInfo = {},
  wishlistInfo = {},
  statusInfo = {},
  sheetTitle = "Listing Information",
  sheetDescription = "",
  additionalSheetContent,
  className = "",
  showInfoButton = true,
  hideThreshold = 350 // New prop for customizable scroll threshold
}) {
  const [isInfoSheetOpen, setIsInfoSheetOpen] = useState(false);
  
  // Use the ScrollVisibility hook to control visibility based on scroll position
  const isVisible = useScrollVisibility(hideThreshold);

  if (!ctaComponent || !isVisible) {
    return null;
  }

  return (
    <div className={`lg:hidden fixed bottom-18 left-0 right-0 border-gray-200 p-4 z-50 shadow-lg mx-2 ${className}`}>
      <div className="flex gap-3 items-center">
        {/* CTA Button - 90% */}
        <div className="flex-1">
          {ctaComponent}
        </div>

        {/* Info Button - 10% (with Chevron icons) */}
        {showInfoButton && (
          <Sheet
            open={isInfoSheetOpen}
            onOpenChange={setIsInfoSheetOpen}
          >
            <SheetTrigger asChild>
              <button className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors">
                {isInfoSheetOpen ? (
                  <ChevronDown className="h-5 w-5 text-gray-600" />
                ) : (
                  <ChevronUp className="h-5 w-5 text-gray-600" />
                )}
              </button>
            </SheetTrigger>
            <SheetContent side="bottom" className="rounded-t-xl">
              <SheetHeader className="text-left pb-4">
                <SheetTitle>{sheetTitle}</SheetTitle>
                {sheetDescription && (
                  <p className="text-sm text-gray-500">{sheetDescription}</p>
                )}
              </SheetHeader>

              {/* Posted By Section with integrated CTA */}
              {(postedByInfo.name || shareInfo.shareUrl || wishlistInfo.id) && (
                <div className="mb-4">
                  <PostedBySection
                    postedBy={postedByInfo}
                    shareInfo={shareInfo}
                    wishlistInfo={wishlistInfo}
                    status={statusInfo.status}
                    className="border-0 shadow-none p-0"
                  >
                    {/* CTA integrated into Posted By section */}
                    {ctaComponent && (
                      <div className="w-full mt-3">{ctaComponent}</div>
                    )}
                  </PostedBySection>
                </div>
              )}

              {/* Additional Content */}
              {additionalSheetContent && (
                <div className="mb-4">
                  {additionalSheetContent}
                </div>
              )}

              {/* Standalone CTA Section (when no posted by info) */}
              <div className="mb-4">
                {ctaComponent}
              </div>

              {/* Default Description */}
              {!additionalSheetContent && (
                <div className="pt-4 border-t">
                  <p className="text-sm text-gray-500">
                    {sheetDescription || "Contact the poster to get more details about this listing."}
                  </p>
                </div>
              )}
            </SheetContent>
          </Sheet>
        )}
      </div>
    </div>
  );
}
