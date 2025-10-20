"use client";

import Link from "next/link";

// Helper function to strip HTML tags
const stripHTML = (html) => {
  if (!html) return "";
  return html.replace(/<[^>]+>/g, "").trim();
};

// Format date string example: September 18, 2025
const formatDate = (dateString) => {
  if (!dateString) return "";
  const options = { year: "numeric", month: "long", day: "numeric" };
  const date = new Date(dateString);
  return date.toLocaleDateString(undefined, options);
};

// Helper function to capitalize only the first letter
const capitalizeFirst = (str) => {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

const BlogCard = ({ data, variant = "cardUI", size = "small" }) => {
  if (!data || !data.image) {
    return <div>Loading...</div>;
  }

  // Helper function for size-based classes (only for cardUI variant)
  // Adjusted for mobile view (small size): smaller heights, widths optimized for mobile (full width with max cap),
  // text sizes matching referenced code (text-xs for labels/values, compact padding/button)
  const getSizeClasses = () => {
    // Validate size for robustness
    const validSize = ["small", "medium"].includes(size) ? size : "small";
    
    if (validSize === "medium") {
      return {
        cardMaxWidth: "max-w-md",
        imageHeight: "h-48",
        contentPadding: "p-5",
        contentHeight: "h-[260px]",
        titleText: "text-base",
        descText: "text-sm",
        bottomSpacing: "mt-4 pt-4",
        tagsWidth: "w-64",
        tagPadding: "px-2 py-0.5",
        buttonPadding: "py-2 text-sm",
        metaText: "text-sm",
      };
    }

    // Default: small (mobile-optimized: full width up to 320px, compact height ~280px total, text-xs like referenced code)
    return {
      cardMaxWidth: "w-full max-w-xs", // Full width on mobile, capped at xs for consistency
      imageHeight: "h-32", // 128px height, compact for mobile
      contentPadding: "p-3", // Slightly reduced padding for mobile density
      contentHeight: "h-[170px]", // Reduced from 180px for tighter mobile layout
      titleText: "text-xs", // Matched to referenced code's text-xs for small size (was text-sm)
      descText: "text-xs", // Kept text-xs, matches priceLabel/priceValue in referenced code
      bottomSpacing: "mt-2 pt-2", // Reduced spacing for mobile
      tagsWidth: "w-full", // Full width on mobile to allow wrapping/scroll without fixed constraint
      tagPadding: "px-1 py-0.25", // Smaller padding for compact tags on mobile
      buttonPadding: "py-1 px-6 text-xs", // Directly matched to referenced CardFooterCTA small size
      metaText: "text-xs", // For any meta like date/author, matched to postByText/priceLabel
    };
  };

  const sizeClasses = getSizeClasses();

  if (variant === "listing") {
    return (
      <Link href={`/blogs/blogDetail/${data.id}`}>
        <span className="block h-auto">
          <div className="flex p-2 border rounded-[10px] mx-auto w-[90%] lg:w-auto flex-col md:flex-row md:items-start md:space-x-6">
            {/* Image section */}
            <div className="relative flex-shrink-0 w-full md:w-[300px] h-[120px] lg:h-[200px] rounded overflow-hidden">
              <img
                src={data.image}
                alt={data.title}
                className="w-full h-full rounded-[10px] object-cover"
                loading="lazy"
              />
              {/* Assuming first tag is category label like in image */}
              {data.tags && data.tags.length > 0 && (
                <span className="absolute top-2 left-2 bg-black text-white text-xs px-2 py-0.5 font-semibold uppercase whitespace-nowrap">
                  {data.tags[0]}
                </span>
              )}
            </div>

            {/* Main content */}
            <div className="flex flex-col mt-4 md:mt-0 h-[200px] justify-between">
              {/* Author and Date */}
              <div className="text-xs text-gray-400  tracking-widest mb-1">
                by{" "}
                <span className="text-[#EE436B] font-semibold">
                  {capitalizeFirst(data.author || data.by || "Unknown")}
                </span>{" "}
                | {formatDate(data.createdAt || data.publishedDate)}
              </div>

              {/* Title */}
              <h2 className="font-bold text-sm  lg:text-lg leading-snug text-black mb-2 line-clamp-2 cursor-pointer">
                {data.title}
              </h2>

              {/* Description */}
              <p className="text-gray-700 text-xs lg:text-sm max-w-xl line-clamp-3 leading-relaxed mb-2 ">
                {stripHTML(data.content)}
              </p>

              {/* Read full story */}
              <div>
                <span className="text-[#EE436B] text-xs text-end font-semibold  cursor-pointer">
                  Read More
                </span>
              </div>
            </div>

            {/* Tags on right side */}
            {/* {data.tags && (
              <div className="hidden md:block w-48 pl-6">
                <div className="bg-black text-white text-sm p-3 mb-4">
                  For any feedback, write to us at editor@housing.com.
                </div>
                <ol className="list-decimal text-purple-700 space-y-1 text-sm">
                  {data.tags.map((tag, idx) => (
                    <li key={idx}>{tag}</li>
                  ))}
                </ol>
              </div>
            )} */}
          </div>
        </span>
      </Link>
    );
  }

  // Default card UI variant (with size handling, mobile adjustments applied)
  return (
    <Link href={`/blogs/blogDetail/${data.id}`}>
      <span className={`block ${sizeClasses.cardMaxWidth} mx-auto bg-white rounded-lg shadow-md overflow-hidden cursor-pointer`}>
        {/* Image */}
        <div className={`w-full ${sizeClasses.imageHeight} overflow-hidden rounded-t-lg`}>
          <img
            src={data.image}
            alt={data.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>

        {/* Content */}
        <div className={`${sizeClasses.contentPadding} flex flex-col justify-between ${sizeClasses.contentHeight}`}>
          {/* Title */}
          <h2 className={`${sizeClasses.titleText} font-semibold text-black leading-snug line-clamp-2`}>
            {data.title}
          </h2>

          {/* Description */}
          <p className={`mt-2 ${sizeClasses.descText} text-gray-600 leading-relaxed line-clamp-3`}>
            {stripHTML(data.content)}
          </p>

          {/* Bottom info: tags + Read More (styled like referenced footer CTA for mobile) */}
    <div className={`${sizeClasses.bottomSpacing} border-t border-gray-200 flex items-center justify-between w-full text-xs text-gray-500`}>
  
  {/* Tags container with fixed width and horizontal scroll */}
  <div className="w-[70%] overflow-x-auto whitespace-nowrap scrollbar-hide">
    <div className="flex gap-2">
      {data.tags?.map((tag, idx) => (
        <span
          key={idx}
          className={`bg-gray-500 text-white ${sizeClasses.tagPadding} rounded whitespace-nowrap font-semibold inline-block`}
        >
          {tag}
        </span>
      ))}
    </div>
  </div>

  {/* Read More button - stays aligned right */}
  <span 
    className={`bg-[#EE436B] hover:bg-[#A8324F] text-white font-medium rounded-full cursor-pointer whitespace-nowrap ${sizeClasses.buttonPadding} inline-block ml-2`}
  >
    Read More
  </span>
</div>

        </div>
      </span>
    </Link>
  );
};

export default BlogCard;
