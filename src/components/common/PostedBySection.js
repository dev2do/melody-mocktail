import React from "react";
import Image from "next/image";
import { User } from "lucide-react";
import ShareIcon from "@/components/share/share-icon";
import WishlistComponent from "@/components/wishlist-new/wishlist";

/**
 * PostedBySection - Reusable component for displaying poster information with share/wishlist actions
 * 
 * @param {Object} props - Component properties
 * @param {Object} props.postedBy - Poster information
 * @param {string} props.postedBy.name - Name of the poster
 * @param {string|null} props.postedBy.idvStatus - Verification status string (e.g. "verified", "unverified")
 * @param {string} props.postedBy.avatar - Avatar URL (optional)
 * @param {Object} props.shareInfo - Share functionality props
 * @param {string} props.shareInfo.shareUrl - URL to share
 * @param {string} props.shareInfo.title - Title for sharing
 * @param {Object} props.wishlistInfo - Wishlist functionality props
 * @param {string} props.wishlistInfo.id - Item ID for wishlist
 * @param {string} props.wishlistInfo.itemType - Type of item for wishlist
 * @param {boolean} props.wishlistInfo.isWishlisted - Whether item is wishlisted
 * @param {Function} props.wishlistInfo.onSuccess - Callback when wishlist action succeeds
 * @param {string} props.wishlistInfo.title - Title for wishlist
 * @param {string} props.className - Additional CSS classes
 * @param {boolean} props.showActions - Whether to show share/wishlist actions (default: true)
 */
export default function PostedBySection({
  postedBy = {},
  shareInfo = {},
  wishlistInfo = {},
  className = "",
  showActions = true,
  postOwnerId = null,
}) {
  const { name = "Anonymous", idvStatus = null, avatar } = postedBy;
  const verified = idvStatus === "verified";

  const { shareUrl = "", title: shareTitle = "" } = shareInfo;
  const { 
    id: wishlistId, 
    itemType = "property_id", 
    isWishlisted = false, 
    onSuccess,
    title: wishlistTitle = ""
  } = wishlistInfo;

  const wishlistProps = {
    id: wishlistId,
    itemType,
    isWishlisted,
    title: wishlistTitle,
    size: "medium",
    className: "border-gray-300",
    postOwnerId,
  };

  if (typeof onSuccess === "function") {
    wishlistProps.onSuccess = onSuccess;
  }


  return (
    <div className={`${className}`}>
      <div className="flex items-center justify-between mb-3">
        {/* Poster Info */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center relative">
            {avatar ? (
              <Image 
                src={avatar} 
                alt={name}
                fill
                className="rounded-full object-cover"
                width={40}
                height={40}
              />
            ) : (
              <User className="h-5 w-5 text-gray-600" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-xs text-gray-500 leading-none mb-0.5">Posted by</p>
            <div className="flex items-center gap-1">
              <p className="text-sm font-medium text-gray-900 truncate">{name}</p>
              {verified && (
                <Image
                  className="w-4 h-4"
                  alt="Verified"
                  src="/images/green.png"
                  srcSet=""
                  width={16}
                  height={16}
                />
              )}
            </div>
          </div>
        </div>
        
        {/* Actions Container */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Share and Wishlist Actions */}
          {showActions && (shareUrl || wishlistId) && (
            <>
              {shareUrl && (
                <ShareIcon
                  shareUrl={shareUrl}
                  title={shareTitle}
                  className="size-6 p-3"
                />
              )}
              {wishlistId && (
                <WishlistComponent {...wishlistProps}
                  className="size-6 p-3"
                 />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
