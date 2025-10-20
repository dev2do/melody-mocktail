import React from "react";
import DetailPageAd from "@/components/ads/DetailPageAd";
import PostedBySection from "@/components/common/PostedBySection";

/**
 * DetailPageSidebar - Enhanced reusable sidebar component for all detail pages
 * Provides consistent structure with posted by info, CTA, and ads
 *
 * @param {Object} props - Component properties
 * @param {React.ReactNode} props.ctaComponent - CTA component to display
 * @param {Object} props.postedByInfo - Posted by information (name, verified, avatar)
 * @param {Object} props.shareInfo - Share functionality props (shareUrl, title)
 * @param {Object} props.wishlistInfo - Wishlist functionality props (id, itemType, isWishlisted, onSuccess, title)
 * @param {Object} props.statusInfo - Status information (status)
 * @param {boolean} props.showAds - Whether to show ads (default: true)
 * @param {boolean} props.showPostedBy - Whether to show posted by section (default: true)
 * @param {boolean} props.isSticky - Whether sidebar should be sticky (default: true)
 * @param {string} props.className - Additional CSS classes for the sidebar container
 * @param {React.ReactNode} props.children - Additional content to display between CTA and ads
 */
export default function DetailPageSidebar({
  ctaComponent,
  postedByInfo = {},
  shareInfo = {},
  wishlistInfo = {},
  statusInfo = {},
  showAds = true,
  showPostedBy = true,
  className = "",
  children,
}) {
  console.log("Wishlist Info in DetailPageSidebar:", wishlistInfo);

  return (
    <div className={`w-full ${className}`}>
      <div className="w-full">
        <div className="space-y-4">
          {/* Posted By Section with Share/Wishlist */}
          {/* Additional content slot */}
          <div className="p-3 border-1 border-black/7 rounded-lg">
            {showPostedBy && (
              <PostedBySection
                postedBy={postedByInfo}
                shareInfo={shareInfo}
                wishlistInfo={wishlistInfo}
                className="mb-0"
                status={statusInfo.status}
                postOwnerId={wishlistInfo.postOwnerId}
              >
                {/* CTA integrated into Posted By section */}
                {ctaComponent && (
                  <div className="w-full mt-3 bg-amber-100">{ctaComponent}</div>
                )}
              </PostedBySection>
            )}
            {children && <div className="w-full">{children}</div>}

            {/* Standalone CTA Section (when no posted by info) */}
            {/* {!showPostedBy && ctaComponent && ( */}
            <div className="w-full">{ctaComponent}</div>
            {/* )} */}
          </div>

          {/* Ads Section */}
          {showAds && (
            <div className="w-full">
              <DetailPageAd />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
