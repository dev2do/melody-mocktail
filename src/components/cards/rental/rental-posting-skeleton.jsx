"use client";
import { Skeleton } from "@/components/ui/skeleton";

export default function RentalPostingSkeleton({ size = "small" }) {
  const getSizeClasses = () => {
    switch (size) {
      case "medium":
        return {
          container: "bg-white rounded-lg overflow-hidden w-[22rem] h-[22rem] shadow-lg transition-shadow",
          imageHeight: "h-[6rem]",
          padding: "p-[0.5rem] sm:p-[0.75rem] md:p-[1rem]",
          spacing: "space-y-1.5",
        };
      case "large":
        return {
          container: "bg-white rounded-lg overflow-hidden w-full max-w-[43.75rem] h-[15rem] shadow-lg transition-shadow flex",
          imageHeight: "h-[15rem]",
          padding: "p-[0.75rem] space-y-[0.75rem]",
        };
      default: // small
        return {
          container: "bg-white rounded-lg overflow-hidden w-[18rem] h-[19rem] shadow-md transition-shadow",
          imageHeight: "h-[5rem]",
          padding: "p-[0.5rem] sm:p-[0.75rem] space-y-1",
        };
    }
  };

  const sizeClasses = getSizeClasses();

  if (size === "large") {
    return (
      <article className={sizeClasses.container}>
        {/* Image Section */}
        <div className="relative w-1/2">
          <div className={`relative ${sizeClasses.imageHeight} bg-gradient-to-br from-[#EE436B]/5 to-[#009CFF]/10`}>
            <Skeleton className="h-full w-full" />
            
            {/* Badges overlay */}
            <div className="absolute top-0 left-0 flex gap-[0.375rem]">
              <Skeleton className="h-[1.375rem] w-16" />
            </div>

            {/* Action buttons */}
            <div className="absolute top-2 right-2 flex gap-1.5">
              <Skeleton className="h-8 w-8 rounded-full" />
              <Skeleton className="h-8 w-8 rounded-full" />
            </div>
          </div>
        </div>

        {/* Content Section */}
        <div className="w-1/2 p-[0.75rem] space-y-[0.75rem] flex flex-col justify-between">
          <div className="space-y-[0.75rem]">
            {/* Title and Location */}
            <div>
              <Skeleton className="h-5 w-3/4 mb-2" />
              <div className="flex items-center gap-[0.375rem]">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3 w-8" />
                <Skeleton className="h-3 w-8" />
              </div>
            </div>

            {/* Property Features */}
            <div className="flex gap-[0.375rem] flex-wrap">
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-6 w-18 rounded-full" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>

            {/* Amenities */}
            <div className="flex gap-1.5 flex-wrap">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-6 w-6 rounded" />
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="mt-auto">
            <div className="flex items-center justify-between pt-1 px-2 border-t border-gray-100">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <div className="min-w-0 flex-1">
                  <Skeleton className="h-3 w-8 mb-1" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <Skeleton className="h-3 w-12 mb-1" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
            <div className="pt-1.5">
              <Skeleton className="h-8 w-full rounded-full" />
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className={`${sizeClasses.container} cursor-pointer flex flex-col mx-auto`}>
      {/* Image Section */}
      <div className={`relative ${sizeClasses.imageHeight} bg-gradient-to-br from-[#EE436B]/5 to-[#009CFF]/10 flex-shrink-0`}>
        <Skeleton className="h-full w-full rounded-t-lg" />
        
        {/* Badges overlay */}
        <div className="absolute top-0 left-0 flex gap-1.5">
          <Skeleton className="h-5 w-16 rounded" />
        </div>

        {/* Action buttons */}
        <div className="absolute top-2 right-2 flex gap-1.5">
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="h-8 w-8 rounded-full" />
        </div>
      </div>

      {/* Content Section */}
      <div className={`${sizeClasses.padding} flex-1 flex flex-col justify-between`}>
        {/* Title and Location */}
        <div className="space-y-2">
          <Skeleton className={`h-${size === "medium" ? "5" : "4"} w-3/4`} />
          <div className="flex items-center justify-between gap-1.5">
            <Skeleton className="h-3 w-20" />
            {size === "medium" && (
              <div className="flex items-center gap-2">
                <Skeleton className="h-3 w-8" />
                <Skeleton className="h-3 w-8" />
              </div>
            )}
          </div>
        </div>

        {/* Property Features */}
        <div className={`flex ${size === "medium" ? "gap-2" : "gap-1.5"} flex-wrap`}>
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-14 rounded-full" />
          <Skeleton className="h-6 w-18 rounded-full" />
        </div>

        {/* Amenities for Medium */}
        {size === "medium" && (
          <div className="flex gap-1.5 flex-wrap">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-6 w-6 rounded" />
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="mt-auto">
          <div className={`flex items-center justify-between ${size === "medium" ? "pt-1 px-2" : "pt-1 px-2"} border-t border-gray-100`}>
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <div className="min-w-0 flex-1">
                <Skeleton className="h-2 w-8 mb-1" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <Skeleton className="h-2 w-12 mb-1" />
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
          <div className={size === "medium" ? "pt-1.5" : "pt-1.5"}>
            <Skeleton className={`${size === "medium" ? "h-8" : "h-7"} w-full rounded-full`} />
          </div>
        </div>
      </div>
    </article>
  );
}