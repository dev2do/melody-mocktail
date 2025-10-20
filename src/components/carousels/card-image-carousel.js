"use client";

import React, { useState, useCallback, useRef } from 'react'; // Added useRef import
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { RiErrorWarningLine } from 'react-icons/ri';
import Image from 'next/image';

const CardCarousel = ({
  images = [],
  className = "",
  showIndicators = true,
  showNavigation = true,
  autoPlay = false,
  autoPlayInterval = 3000,
  prefetchAllImages = false
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [brokenImages, setBrokenImages] = useState(new Set());
  // Replaced useState with useRef for synchronous touch tracking
  const touchStartRef = useRef(null);
  const touchEndRef = useRef(null);
  const hasPreloadedAllRef = useRef(false);

  const goToPrevious = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex === 0 ? images.length - 1 : prevIndex - 1
    );
  };

  const goToNext = useCallback(() => {
    setCurrentIndex((prevIndex) => 
      prevIndex === images.length - 1 ? 0 : prevIndex + 1
    );
  }, [images.length]);

  const goToSlide = (index) => {
    setCurrentIndex(index);
  };

  // Auto play functionality
  React.useEffect(() => {
    if (autoPlay && images.length > 1) {
      const interval = setInterval(goToNext, autoPlayInterval);
      return () => clearInterval(interval);
    }
  }, [autoPlay, autoPlayInterval, images.length, goToNext]);

  // Prefetch all images when hover is triggered on parent card
  React.useEffect(() => {
    if (!prefetchAllImages || !images || images.length === 0) return;
    if (hasPreloadedAllRef.current) return; // Already prefetched

    const prefetchLinks = [];

    // Prefetch all images
    images.forEach((imageUrl, index) => {
      // Skip current image as it's already loaded
      if (index === currentIndex) return;

      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.as = 'image';
      link.href = imageUrl;
      document.head.appendChild(link);
      prefetchLinks.push(link);
    });

    hasPreloadedAllRef.current = true;

    // Cleanup: remove prefetch links on unmount
    return () => {
      prefetchLinks.forEach(link => {
        if (link.parentNode) {
          document.head.removeChild(link);
        }
      });
    };
  }, [prefetchAllImages, images, currentIndex]);

  // Prefetch next and previous images for faster loading
  React.useEffect(() => {
    if (!images || images.length <= 1) return;
    if (hasPreloadedAllRef.current) return; // Skip if all images already prefetched

    const prefetchLinks = [];

    // Calculate next and previous indices
    const nextIndex = currentIndex === images.length - 1 ? 0 : currentIndex + 1;
    const prevIndex = currentIndex === 0 ? images.length - 1 : currentIndex - 1;

    // Prefetch next image
    const nextLink = document.createElement('link');
    nextLink.rel = 'prefetch';
    nextLink.as = 'image';
    nextLink.href = images[nextIndex];
    document.head.appendChild(nextLink);
    prefetchLinks.push(nextLink);

    // Prefetch previous image
    const prevLink = document.createElement('link');
    prevLink.rel = 'prefetch';
    prevLink.as = 'image';
    prevLink.href = images[prevIndex];
    document.head.appendChild(prevLink);
    prefetchLinks.push(prevLink);

    // Cleanup: remove prefetch links when index changes or component unmounts
    return () => {
      prefetchLinks.forEach(link => {
        if (link.parentNode) {
          document.head.removeChild(link);
        }
      });
    };
  }, [currentIndex, images]);

  // Handle keyboard navigation
  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      goToPrevious();
    } else if (event.key === 'ArrowRight') {
      goToNext();
    }
  };

  // Handle image loading errors
  const handleImageError = (imageIndex) => {
    setBrokenImages(prev => new Set([...prev, imageIndex]));
  };

  // Minimum swipe distance to trigger navigation (in pixels) - adjustable
  const minSwipeDistance = 50;

  // Handle touch start
  const handleTouchStart = (e) => {
    touchEndRef.current = null; // Reset end position
    touchStartRef.current = e.targetTouches[0].clientX; // Synchronous ref update
  };

  // Handle touch move
  const handleTouchMove = (e) => {
    if (!touchStartRef.current) return;
    touchEndRef.current = e.targetTouches[0].clientX; // Synchronous ref update
  };

  // Handle touch end - improved with refs and vertical tolerance
  const handleTouchEnd = (e) => {
    if (!touchStartRef.current || !touchEndRef.current) return;

    const distance = touchStartRef.current - touchEndRef.current;
    const absDistance = Math.abs(distance);

    // Optional: Add vertical tolerance (track Y if needed; here we assume horizontal-only for simplicity)
    // If you want to ignore vertical swipes, capture yStart/yEnd similarly and check if Math.abs(yDistance) > absDistance

    if (absDistance < minSwipeDistance) return; // Too short, ignore

    // Prevent default only after confirming a swipe (avoids blocking all touches)
    e.preventDefault();

    const isLeftSwipe = distance > 0; // Swiping left (to next)
    const isRightSwipe = distance < 0; // Swiping right (to previous)

    if (isLeftSwipe) {
      goToNext();
    } else if (isRightSwipe) {
      goToPrevious();
    }

    // Reset for next gesture
    touchStartRef.current = null;
    touchEndRef.current = null;
  };

  if (!images || images.length === 0) {
    return (
      <div className={className}>
        {/* Empty state - you can add a placeholder here if needed */}
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-lg group ${className}`}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      tabIndex={0}
      role="region"
      aria-label="Image carousel"
    >
      {/* Main image container */}
      <div className="relative w-full h-full">
        {brokenImages.has(currentIndex) ? (
          // Fallback UI for broken images
          <div className="w-full h-full flex flex-col items-center justify-center bg-gray-100 text-gray-500">
            <RiErrorWarningLine className="w-12 h-12 mb-3 text-gray-400" /> {/* Fixed h-4 to h-12 for better visibility */}
            <p className="text-xs font-normal mb-1">Unable to show image</p>
          </div>
        ) : (
          <Image
            src={images[currentIndex]}
            alt={`Image ${currentIndex + 1} of ${images.length}`}
            fill
            className="object-cover transition-opacity duration-300"
            onError={() => handleImageError(currentIndex)}
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        )}
        
        {/* Navigation arrows */}
        {showNavigation && images.length > 1 && (
          <>
            <button
              onClick={goToPrevious}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-1.5 shadow-md transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-4 h-4 text-gray-700" />
            </button>
            
            <button
              onClick={goToNext}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-1.5 shadow-md transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
              aria-label="Next image"
            >
              <ChevronRight className="w-4 h-4 text-gray-700" />
            </button>
          </>
        )}

        {/* Image counter */}
        {images.length > 1 && (
          <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
            {currentIndex + 1} / {images.length}
          </div>
        )}
      </div>

      {/* Indicators */}
      {showIndicators && images.length > 1 && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentIndex 
                  ? 'bg-white' 
                  : 'bg-white/50 hover:bg-white/75'
              }`}
              aria-label={`Go to image ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CardCarousel;
