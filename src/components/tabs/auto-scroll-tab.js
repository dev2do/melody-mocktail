"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";

const AutoScrollTab = ({
  tabs = [],
  className = "",
  tabClassName = "",
  contentClassName = "",
  indicatorColor = "bg-[#EE436B]",
  stickyTop = "0",
  offsetTop = 100,
  dashboard = false,
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });
  const [isScrolling, setIsScrolling] = useState(false);

  const tabRefs = useRef([]);
  const sectionRefs = useRef([]);
  const tabContainerRef = useRef(null);
  const observerRef = useRef(null);
  const scrollTimeoutRef = useRef(null);

  // Throttled scroll handler to prevent excessive updates
  const updateIndicator = useCallback((index) => {
    const activeTabEl = tabRefs.current[index];
    if (activeTabEl && tabContainerRef.current) {
      const containerRect = tabContainerRef.current.getBoundingClientRect();
      const tabRect = activeTabEl.getBoundingClientRect();

      setIndicatorStyle({
        left: tabRect.left - containerRect.left,
        width: tabRect.width,
      });
    }
  }, []);

  // Handle tab click - smooth scroll to section
  const handleTabClick = useCallback(
    (index) => {
      setIsScrolling(true);
      setActiveTab(index);

      const targetSection = sectionRefs.current[index];
      if (targetSection) {
        const offsetPosition = targetSection.offsetTop - offsetTop;

        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth",
        });

        // Reset scrolling flag after animation completes
        if (scrollTimeoutRef.current) {
          clearTimeout(scrollTimeoutRef.current);
        }
        scrollTimeoutRef.current = setTimeout(() => {
          setIsScrolling(false);
        }, 800);
      }
    },
    [offsetTop]
  );

  // Set up Intersection Observer for auto-scroll detection
  useEffect(() => {
    if (tabs.length === 0) return;

    const observerOptions = {
      root: null,
      rootMargin: `-${offsetTop}px 0px -50% 0px`,
      threshold: 0.1,
    };

    observerRef.current = new IntersectionObserver((entries) => {
      if (isScrolling) return; // Don't update during programmatic scrolling

      let maxVisibility = 0;
      let mostVisibleIndex = 0;

      entries.forEach((entry) => {
        const index = sectionRefs.current.findIndex(
          (ref) => ref === entry.target
        );

        if (index !== -1 && entry.intersectionRatio > maxVisibility) {
          maxVisibility = entry.intersectionRatio;
          mostVisibleIndex = index;
        }
      });

      if (maxVisibility > 0.1) {
        setActiveTab(mostVisibleIndex);
      }
    }, observerOptions);

    // Observe all sections
    sectionRefs.current.forEach((section) => {
      if (section && observerRef.current) {
        observerRef.current.observe(section);
      }
    });

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [tabs.length, isScrolling, offsetTop]);

  // Update indicator when active tab changes
  useEffect(() => {
    updateIndicator(activeTab);
  }, [activeTab, updateIndicator]);

  // Handle window resize to update indicator position
  useEffect(() => {
    const handleResize = () => {
      updateIndicator(activeTab);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [activeTab, updateIndicator]);

  if (!tabs || tabs.length === 0) {
    return (
      <div className="w-full p-8 text-center text-gray-500">
        No tabs provided. Please pass an array of tab objects with id, label,
        and content.
      </div>
    );
  }

  return (
    <div className={`w-full ${className} z-40`}>
      {/* Sticky Tab Navigation */}
      <div
        className={`${
          dashboard ? "" : "sticky"
        } bg-white/95 border-b border-gray-200 z-sticky-tabs  sticky-smooth`}
        style={{ top: stickyTop }}
      >
        <div
          ref={tabContainerRef}
          className="relative flex items-center justify-start md:justify-start gap-2 px-4 py-2 md:px-2 md:py-3 overflow-x-auto scrollbar-hide "
        >
          {tabs.map((tab, index) => (
            <button
              key={tab.id}
              ref={(el) => (tabRefs.current[index] = el)}
              className={`
                relative py-3 px-4 md:py-1 md:px-2 text-sm md:text-sm font-medium whitespace-nowrap
                transition-colors duration-300 cursor-pointer focus:outline-none rounded-sm
                ${
                  activeTab === index
                    ? "text-[#EE436B]"
                    : "text-gray-600 hover:text-gray-900"
                }
                ${tabClassName}
              `}
              onClick={() => handleTabClick(index)}
              role="tab"
              aria-selected={activeTab === index}
              aria-controls={`section-${tab.id}`}
              tabIndex={activeTab === index ? 0 : -1}
            >
              {tab.label}
            </button>
          ))}

          {/* Animated Indicator */}
          <div
            className={`absolute bottom-0 h-0.5 transition-all duration-300 ease-out ${indicatorColor}`}
            style={{
              left: `${indicatorStyle.left}px`,
              width: `${indicatorStyle.width}px`,
            }}
          />
        </div>
      </div>

      {/* Content Sections */}
      <div className={`w-full ${contentClassName}`}>
        {tabs.map((tab, index) => (
          <section
            key={tab.id}
            ref={(el) => (sectionRefs.current[index] = el)}
            id={`section-${tab.id}`}
            className="w-full"
            role="tabpanel"
            aria-labelledby={`tab-${tab.id}`}
          >
            {tab.content}
          </section>
        ))}
      </div>
    </div>
  );
};

export default AutoScrollTab;
