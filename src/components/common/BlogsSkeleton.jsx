import React from "react";
import { cn } from "@/lib/utils"; // Assuming you have cn utility; if not, replace with direct className concatenation

const BlogsSkeleton = ({ rows = 2, variant = "cardUI", size = "small" }) => {
  // Validate props for robustness
  const validVariant = ["cardUI", "listing"].includes(variant) ? variant : "cardUI";
  const validSize = ["small", "medium"].includes(size) ? size : "small";

  // For cardUI: Generate rows * 4 skeletons (to fill md:grid-cols-4)
  // For listing: Generate exactly 'rows' skeletons (one per horizontal listing item)
  const total = validVariant === "cardUI" ? rows * 4 : rows;
  const skeletons = Array.from({ length: total });

  // Helper for cardUI size-based skeleton classes (mimics BlogCard's getSizeClasses)
  const getCardSkeletonClasses = () => {
    if (validSize === "medium") {
      return {
        card: "w-full max-w-md mx-auto bg-white rounded-lg shadow-md overflow-hidden animate-pulse",
        image: "w-full h-48 bg-gray-300 rounded-t-lg", // Matches h-48 for medium
        content: "p-5 flex flex-col justify-between h-[260px]", // Matches contentPadding and contentHeight
        title: "h-5 bg-gray-300 rounded w-3/4 mb-2", // Slightly taller for text-base
        descLine1: "h-4 bg-gray-300 rounded w-full mb-1", // Adjusted for text-sm
        descLine2: "h-4 bg-gray-300 rounded w-5/6 mb-1",
        descLine3: "h-4 bg-gray-300 rounded w-4/5", // Third line for line-clamp-3
        bottom: "border-t border-gray-200 mt-4 pt-4 flex items-center justify-between w-full",
        tagsContainer: "flex flex-wrap gap-1 items-center overflow-x-auto scrollbar-hide flex-shrink-0 w-64",
        tag: (width) => `h-4 bg-gray-300 rounded w-${width} inline-block`, // Matches px-2 py-0.5
        button: "h-8 w-24 bg-gray-300 rounded-full", // Matches py-2 text-sm button
      };
    }

    // Default: small (mobile-optimized, matches BlogCard small size)
    return {
      card: "w-full max-w-xs mx-auto bg-white rounded-lg shadow-md overflow-hidden animate-pulse",
      image: "w-full h-32 bg-gray-300 rounded-t-lg", // Matches h-32
      content: "p-3 flex flex-col justify-between h-[170px]", // Matches contentPadding and contentHeight
      title: "h-4 bg-gray-300 rounded w-3/4 mb-2", // For text-xs line-clamp-2
      descLine1: "h-3 bg-gray-300 rounded w-full mb-1", // First line of description (text-xs)
      descLine2: "h-3 bg-gray-300 rounded w-5/6", // Second/third lines for line-clamp-3 effect
      bottom: "border-t border-gray-200 mt-2 pt-2 flex items-center justify-between w-full",
      tagsContainer: "flex flex-wrap gap-1 items-center overflow-x-auto scrollbar-hide flex-shrink-0 max-w-full",
      tag: (width) => `h-3 bg-gray-300 rounded w-${width} inline-block`, // Smaller for px-1 py-0.25
      button: "h-6 w-20 bg-gray-300 rounded-full", // Matches py-1 px-6 text-xs button
    };
  };

  // Helper for listing skeleton classes (fixed, ignores size; mimics BlogCard listing)
  const getListingSkeletonClasses = () => ({
    container: "block h-auto p-2 border rounded-[10px] mx-auto w-[90%] lg:w-auto animate-pulse bg-white",
    inner: "flex flex-col md:flex-row md:items-start md:space-x-6",
    image: "relative flex-shrink-0 w-full md:w-[300px] h-[120px] lg:h-[200px] rounded overflow-hidden bg-gray-300",
    imageTag: "absolute top-2 left-2 h-5 w-16 bg-gray-400 rounded", // Mimics category badge
    content: "flex flex-col mt-4 md:mt-0 h-[200px] justify-between",
    meta: "h-3 bg-gray-300 rounded w-1/2 mb-1", // Author + date line (text-xs)
    title: "h-4 bg-gray-300 rounded w-full mb-2", // For text-sm lg:text-lg, line-clamp-2 (use two lines)
    titleLine2: "h-4 bg-gray-300 rounded w-11/12 mt-1",
    descLine1: "h-3 bg-gray-300 rounded w-full mb-1", // For text-xs lg:text-sm, line-clamp-3
    descLine2: "h-3 bg-gray-300 rounded w-5/6 mb-1",
    descLine3: "h-3 bg-gray-300 rounded w-4/5",
    readMore: "h-3 bg-gray-300 rounded w-16 self-end", // Simple text link (text-xs)
  });

  if (validVariant === "listing") {
    const listingClasses = getListingSkeletonClasses();
    return (
      <div className="space-y-6"> {/* Vertical stack for multiple listings */}
        {skeletons.map((_, idx) => (
          <div key={idx} className={cn(listingClasses.container)}>
            <div className={cn(listingClasses.inner)}>
              {/* Image section with optional tag overlay */}
              <div className={cn(listingClasses.image)}>
                {/* Tag badge skeleton (assuming first tag exists) */}
                <div className={cn(listingClasses.imageTag)} />
              </div>

              {/* Main content */}
              <div className={cn(listingClasses.content)}>
                {/* Author and Date skeleton */}
                <div className={cn(listingClasses.meta)} />

                {/* Title skeleton (two lines for line-clamp-2) */}
                <div className={cn(listingClasses.title)} />
                <div className={cn(listingClasses.titleLine2)} />

                {/* Description skeleton (three lines for line-clamp-3) */}
                <div className={cn(listingClasses.descLine1)} />
                <div className={cn(listingClasses.descLine2)} />
                <div className={cn(listingClasses.descLine3)} />

                {/* Read full story skeleton */}
                <div className={cn(listingClasses.readMore)} />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Default: cardUI variant (grid of compact cards)
  const cardClasses = getCardSkeletonClasses();
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 space-y-6 xl:space-y-0 xl:gap-4">
      {skeletons.map((_, idx) => (
        <div key={idx} className={cn(cardClasses.card)}>
          {/* Image skeleton - Top section */}
          <div className={cn(cardClasses.image)} />

          {/* Content skeleton - Bottom section */}
          <div className={cn(cardClasses.content)}>
            {/* Title skeleton */}
            <div className={cn(cardClasses.title)} />

            {/* Description skeleton - Lines to mimic line-clamp-3 (2-3 lines based on size) */}
            <div className={cn(cardClasses.descLine1)} />
            {validSize === "medium" && <div className={cn(cardClasses.descLine2)} />}
            <div className={cn(cardClasses.descLine2)} />

            {/* Bottom info: tags + Read More skeleton */}
            <div className={cn(cardClasses.bottom)}>
              {/* Tags skeleton - 2-3 small spans to mimic flex-wrap tags */}
              <div className={cn(cardClasses.tagsContainer)}>
                <div className={cn(cardClasses.tag("8"))} /> {/* First tag */}
                <div className={cn(cardClasses.tag("10"))} /> {/* Second tag */}
                {validSize === "medium" && <div className={cn(cardClasses.tag("12"))} />} {/* Third for medium */}
              </div>
              
              {/* Read More button skeleton */}
              <div className={cn(cardClasses.button)} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default BlogsSkeleton;
