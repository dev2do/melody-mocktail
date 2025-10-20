"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/bread-crumbs";

const DetailsBreadcrumbs = ({ 
  transformedData, 
  apiResponse,
  className = "", 
  colorConfig = {} 
}) => {
  const router = useRouter();
  
  // Get rental type display name
  const getRentalTypeDisplayName = (rentalType) => {
    switch (rentalType) {
      case "entire_property":
      case "entire_apartment":
        return "Entire Property";
      case "single_room":
        return "Single Room";
      case "multiple_rooms":
        return "Multiple Rooms";
      case "shared_room":
        return "Shared Room";
      default:
        return "Property";
    }
  };

  // Get property name from transformed data
  const getPropertyName = () => {
    return transformedData?.title || "Property Details";
  };

  console
  // Navigation handlers
  const handleNavigation = (path) => {
    router.push(path);
  };

  const rentalTypeDisplay = getRentalTypeDisplayName(transformedData?.rentalType);
  const propertyName = getPropertyName();

  // Determine page type based on URL or data
  const isSeekingPage = transformedData?.pageType === 'seeking' || 
                        (typeof window !== 'undefined' && window.location.pathname.includes('/seeking/'));
  
  const isTravelCompanionPage = transformedData?.pageType === 'travel-companion-seeking' ||
                                (typeof window !== 'undefined' && window.location.pathname.includes('/travel-companion/'));

  // Define breadcrumb structure based on page type
  const breadcrumbItems = isTravelCompanionPage ? [
    {
      label: "Travel Companion",
      href: "/travel-companion",
      isLast: false
    },
    {
      label: "Seeking",
      href: "/travel-companion/seeking",
      isLast: false
    },
    // {
    //   label: transformedData?.route || "Travel Route",
    //   href: null,
    //   isLast: false
    // },
    {
      label: propertyName,
      href: null, // Current page
      isLast: true
    }
  ] : [
    {
      label: "Rentals",
      // href: "",
      isLast: false
    },
    {
      label: isSeekingPage ? "Seeking" : "Posting",
      href: isSeekingPage ? "/rentals/seeking" : "/rentals/posting",
      isLast: false
    },
    {
      label: rentalTypeDisplay,
      href: `${isSeekingPage ? '/rentals/seeking' : '/rentals/posting'}?view=list&rental_type=${transformedData?.rentalType || 'property'}`,
      isLast: false
    },
    {
      label: propertyName,
      href: null, // Current page
      isLast: true
    }
  ];

  const defaultColorConfig = {
    linkColor: "text-muted-foreground hover:text-foreground",
    activeColor: "text-foreground",
    separatorColor: "text-muted-foreground",
    ...colorConfig
  };

  return (
    <div className={`${className}`}>
      <Breadcrumb>
        <BreadcrumbList>
          {breadcrumbItems.map((item, index) => (
            <React.Fragment key={index}>
              <BreadcrumbItem>
                {(item.isLast || !item.href) ? (
                  <BreadcrumbPage className={defaultColorConfig.activeColor}>
                    {item.label}
                  </BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link 
                      href={item.href}
                      className={defaultColorConfig.linkColor}
                      onClick={(e) => {
                        if (item.href) {
                          e.preventDefault();
                          handleNavigation(item.href);
                        }
                      }}
                    >
                      {item.label}
                    </Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {!item.isLast && (
                <BreadcrumbSeparator className={defaultColorConfig.separatorColor} />
              )}
            </React.Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>
    </div>
  );
};

export default DetailsBreadcrumbs;