"use client";

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const CardsCarousel = ({ 
  data = [], 
  CardComponent, 
  cardProps = {},
  className = "",
  showNavigation = true,
  cardSpacing = "gap-4",
  itemsPerView = { mobile: 1, tablet: 2, desktop: 4 },
  title = "",
  containerClassName = "",
  showSeeAll = true,
  onSeeAllClick = null
}) => {
  const [currentBreakpoint, setCurrentBreakpoint] = useState('desktop');
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  
  // Touch gesture states
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftStart, setScrollLeftStart] = useState(0);

  // Minimum swipe distance for gesture recognition
  const minSwipeDistance = 50;

  const updateScrollButtons = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    const updateBreakpoint = () => {
      if (window.innerWidth < 768) {
        setCurrentBreakpoint('mobile');
      } else if (window.innerWidth < 1024) {
        setCurrentBreakpoint('tablet');
      } else {
        setCurrentBreakpoint('desktop');
      }
    };
    
    const handleResize = () => {
      updateScrollButtons();
      updateBreakpoint();
    };

    updateBreakpoint();
    
    // Add a slight delay to ensure DOM is rendered before checking scroll state
    const timeoutId = setTimeout(() => {
      updateScrollButtons();
    }, 100);

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(timeoutId);
    };
  }, [data]);

  // Global mouse event handling for desktop dragging
  useEffect(() => {
    const handleGlobalMouseMove = (e) => {
      if (isDragging) {
        handleMouseMove(e);
      }
    };

    const handleGlobalMouseUp = () => {
      if (isDragging) {
        handleMouseUp();
      }
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleGlobalMouseMove);
      document.addEventListener('mouseup', handleGlobalMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleGlobalMouseMove);
      document.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [isDragging, startX, scrollLeftStart, handleMouseMove, handleMouseUp]);

  const scrollLeft = () => {
    if (scrollRef.current) {
      const cardWidth = scrollRef.current.children[0]?.offsetWidth || 280;
      const scrollAmount = cardWidth + 16; // card width + gap
      scrollRef.current.scrollBy({
        left: -scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      const cardWidth = scrollRef.current.children[0]?.offsetWidth || 280;
      const scrollAmount = cardWidth + 16; // card width + gap
      scrollRef.current.scrollBy({
        left: scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // Touch event handlers for swipe gestures
  const handleTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
    setIsDragging(true);
    setStartX(e.targetTouches[0].clientX);
    setScrollLeftStart(scrollRef.current?.scrollLeft || 0);
    
    // Add smooth dragging effect
    if (scrollRef.current) {
      scrollRef.current.style.scrollBehavior = 'auto';
    }
  };

  const handleTouchMove = (e) => {
    if (!isDragging || !scrollRef.current) return;
    
    const currentX = e.targetTouches[0].clientX;
    const diffX = startX - currentX;
    
    // Scroll the container based on touch movement
    scrollRef.current.scrollLeft = scrollLeftStart + diffX;
    setTouchEnd(currentX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    // Restore smooth scrolling
    if (scrollRef.current) {
      scrollRef.current.style.scrollBehavior = 'smooth';
    }

    // Handle swipe gestures
    if (isLeftSwipe && canScrollRight) {
      scrollRight();
    }
    if (isRightSwipe && canScrollLeft) {
      scrollLeft();
    }

    // Reset touch states
    setIsDragging(false);
    setTouchStart(null);
    setTouchEnd(null);
  };

  // Mouse events for desktop dragging (optional enhancement)
  const handleMouseDown = (e) => {
    setIsDragging(true);
    setStartX(e.clientX);
    setScrollLeftStart(scrollRef.current?.scrollLeft || 0);
    
    if (scrollRef.current) {
      scrollRef.current.style.scrollBehavior = 'auto';
      scrollRef.current.style.cursor = 'grabbing';
    }
  };

  const handleMouseMove = useCallback((e) => {
    if (!isDragging || !scrollRef.current) return;
    
    e.preventDefault();
    const currentX = e.clientX;
    const diffX = startX - currentX;
    
    scrollRef.current.scrollLeft = scrollLeftStart + diffX;
  }, [isDragging, startX, scrollLeftStart]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    
    if (scrollRef.current) {
      scrollRef.current.style.scrollBehavior = 'smooth';
      scrollRef.current.style.cursor = 'grab';
    }
  }, []);

  const handleMouseLeave = () => {
    if (isDragging) {
      handleMouseUp();
    }
  };

  if (!data || data.length === 0) {
    return (
      <div className={containerClassName}>
        <div className="text-center py-8 text-gray-500">
          <p>Can&apos;t Find properties</p>
        </div>
      </div>
    );
  }

  if (!CardComponent) {
    return (
      <div className={containerClassName}>
        <div className="text-center py-8 text-red-500">
          <p>CardComponent prop is required</p>
        </div>
      </div>
    );
  }

  return (
    <div className={containerClassName}>
      {title && (
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
          {showSeeAll && (
            <button 
              onClick={onSeeAllClick}
              className="text-sm text-blue-600 hover:text-blue-800 font-medium cursor-pointer pr-2"
            >
              Show All
            </button>
          )}
        </div>
      )}
      
      <div className="relative min-h-[320px]">
        <div 
          ref={scrollRef}
          className={`flex overflow-x-auto scrollbar-hide ${currentBreakpoint === 'mobile' ? 'gap-0' : cardSpacing} ${className} select-none`}
          style={{ 
            scrollSnapType: 'x mandatory',
            msOverflowStyle: 'none',
            scrollbarWidth: 'none',
            cursor: isDragging ? 'grabbing' : 'grab',
            touchAction: 'pan-x'
          }}
          onScroll={updateScrollButtons}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
        >
          {data.map((item, index) => (
            <div 
              key={index} 
              className={`flex-shrink-0 ${
                currentBreakpoint === 'mobile' 
                  ? 'w-full px-2' 
                  : currentBreakpoint === 'tablet' 
                    ? 'w-1/2' 
                    : 'w-1/4'
              }`}
              style={{ scrollSnapAlign: 'start' }}
            >
              <CardComponent 
                {...item} 
                {...cardProps} 
                index={index}
              />
            </div>
          ))}
        </div>
        
        {showNavigation && data.length > itemsPerView[currentBreakpoint] && (
          <>
            {/* Left Navigation Button */}
            <Button
              variant="outline"
              size="icon"
              onClick={scrollLeft}
              disabled={!canScrollLeft}
              className={`absolute top-1/2 -translate-y-1/2 rounded-full bg-white shadow-lg border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer z-20 flex ${
                currentBreakpoint === 'mobile' 
                  ? 'left-2 h-8 w-8' 
                  : 'left-4 h-10 w-10'
              }`}
              style={{ transform: 'translateY(-50%)' }}
            >
              <ChevronLeft className={currentBreakpoint === 'mobile' ? 'h-4 w-4' : 'h-5 w-5'} />
            </Button>
            
            {/* Right Navigation Button */}
            <Button
              variant="outline"
              size="icon"
              onClick={scrollRight}
              disabled={!canScrollRight}
              className={`absolute top-1/2 -translate-y-1/2 rounded-full bg-white shadow-lg border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer z-20 flex ${
                currentBreakpoint === 'mobile' 
                  ? 'right-2 h-8 w-8' 
                  : 'right-4 h-10 w-10'
              }`}
              style={{ transform: 'translateY(-50%)' }}
            >
              <ChevronRight className={currentBreakpoint === 'mobile' ? 'h-4 w-4' : 'h-5 w-5'} />
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

export default CardsCarousel;