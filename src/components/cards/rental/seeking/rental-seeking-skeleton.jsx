"use client";
import { Skeleton } from "@/components/ui/skeleton";

export default function RentalCardSkeleton({ size = "small" }) {
  const getSizeClasses = () => {
    switch (size) {
      case "medium":
        return {
          container: "bg-white rounded-md overflow-hidden w-full max-w-[22rem] h-[22rem] border border-transparent",
          imageHeight: "h-[6rem]",
          padding: "p-[0.5rem] sm:p-[0.75rem] md:p-[1rem] space-y-1.5",
        };
      case "large":
        return {
          container: "bg-white rounded-md overflow-hidden w-full max-w-[43.75rem] h-[15rem] border border-transparent flex",
          imageHeight: "h-[15rem]",
          padding: "p-[0.75rem] space-y-[0.75rem]",
        };
      default: // small
        return {
          container: "bg-white rounded-md overflow-hidden w-full max-w-[18rem] h-[19rem] border border-transparent",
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
          <div className={`relative ${sizeClasses.imageHeight}`}>
            <Skeleton className="h-full w-full" />
            
            {/* Badges overlay */}
            <div className="absolute top-[0.5rem] left-[0.5rem] flex gap-[0.375rem]">
              <Skeleton className="h-[1.375rem] w-16" />
              <Skeleton className="h-[1.375rem] w-12" />
            </div>

            {/* Action buttons */}
            <div className="absolute top-[0.5rem] right-[0.5rem] flex gap-[0.375rem]">
              <Skeleton className="h-[1.5rem] w-[1.5rem] rounded-full" />
              <Skeleton className="h-[1.5rem] w-[1.5rem] rounded-full" />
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
                <Skeleton className="h-3 w-8" />
              </div>
            </div>

            {/* Property Features */}
            <div className="flex gap-[0.5rem] flex-wrap">
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-6 w-18" />
              <Skeleton className="h-6 w-20" />
            </div>

            {/* Amenities */}
            <div className="flex gap-1.5 flex-wrap">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-6 w-6 rounded" />
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between pt-[0.5rem] border-t">
            <div>
              <Skeleton className="h-3 w-16 mb-1" />
              <Skeleton className="h-4 w-20" />
            </div>
            <div>
              <Skeleton className="h-3 w-16 mb-1" />
              <Skeleton className="h-5 w-16" />
            </div>
            <Skeleton className="h-[2rem] w-20" />
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className={`${sizeClasses.container} cursor-pointer flex flex-col mx-auto`}>
      {/* Image Section */}
      <div className={`relative ${sizeClasses.imageHeight} flex-shrink-0`}>
        <Skeleton className="h-full w-full rounded-t-md" />
        
        {/* Badges overlay */}
        <div className="absolute top-2 left-2 flex gap-1.5">
          <Skeleton className="h-5 w-16 rounded" />
          <Skeleton className="h-5 w-10 rounded" />
        </div>

        {/* Action buttons */}
        <div className="absolute top-2 right-2 flex gap-1.5">
          <Skeleton className="h-6 w-6 rounded-full" />
          <Skeleton className="h-6 w-6 rounded-full" />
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
        <div className={`flex items-end justify-between mt-auto ${size === "medium" ? "pt-1.5" : "pt-1"}`}>
          {size === "medium" ? (
            <>
              <div className="flex items-center gap-2">
                <div>
                  <Skeleton className="h-2 w-12 mb-1" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
              <div>
                <Skeleton className="h-2 w-12 mb-1" />
                <Skeleton className="h-4 w-16" />
              </div>
              <Skeleton className="h-8 w-20 rounded-full" />
            </>
          ) : (
            <>
              <div>
                <Skeleton className="h-2 w-16 mb-1" />
                <Skeleton className="h-5 w-20" />
              </div>
              <Skeleton className="h-7 w-24 rounded-full" />
            </>
          )}
        </div>
      </div>
    </article>
  );
}