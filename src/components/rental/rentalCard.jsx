"use client"
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Bed, Bath, Square } from "lucide-react";
import CardCarousel from "@/components/carousels/card-image-carousel";
import ShareIcon from "@/components/share/share-icon";

const sampleImages = [
  "https://picsum.photos/id/100/300/200",
  "https://picsum.photos/id/101/300/200",
  "https://picsum.photos/id/102/300/200",
  "https://picsum.photos/id/103/300/200",
  "https://picsum.photos/id/104/300/200",
  "https://picsum.photos/id/105/300/200",
  "https://picsum.photos/id/106/300/200",
  "https://picsum.photos/id/107/300/200",
  "https://picsum.photos/id/108/300/200",
  "https://picsum.photos/id/109/300/200"
]

export default function RentalCard({
  images = sampleImages,
  title = "Rental Home In Brandon, Florida",
  distance = "1.4 Min From City Center",
  beds = 3,
  baths = 2,
  area = "1200 sq.ft",
  price = "$350/mo",
  isPromoted = true,
  isNew = true,
  isWishlisted = false,
  redirectUrl = 'jnjn',
  openInNewTab = true,
  handleWishlist = () => {},
  handleShare = () => {},
  handleMoreDetails: handleMoreDetailsProp = null
}) {
  const [shouldPrefetchImages, setShouldPrefetchImages] = useState(false);

  // Handler for more details button
  const handleMoreDetails = (e) => {
    e.stopPropagation();
    if (handleMoreDetailsProp) {
      handleMoreDetailsProp(e);
      return;
    }
    if (!redirectUrl) return;
    if (openInNewTab) {
      window.open(redirectUrl, '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = redirectUrl;
    }
  };

  const handleWishlistClick = (e) => {
    e.stopPropagation();
    handleWishlist(e);
  };

  const handleShareClick = (e) => {
    e.stopPropagation();
    handleShare(e);
  };

  return (
    <article
      className="bg-white rounded-md  overflow-hidden w-full max-w-[280px] hover:shadow-lg transition-shadow cursor-pointer border-1 hover:scale-105 transition-transform"
      style={{ fontSize: '0.78rem' }}
      onMouseEnter={() => setShouldPrefetchImages(true)}
    >
      {/* Image Carousel Section */}
      <div className="relative h-32">
        <CardCarousel
          images={images}
          className="h-full"
          showIndicators={true}
          showNavigation={true}
          prefetchAllImages={shouldPrefetchImages}
        />
        
        {/* Badges overlay */}
        <div className="absolute top-2 left-2 flex gap-1.5">
          {isPromoted && (
            <Badge variant="default" className="bg-yellow-400 text-black hover:bg-yellow-500 px-1.5 py-0.5 text-[0.65rem]">
              Promoted
            </Badge>
          )}
          {isNew && (
            <Badge variant="default" className="bg-green-500 text-white hover:bg-green-600 px-1.5 py-0.5 text-[0.65rem]">
              New
            </Badge>
          )}
        </div>
        
        {/* Action buttons */}
        <div className="absolute top-2 right-2 flex gap-1.5">
          <Button size="icon" variant="ghost" className="bg-white/90 hover:bg-white size-6 p-1 border-1 cursor-pointer" onClick={handleWishlistClick}>
            <Heart className="h-3 w-3" color={isWishlisted ? '#ef4444' : '#000'} fill={isWishlisted ? '#ef4444' : 'none'} />
            <span className="sr-only">Add to wishlist</span>
          </Button>
          <ShareIcon 
            shareUrl={redirectUrl}
            title={title}
          />
        </div>
      </div>

      {/* Content Section */}
      <div className="p-2 space-y-2">
        {/* Title and Location */}
        <header>
          <h2 className="text-base font-semibold text-gray-900 line-clamp-1">
            {title}
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            {distance}
          </p>
        </header>

        {/* Property Features */}
        <div className="flex gap-1.5 flex-wrap">
          <Badge variant="secondary" className="bg-gray-100 text-gray-700 px-1.5 py-0.5 text-[0.7rem]">
            <Bed className="h-2.5 w-2.5 mr-0.5" />
            {beds} Beds
          </Badge>
          <Badge variant="secondary" className="bg-gray-100 text-gray-700 px-1.5 py-0.5 text-[0.7rem]">
            <Bath className="h-2.5 w-2.5 mr-0.5" />
            {baths} Baths
          </Badge>
          <Badge variant="secondary" className="bg-gray-100 text-gray-700 px-1.5 py-0.5 text-[0.7rem]">
            <Square className="h-2.5 w-2.5 mr-0.5" />
            {area}
          </Badge>
        </div>

        {/* Price and Action */}
        <footer className="flex items-center justify-between pt-1">
          <div>
            <p className="text-[0.65rem] text-gray-500">starts from</p>
            <p className="text-lg font-bold text-gray-900">{price}</p>
          </div>
          <Button className="bg-[#EE436B] hover:bg-[#A8324F] text-white px-3 py-1 text-[0.8rem] min-h-0 min-w-0 h-7 cursor-pointer" onClick={handleMoreDetails}>
            View Details
          </Button>
        </footer>
      </div>
    </article>
  );
}