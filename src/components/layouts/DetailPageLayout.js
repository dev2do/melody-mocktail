import React from "react";
import Header from "@/components/landing/header";
import Footer from "@/components/common/Footer";

/**
 * DetailPageLayout - Reusable layout for all detail pages
 * Provides consistent structure with left content area, right sidebar, and mobile CTA
 * 
 * @param {Object} props - Component properties
 * @param {React.ReactNode} props.children - Main content to display in the left section (70% width)
 * @param {React.ReactNode} props.sidebar - Sidebar content to display in the right section (30% width)
 * @param {React.ReactNode} props.similarSection - Optional section to display below the main content (e.g., carousels)
 * @param {React.ReactNode} props.mobileCTA - Mobile CTA component to display at bottom
 * @param {React.ReactNode} props.header - Optional header component to display above main content
 * @param {string} props.className - Additional CSS classes for the container
 * @param {boolean} props.showHeader - Whether to show the header (default: true)
 * @param {boolean} props.showFooter - Whether to show the footer (default: true)
 */
export default function DetailPageLayout({ 
  children, 
  sidebar, 
  similarSection,
  mobileCTA,
  header,
  className = "",
  showHeader = true,
  showFooter = true 
}) {
  return (
    <div className={className}>
      {showHeader && <Header showSearchBar={true} isSticky={true} />}
      
      <div className="min-h-[100vh] w-full p-2">
        {/* Optional header section */}
        {header && (
          <div className="w-full px-3">
            {header}
          </div>
        )}
        
        {/* Main content area with left/right layout */}
        <div className="flex flex-col lg:flex-row lg:gap-0">
          {/* Left content area - 70% width */}
          <div className="w-full lg:w-[70%] min-h-[calc(100vh-8rem)]">
            {children}
          </div>

          {/* Right sidebar area - 30% width */}
          {sidebar && (
            <aside className="hidden lg:block w-full lg:w-[30%] px-3 py-3">
              <div className="w-full h-fit sticky top-[8rem]">
                {sidebar}
              </div>
            </aside>
          )}
        </div>

        {/* Similar/Related content section */}
        {similarSection && (
          <div className="p-2">
            {similarSection}
          </div>
        )}
      </div>

      {showFooter && <Footer />}
      
      {/* Mobile CTA */}
      {mobileCTA}
    </div>
  );
}