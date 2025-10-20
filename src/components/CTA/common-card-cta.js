

"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";
import ShareIcon from "@/components/share/share-icon";
import WishlistComponent from "@/components/wishlist-new/wishlist";

/**
 * CardBadgesAndActions - Renders promotional badges and action buttons (share/wishlist) for cards
 * @param {Object} props - Component properties
 * @param {string} props.id - Unique identifier for the item
 * @param {string} props.itemType - Type of item (rental, travel, etc.)
 * @param {boolean} props.isWishlisted - Whether item is in wishlist
 * @param {Function} props.onWishlistSuccess - Callback when wishlist action succeeds
 * @param {Function} props.onWishlistClick - Callback when wishlist button is clicked
 * @param {string} props.shareUrl - URL to share
 * @param {string} props.shareTitle - Title for sharing
 * @param {boolean} props.isPromoted - Whether to show promoted badge
 * @param {string} props.size - Size variant ('small' or 'medium')
 */
export function CardBadgesAndActions({
  id,
  itemType,
  isWishlisted = false,
  onWishlistSuccess = () => {},
  onWishlistClick = () => {},
  shareUrl = "",
  shareTitle = "",
  isPromoted = false,
  size = "small",
  status="",
  postOwnerId = null,
}) {
  const getSizeClasses = () => {
    switch (size) {
      case "medium":
        return {
          badgeText: "text-sm",
          shareSize: "size-8 p-1.5",
        };
      default: // small
        return {
          badgeText: "text-xs",
          shareSize: "size-8 p-1.5",
        };
    }
  };

  const sizeClasses = getSizeClasses();

  return (
    <>
      {/* Badges positioned absolutely in header */}
      
      <div className="absolute top-0 left-0 flex justify-between items-center">
  {isPromoted && status !== "expired" && status !== "disabled" && (
  <div
    className="bg-gradient-to-r w-[5.5rem] text-center from-yellow-400 to-orange-400 text-orange-700 text-xs mt-0 xl:text-xs px-4 py-0.5 rounded-br-xl"
  >
    <span>Promoted</span>
  </div>
)}

{/* 
   <div className="ml-0.5">
    {idvStatus === "verified" && (
      <img
        className="w-5 h-5"
        alt="Verified"
        src="/images/green.png"
        srcSet=""
      />
    )}
  </div> */}
  
</div>

      

      

      {/* Action buttons positioned absolutely in header */}
      <div className="absolute top-2 right-2 flex gap-1.5">
        <ShareIcon
          shareUrl={shareUrl}
          title={shareTitle}
          className={sizeClasses.shareSize}
        />
        {id ? (
          <WishlistComponent
            id={id}
            itemType={itemType}
            isWishlisted={isWishlisted}
            onSuccess={onWishlistSuccess}
            title={shareTitle}
            size="medium"
            postOwnerId={postOwnerId}
          />
        ) : (
          <Button
            size="icon"
            variant="ghost"
            className={`bg-white/90 hover:bg-white ${sizeClasses.shareSize} border cursor-pointer`}
            onClick={onWishlistClick}
          >
            <Heart
              className="h-4 w-4"
              color={isWishlisted ? "#ef4444" : "#000"}
              fill={isWishlisted ? "#ef4444" : "none"}
            />
            <span className="sr-only">Add to wishlist</span>
          </Button>
        )}
      </div>
    </>
  );
}

/**
 * CardFooterCTA - Renders the footer section of cards with pricing/date info and action button
 * @param {Object} props - Component properties
 * @param {string} props.postedDate - Date when item was posted
 * @param {string} props.price - Price information to display
 * @param {Function} props.onViewDetails - Callback when 'View Details' button is clicked
 * @param {string} props.size - Size variant ('small' or 'medium')
 * @param {string} props.label - Custom label text (overrides default price/date logic)
 * @param {string} props.value - Custom value text (overrides default price/date logic)
 */
export function CardFooterCTA({
  onViewDetails = () => {},
  size = "small",
  label = "",
  value = "",
}) {
  const getSizeClasses = () => {
    const baseClasses = {
      footerPadding: "pt-1 px-0",
      footerSpacing: "pt-1.5",
      postByText: "text-xs",
      priceLabel: "text-xs",
    };

    if (size === "medium") {
      return {
        ...baseClasses,
        postByName: "text-sm",
        priceValue: "text-sm",
        buttonPadding: "py-2 text-sm",
      };
    }

    // Default: small
    return {
      ...baseClasses,
      postByName: "text-xs",
      priceValue: "text-xs",
      buttonPadding: "py-1 px-6 text-xs",
    };
  };

  const sizeClasses = getSizeClasses();
  // Use custom label/value if provided, otherwise fall back to price/date logic
  const displayLabel = label;
  const displayValue = value;

  return (
    <>
      {/* Footer */}
      <footer
        className={`flex items-center justify-between ${sizeClasses.footerPadding} border-t border-gray-100`}
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="min-w-0 flex-1">
            <p className={`${sizeClasses.priceLabel} text-gray-500 capitalize`}>
              {displayLabel}
            </p>
            <p
              className={`${sizeClasses.priceValue} text-gray-900 font-semibold`}
            >
              {displayValue}
            </p>
          </div>
        </div>

        <div className="text-right flex-shrink-0">
          <Button
            className={`w-full h-[30] bg-[#EE436B] hover:bg-[#A8324F] text-white font-medium rounded-full cursor-pointer ${sizeClasses.buttonPadding}`}
            onClick={onViewDetails}
          >
            View Details
          </Button>
        </div>
      </footer>
    </>
  );
}

/**
 * CommonCardCTA - Default export for backward compatibility
 * @param {Object} props - All props passed to CardFooterCTA
 * @deprecated Use CardFooterCTA directly instead
 */
export default function CommonCardCTA(props) {
  return <CardFooterCTA {...props} />;
}