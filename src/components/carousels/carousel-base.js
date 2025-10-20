"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const getCardClasses = (itemsCount) => {
  switch (itemsCount) {
    case 1:
      return "w-full"; // Single card takes full width
    case 2:
      return "w-[calc(50%-0.25rem)]"; // Two cards: 50% minus half gap
    case 3:
      return "w-[calc(33.333%-0.333rem)]"; // Three cards: 33.33% minus gap proportion
    case 4:
      return "w-[calc(25%-0.375rem)]"; // Four cards: 25% minus gap proportion
    case 5:
      return "w-[calc(20%-0.4rem)]"; // Five cards: 20% minus gap proportion
    default:
      return "w-[calc(25%-0.375rem)]"; // Default to 4-card layout
  }
};

const CarouselBase = ({
  children = [],
  data = [],
  isLoading = false,
  SkeletonComponent = null,
  CardComponent = null,
  showNavigation = true,
  className = "",
  autoPlay = false,
  autoPlayInterval = 3000,
  loop = false,
  showIndicators = true,
  itemsPerView = { mobile: 1, tablet: 3, desktop: 4, xl: 5 },
  onSlideChange = null,
  initialIndex = 0,
  skeletonCount = 6,
  cardProps = {},
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [currentBreakpoint, setCurrentBreakpoint] = useState("mobile");
  const scrollRef = useRef(null);

  // Touch gesture states
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);
  const [touchStartY, setTouchStartY] = useState(null);
  const [touchEndY, setTouchEndY] = useState(null);

  const minSwipeDistance = 50;
  const maxVerticalDistance = 30; // Maximum vertical movement to still consider horizontal swipe

  // Handle children vs data/skeleton rendering
  const childrenArray = React.useMemo(() => {
    if (children && children.length > 0) {
      return React.Children.toArray(children);
    }

    if (isLoading && SkeletonComponent) {
      return Array.from({ length: skeletonCount }, (_, index) => (
        <SkeletonComponent key={`skeleton-${index}`} {...cardProps} />
      ));
    }

    if (data && data.length > 0 && CardComponent) {
      return data.map((item, index) => (
        <CardComponent key={item.id || index} {...item} {...cardProps} />
      ));
    }

    return [];
  }, [
    children,
    isLoading,
    data,
    SkeletonComponent,
    CardComponent,
    skeletonCount,
    cardProps,
  ]);

  const totalItems = childrenArray.length;

  // Update current breakpoint and items per view
  useEffect(() => {
    const updateBreakpoint = () => {
      if (window.innerWidth < 768) {
        setCurrentBreakpoint("mobile");
      } else if (window.innerWidth < 1024) {
        setCurrentBreakpoint("tablet");
      } else if (window.innerWidth < 1600) {
        setCurrentBreakpoint("desktop");
      } else {
        setCurrentBreakpoint("xl");
      }
    };

    updateBreakpoint();
    window.addEventListener("resize", updateBreakpoint);
    return () => window.removeEventListener("resize", updateBreakpoint);
  }, []);

  const scrollToIndex = useCallback(
    (index) => {
      if (scrollRef.current) {
        const containerWidth = scrollRef.current.clientWidth;
        const itemWidth = containerWidth / itemsPerView[currentBreakpoint];
        const scrollPosition = index * itemWidth;

        scrollRef.current.scrollTo({
          left: scrollPosition,
          behavior: "smooth",
        });
      }
    },
    [itemsPerView, currentBreakpoint]
  );

  const goToPrevious = useCallback(() => {
    const itemsVisible = itemsPerView[currentBreakpoint];
    let newIndex;

    if (loop) {
      newIndex =
        currentIndex === 0
          ? Math.max(0, totalItems - itemsVisible)
          : Math.max(0, currentIndex - 1);
    } else {
      newIndex = Math.max(0, currentIndex - 1);
    }

    setCurrentIndex(newIndex);
    onSlideChange?.(newIndex);
    scrollToIndex(newIndex);
  }, [
    currentIndex,
    totalItems,
    itemsPerView,
    currentBreakpoint,
    loop,
    onSlideChange,
    scrollToIndex,
  ]);

  const goToNext = useCallback(() => {
    const itemsVisible = itemsPerView[currentBreakpoint];
    let newIndex;

    if (loop) {
      newIndex =
        currentIndex >= totalItems - itemsVisible
          ? 0
          : Math.min(totalItems - itemsVisible, currentIndex + 1);
    } else {
      newIndex = Math.min(totalItems - itemsVisible, currentIndex + 1);
    }

    setCurrentIndex(newIndex);
    onSlideChange?.(newIndex);
    scrollToIndex(newIndex);
  }, [
    currentIndex,
    totalItems,
    itemsPerView,
    currentBreakpoint,
    loop,
    onSlideChange,
    scrollToIndex,
  ]);

  const goToSlide = (index) => {
    setCurrentIndex(index);
    onSlideChange?.(index);
    scrollToIndex(index);
  };

  // Auto play functionality
  useEffect(() => {
    if (autoPlay && totalItems > 1) {
      const interval = setInterval(() => {
        goToNext();
      }, autoPlayInterval);
      return () => clearInterval(interval);
    }
  }, [autoPlay, autoPlayInterval, totalItems, goToNext]);

  // Keyboard navigation
  const handleKeyDown = (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goToPrevious();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goToNext();
    }
  };

  // Touch event handlers
  const handleTouchStart = (e) => {
    setTouchEnd(null);
    setTouchEndY(null);
    setTouchStart(e.targetTouches[0].clientX);
    setTouchStartY(e.targetTouches[0].clientY);
  };

  const handleTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
    setTouchEndY(e.targetTouches[0].clientY);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd || !touchStartY || !touchEndY) {
      return;
    }

    const horizontalDistance = touchStart - touchEnd;
    const verticalDistance = Math.abs(touchStartY - touchEndY);
    
    // Only trigger carousel navigation if:
    // 1. Horizontal swipe distance is significant enough
    // 2. Vertical movement is minimal (user is not trying to scroll vertically)
    const isLeftSwipe = horizontalDistance > minSwipeDistance && verticalDistance < maxVerticalDistance;
    const isRightSwipe = horizontalDistance < -minSwipeDistance && verticalDistance < maxVerticalDistance;

    if (isLeftSwipe) {
      goToNext();
    } else if (isRightSwipe) {
      goToPrevious();
    }

    setTouchStart(null);
    setTouchEnd(null);
    setTouchStartY(null);
    setTouchEndY(null);
  };

  if (!childrenArray || childrenArray.length === 0) {
    return (
      <div
        className={`flex items-center justify-center py-8 text-gray-500 ${className}`}
      >
        <p>No items to display</p>
      </div>
    );
  }

  const itemsVisible = itemsPerView[currentBreakpoint];
  const showLeftNav = showNavigation && (loop || currentIndex > 0);
  const showRightNav =
    showNavigation && (loop || currentIndex < totalItems - itemsVisible);

  // Mobile-specific rendering
  const renderMobileCarousel = () => (
    <div
      className={`relative group ${className} `}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="region"
      aria-label="Carousel"
      aria-live="polite"
    >
      {/* Mobile carousel container */}
      <div
        ref={scrollRef}
        className="flex overflow-x-auto scrollbar-hide px-4"
        style={{
          scrollSnapType: "x mandatory",
          msOverflowStyle: "none",
          scrollbarWidth: "none",
          touchAction: "pan-x pan-y",
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {childrenArray.map((child, index) => (
          <div
            key={index}
            className="flex-shrink-0 w-full px-4 py-2"
            style={{ scrollSnapAlign: "center" }}
            aria-label={`Item ${index + 1} of ${totalItems}`}
          >
            <div className="mx-auto max-w-sm">{child}</div>
          </div>
        ))}
      </div>

      {/* Mobile Navigation Buttons */}
      {showLeftNav && (
        <button
          onClick={goToPrevious}
          className="absolute left-1 top-1/2 -translate-y-1/2 bg-white/95 hover:bg-white rounded-full p-1.5 shadow-md transition-all opacity-80 hover:opacity-100 z-10 border border-gray-200"
          aria-label="Previous slide"
          disabled={!loop && currentIndex === 0}
        >
          <ChevronLeft className="w-4 h-4 text-gray-700" />
        </button>
      )}

      {showRightNav && (
        <button
          onClick={goToNext}
          className="absolute right-1 top-1/2 -translate-y-1/2 bg-white/95 hover:bg-white rounded-full p-1.5 shadow-md transition-all opacity-80 hover:opacity-100 z-10 border border-gray-200"
          aria-label="Next slide"
          disabled={!loop && currentIndex >= totalItems - itemsVisible}
        >
          <ChevronRight className="w-4 h-4 text-gray-700" />
        </button>
      )}

      {/* Mobile Indicators */}
      {showIndicators && totalItems > 1 && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
          {Array.from({ length: totalItems }, (_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-1.5 h-1.5 rounded-full transition-all ${
                currentIndex === index
                  ? "bg-white"
                  : "bg-white/50 hover:bg-white/75"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );

  // Desktop/Tablet-specific rendering
  const renderDesktopCarousel = () => (
    <div
      className={`relative group ${className}`}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="region"
      aria-label="Carousel"
      aria-live="polite"
    >
      {/* Desktop carousel container */}
      <div
        ref={scrollRef}
        className={`flex overflow-x-auto scrollbar-hide  ${
          itemsVisible > 1 ? "gap-1 md:gap-2 mb-8" : ""
        }  pr-4 ${
          totalItems <= itemsVisible ? "justify-center" : "justify-start"
        } py-2`}
        style={{
          scrollSnapType: "x mandatory",
          msOverflowStyle: "none",
          scrollbarWidth: "none",
          touchAction: "pan-x pan-y",
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {childrenArray.map((child, index) => (
          <div
            key={index}
            className={`flex-shrink-0 ${getCardClasses(itemsVisible)}`}
            style={{ scrollSnapAlign: "center" }}
            aria-label={`Item ${index + 1} of ${totalItems}`}
          >
            {child}
          </div>
        ))}
      </div>

      {/* Desktop Navigation Buttons */}
      {showLeftNav && (
        <button
          onClick={goToPrevious}
          className="absolute left-1 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-2 shadow-lg transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 z-10 border border-gray-200"
          aria-label="Previous slide"
          disabled={!loop && currentIndex === 0}
        >
          <ChevronLeft className="w-5 h-5 text-gray-700" />
        </button>
      )}

      {showRightNav && (
        <button
          onClick={goToNext}
          className="absolute right-1 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full p-2 shadow-lg transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 z-10 border border-gray-200"
          aria-label="Next slide"
          disabled={!loop && currentIndex >= totalItems - itemsVisible}
        >
          <ChevronRight className="w-5 h-5 text-gray-700" />
        </button>
      )}

      {/* Desktop Indicators */}
      {showIndicators && totalItems > itemsVisible && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {Array.from(
            { length: Math.ceil(totalItems / itemsVisible) },
            (_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`w-2 h-2 rounded-full transition-all ${
                  Math.floor(currentIndex / itemsVisible) === index
                    ? "bg-white"
                    : "bg-white/50 hover:bg-white/75"
                }`}
                aria-label={`Go to slide group ${index + 1}`}
              />
            )
          )}
        </div>
      )}
    </div>
  );

  // Conditional rendering based on breakpoint
  return currentBreakpoint === "mobile"
    ? renderMobileCarousel()
    : renderDesktopCarousel();
};

export default CarouselBase;
