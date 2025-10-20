"use client";
import { Skeleton } from "@/components/ui/skeleton";

export default function PopularCitySkeleton() {
  return (
    <div className='relative w-[108px] h-[108px] sm:w-[220px] sm:h-[220px] rounded-md overflow-hidden'>
      {/* Background Image Skeleton */}
      <Skeleton className="absolute inset-0 w-full h-full" />
      
      {/* Content Overlay Skeleton - Black gradient overlay simulation */}
      <div className='absolute inset-0 bg-gradient-to-b from-black/10 via-black/30 to-black/70'>
        {/* City Name Skeleton */}
        <div className='absolute inset-0 flex flex-col items-center justify-end text-center px-1 sm:px-2 pb-2 sm:pb-4'>
          <Skeleton className="h-3 sm:h-4 w-16 sm:w-24 mb-2" />
          <Skeleton className="h-2 sm:h-3 w-12 sm:w-16" />
        </div>
      </div>
    </div>
  );
}