"use client";

import { useState, useEffect, useCallback, useRef } from 'react';

export const useHeaderHeight = (headerSelector = '[data-header]') => {
  const [headerHeight, setHeaderHeight] = useState(0);
  const observerRef = useRef(null);
  const timeoutRef = useRef(null);

  const measureHeaderHeight = useCallback(() => {
    const headerElement = document.querySelector(headerSelector) || 
                         document.querySelector('.header-container') ||
                         document.querySelector('[class*="header"]');
    
    if (headerElement) {
      const height = headerElement.getBoundingClientRect().height;
      setHeaderHeight(Math.ceil(height));
    }
  }, [headerSelector]);

  useEffect(() => {
    // Initial measurement
    measureHeaderHeight();

    // Setup ResizeObserver for dynamic height changes
    if (typeof window !== 'undefined' && window.ResizeObserver) {
      observerRef.current = new ResizeObserver(() => {
        // Debounce to prevent excessive updates
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        
        timeoutRef.current = setTimeout(() => {
          measureHeaderHeight();
        }, 100);
      });

      const headerElement = document.querySelector(headerSelector) || 
                           document.querySelector('.header-container') ||
                           document.querySelector('[class*="header"]');
      
      if (headerElement) {
        observerRef.current.observe(headerElement);
      }
    }

    // Fallback: Listen to window resize
    const handleResize = () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(measureHeaderHeight, 100);
    };

    window.addEventListener('resize', handleResize);
    
    // Also measure on scroll to handle dynamic header changes
    window.addEventListener('scroll', measureHeaderHeight, { passive: true });

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', measureHeaderHeight);
    };
  }, [measureHeaderHeight, headerSelector]);

  return {
    headerHeight,
    refreshHeight: measureHeaderHeight
  };
};

export default useHeaderHeight;