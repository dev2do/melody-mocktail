"use client";
import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Bed, Bath, Square } from "lucide-react";
import CardCarousel from "@/components/carousels/card-image-carousel";
import { useRouter } from "next/navigation";
import { transformPropertyForCard } from "@/api/utils/transformers";
import PerformanceStatsSection from "@/components/userDashbord/shared/PerformanceStatsSection";
import DashboardCardFooter from "@/components/userDashbord/shared/DashboardCardFooter";
import { RiImageLine } from "react-icons/ri";
import DisablePostDialog from "@/components/dialogs/DisablePostDialog";
import { dashboardAPI } from "@/lib/api-utils";
import { toast } from "react-toastify";

// Utility function to format status for display
const formatStatus = (status) => {
  if (!status) return "Draft";
  return status.split("_").map(word =>
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(" ");
};

// Utility function to format property and rental types
const formatPropertyType = (type) => {
  if (!type || type === "N/A" || type === "") return "Not specified";
  return type.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
};

// Utility function to format date for display
const formatPublishedDate = (dateString) => {
  if (!dateString) return "Not set";
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  } catch (error) {
    return "Not set";
  }
};


const RentalListCard = ({ data, isPropertySeeking = false, onPostStatusChange }) => {
  const router = useRouter();
  const [showDisableDialog, setShowDisableDialog] = useState(false);
  const [isDisabling, setIsDisabling] = useState(false);
  const [shouldPrefetchImages, setShouldPrefetchImages] = useState(false);

  // Utility function to truncate text to specified number of words
  const truncateToWords = (text, maxWords = 20) => {
    if (!text) return "";
    const words = text.trim().split(/\s+/);
    if (words.length <= maxWords) return text;
    return words.slice(0, maxWords).join(" ") + "...";
  };

  // Transform data using centralized transformer
  const transformedData = isPropertySeeking ? data : transformPropertyForCard(data);
  // Extract transformed properties with fallbacks
  const id = transformedData?.id || data?.id || data?._id;
  const images = data?.property_photos || [];
  const title = data?.property_name || "Rental Property";
  const distance = transformedData?.address || transformedData?.distance ||
    `${data?.address?.city}, ${data?.address?.state}` || "Location not specified";
  const beds = transformedData?.beds || data?.total_bedrooms || 0;
  const baths = typeof transformedData?.baths === 'string'
    ? transformedData.baths
    : `${transformedData?.baths || data?.total_washrooms || 0} Baths`;
  const area = transformedData?.area ||
    (data?.property_size ? `${data?.property_size} sq.ft` : "Area not specified");
  const price = transformedData?.price ||
    (data?.rent_price ? `$${data?.rent_price}/mo` : "Price not specified");
  const isPromoted = transformedData?.isPromoted || data?.is_boosted || false;
  const status = (data?.status=="not_available" ? "In Active": data?.status )|| "draft";
  const propertyType = transformedData?.propertyType || data?.property_type || "";
  const rentalType = transformedData?.rentalType || data?.rental_type || "";
  const viewCount = data?.view_count || 0;
  const wishlistCount = data?.wishlist_count || 0;
  const publishedAt = data?.published_at || null;
  const interestedCount = data?.total_interest_requests || 0;

  const handleCardClick = (e) => {
    e.preventDefault();
    if (id) {
      const url = isPropertySeeking
        ? `/user/housing/seeking/${id}/edit`
        : `/user/housing/rental/${id}/edit`;
      router.push(url);
    }
  };

  const handleDisablePost = async (reason) => {
    setIsDisabling(true);
    try {
      await dashboardAPI.disablePost(id, "rental", reason);
      toast.success("Post disabled successfully");
      setShowDisableDialog(false);
      if (onPostStatusChange) {
        onPostStatusChange(id, "not_available");
      }
    } catch (error) {
      console.error("Error disabling post:", error);
      toast.error("Failed to disable post. Please try again.");
    } finally {
      setIsDisabling(false);
    }
  };

  return (
    <article
      className="bg-white rounded-lg overflow-hidden w-full h-[22rem] cursor-pointer flex flex-col mx-auto shadow-md transition-shadow flex-shrink-0 border border-transparent transition-all duration-200 ease-in-out"
      style={{ fontSize: "0.68rem" }}
      onClick={handleCardClick}
      onMouseEnter={() => setShouldPrefetchImages(true)}
    >
      {/* Image Carousel Section */}
      <div className="relative h-[10rem] overflow-hidden bg-gradient-to-br from-[#EE436B]/5 to-[#009CFF]/10" onClick={(e) => {
        if (images && images.length > 0) {
          e.stopPropagation();
        }
      }}>
        {images && images.length > 0 ? (
          <CardCarousel
            images={images}
            className="h-full"
            showIndicators={true}
            showNavigation={true}
            prefetchAllImages={shouldPrefetchImages}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center py-2 px-2">
            <div className="text-center">
              <div className="mb-3">
                <RiImageLine className="w-12 h-12 mx-auto text-gray-300" />
              </div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">
                No Images Available
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                There are no images to display in this carousel.
              </p>
            </div>
          </div>
        )}

        {isPromoted && (
          <div className="absolute top-0 left-0 bg-gradient-to-r w-24 text-center from-yellow-400 to-orange-400 text-orange-700 text-xs px-3 py-1 rounded-br-xl">
            Boosted
          </div>
        )}

        {/* Status Badge */}
        <Badge className="absolute top-0 right-0 bg-green-600 rounded-none rounded-bl-md py-1">
          {formatStatus(status)}
        </Badge>

        {/* Published Date Badge */}
        <div className="absolute bottom-0 left-0 bg-black/70 text-white text-[0.6rem] px-2 py-1 rounded-tr-md">
          Published: {formatPublishedDate(publishedAt)}
        </div>
      </div>

      {/* Content Section */}
      <div className="p-[0.5rem] space-y-[0.375rem] flex-1 flex flex-col justify-between">
        {/* Title and Location */}
        <header>
          <h2 className="text-[0.8rem] font-semibold text-gray-900 line-clamp-1 whitespace-nowrap overflow-hidden text-ellipsis">
            {truncateToWords(title, 20)}
          </h2>

          <div className="flex items-center justify-between gap-[0.25rem] p-[0.25rem] text-gray-500">
            <p className="text-[0.6rem] whitespace-nowrap overflow-hidden text-ellipsis">
              {distance}
            </p>
          </div>
        </header>

        {/* Property Features */}
        <div className="flex gap-[0.25rem] flex-wrap">
          <Badge
            variant="secondary"
            className="bg-gray-100 text-gray-700 px-[0.375rem] py-[0.125rem] text-[0.65rem] rounded-full"
          >
            <Bed className="h-[0.625rem] w-[0.625rem] mr-[0.125rem] rounded-full" />
            {beds} {beds === 1 ? 'Bed' : 'Beds'}
          </Badge>
          <Badge
            variant="secondary"
            className="bg-gray-100 text-gray-700 px-[0.375rem] py-[0.125rem] text-[0.65rem] rounded-full"
          >
            <Bath className="h-[0.625rem] w-[0.625rem] mr-[0.125rem] rounded-full" />
            {typeof baths === 'string' ? baths : `${baths} Baths`}
          </Badge>
          <Badge
            variant="secondary"
            className="bg-gray-100 text-gray-700 px-[0.375rem] py-[0.125rem] text-[0.65rem] rounded-full"
          >
            <Square className="h-[0.625rem] w-[0.625rem] mr-[0.125rem]" />
            {area}
          </Badge>
        </div>

        {/* Property Information Section */}
        {/* {(propertyType || rentalType) && ( */}
          <div className="bg-gray-50 p-1.5 rounded-lg">
            <div className="grid grid-cols-2 gap-1">
                <div>
                  <p className="text-[0.55rem] text-gray-500 font-medium">
                    Property Type
                  </p>
                  <p className="text-[0.65rem] font-semibold text-gray-900">
                    { propertyType ? formatPropertyType(propertyType):"Not specified"}
                  </p>
                </div>
              {/* {rentalType && ( */}
                <div>
                  <p className="text-[0.55rem] text-gray-500 font-medium">
                    Rental Type
                  </p>
                  <p className="text-[0.65rem] font-semibold text-gray-900">
                    {propertyType ? formatPropertyType(rentalType) : "Not specified"}
                  </p>
                </div>
            </div>
          </div>


        {/* Performance Stats Section */}
        <PerformanceStatsSection
          viewCount={viewCount}
          interestedCount={interestedCount}
          wishlistCount={wishlistCount}
        />

        {/* Footer */}
        <DashboardCardFooter
          priceLabel="Price"
          priceValue={price}
          onEditClick={(e) => {
            e.stopPropagation();
            const url = isPropertySeeking
              ? `/user/housing/seeking/${id}/edit`
              : `/user/housing/rental/${id}/edit`;
            router.push(url);
          }}
        />
      </div>
      <DisablePostDialog
        isOpen={showDisableDialog}
        onClose={() => setShowDisableDialog(false)}
        onConfirm={handleDisablePost}
        postType="rental"
        isLoading={isDisabling}
      />
    </article>
  );
};

export default RentalListCard;