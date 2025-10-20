"use client";

import React, { useEffect, useState, useCallback } from "react";
import api from "@/lib/axios";
import CarouselBase from "@/components/carousels/carousel-base";
import RentalCard from "@/components/cards/rental/rental-posting";
import RentalCardSkeleton from "@/components/cards/rental/seeking/rental-seeking-skeleton";
import BlackGradientTitle from "../titles/black-gradient-title";
import SeeMore from "../CTA/see-more";

// Wrapper component to handle wishlist toggle
const RentalCardWrapper = (props) => {
  const handleWishlistToggle = () => {
    console.log("Wishlist toggle for:", props.title);
    if (props.onWishlistToggle) props.onWishlistToggle();
  };

  return <RentalCard {...props} onWishlistToggle={handleWishlistToggle} />;
};

const SimilarRentalPostsCarousel = ({ propertyId }) => {
  const [similarRentals, setSimilarRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSimilarRentals = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      if (!propertyId) throw new Error("Property ID is required");

      const response = await api.get(`/api/v1/property-seeking/similar/${propertyId}`);
      const properties = response.data?.data?.properties || [];

      if (process.env.NODE_ENV === "development") {
        console.log("Similar Rental Seeking Posts API response:", response.data);
      }

      const mappedData = [];

      properties.forEach((item) => {
        const {
          rental_type,
          room_details = [],
          property_photos = [],
          property_size,
          total_bedrooms,
          total_washrooms,
          rent_price,
          title,
        } = item;

        const baseDetails = {
          id: item.id,
          title: title || item.property_name || "Rental Property",
          images: property_photos || [],
          beds: total_bedrooms || 0,
          baths: total_washrooms || 0,
          area: property_size ? `${property_size} sq.ft` : "N/A",
          propertyType: item.property_type || "",
          rentalType: rental_type || "",
          price: rent_price ? `$${rent_price}/mo.` : "N/A",
          isPromoted: item.is_boosted || false,
          distance: item.city_center_info?.label || "Distance N/A",
          distanceMetrics: {
            car: item.city_center_info?.driving?.duration || "",
            bicycle: item.city_center_info?.bicycling?.duration || "",
            walk: item.city_center_info?.walking?.duration || "",
          },
          postedBy: item.user_role || "Anonymous",
          postedOn: item.createdAt
            ? new Date(item.createdAt).toLocaleDateString()
            : "Recently",
          is_wishlisted: item.is_wishlisted || false,
          overview: item.overview || "",
          address: item.address || {},
          propertyAmenities: item.property_amenities || [],
          billsIncluded: item.bills_included || [],
          preferences: item.preferences || {},
          tenantQuestions: item.tenant_questions || [],
        };

        if (
          rental_type === "multiple_rooms" &&
          Array.isArray(room_details) &&
          room_details.length > 0
        ) {
          // Aggregate room details for multiple_rooms type
          const totalBeds = room_details.reduce(
            (sum, room) => sum + (room.total_beds || 0),
            0
          );
          const totalBaths = room_details.reduce(
            (sum, room) => sum + (room.bath_type?.includes("attached") ? 1 : 0),
            0
          );
          const totalArea = room_details.reduce(
            (sum, room) => sum + (room.room_size || 0),
            0
          );
          // Minimum rent price among rooms (or null if none)
          const minRentPrice = room_details.reduce((min, room) => {
            if (room.rent_price == null) return min;
            return min === null
              ? room.rent_price
              : Math.min(min, room.rent_price);
          }, null);

          // Use overall property photos only (not room photos)
          const images = baseDetails.images;

          mappedData.push({
            ...baseDetails,
            beds: totalBeds,
            baths: totalBaths,
            area: totalArea > 0 ? `${totalArea} sq.ft` : baseDetails.area,
            price:
              minRentPrice !== null
                ? `$${minRentPrice}/mo.`
                : baseDetails.price,
            images,
            rentalType: rental_type,
            title: `${baseDetails.title} - Multiple Rooms`,
          });
        } else {
          const isSharedOrSingle =
            rental_type === "shared_room" || rental_type === "single_room";

          if (
            isSharedOrSingle &&
            Array.isArray(room_details) &&
            room_details.length > 0
          ) {
            // Create card for each room
            room_details.forEach((room, idx) => {
              mappedData.push({
                ...baseDetails,
                id: `${item.id}-${idx}`, // Unique key per room
                title: `${baseDetails.title} - Room ${
                  room.room_number || idx + 1
                }`,
                images:
                  room.room_photos?.length > 0
                    ? room.room_photos
                    : baseDetails.images,
                price: room.rent_price
                  ? `$${room.rent_price}/mo.`
                  : baseDetails.price,
                area: room.room_size
                  ? `${room.room_size} sq.ft`
                  : baseDetails.area,
                beds: room.total_beds || 1,
                baths: room.bath_type?.includes("attached") ? 1 : 0,
                rentalType: room.room_type || rental_type,
                preferences: {
                  ...baseDetails.preferences,
                  preferred_tenant: room.preferred_tenant,
                  preferred_gender: room.preferred_gender,
                },
                furnished: room.furnished || baseDetails.preferences?.furnished,
                roomAmenities: room.room_amenities || [],
                availableFrom: room.available_from_date,
              });
            });
          } else {
            // Fallback for entire property or incomplete room data
            mappedData.push(baseDetails);
          }
        }
      });

      setSimilarRentals(mappedData);
    } catch (err) {
      console.error("Error fetching Similar Rental Seeking Posts:", err);

      if (err.response) {
        const status = err.response.status;
        if (status === 404) {
          setError("No Similar Rental Seeking Posts found for this property");
        } else if (status === 500) {
          setError("Server error while fetching Similar Rental Seeking Posts");
        } else {
          setError(`Failed to load Similar Rental Seeking Posts (Error: ${status})`);
        }
      } else if (err.request) {
        setError("Network error - please check your connection");
      } else {
        setError(err.message || "Failed to load Similar Rental Seeking Posts");
      }
    } finally {
      setLoading(false);
    }
  }, [propertyId]);

  useEffect(() => {
    fetchSimilarRentals();
  }, [fetchSimilarRentals]);

  const commonCardProps = {
    size: "small",
  };

  // Loading state
  if (loading) {
    return (
      <div className="bg-gradient-to-r from-[#EE436B08] to-[#009CFF08] w-full pt-6 pb-8 flex flex-col items-center">
        <div className="w-full px-4 sm:px-6 max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <BlackGradientTitle variant="section-header">
              Similar Rental Seeking Posts
            </BlackGradientTitle>
          </div>
          <div className="mb-8">
            <CarouselBase
              isLoading={true}
              data={[]}
              SkeletonComponent={RentalCardSkeleton}
              CardComponent={RentalCardWrapper}
              showNavigation={false}
              className="py-4 scrollbar-hide"
              itemsPerView={{ mobile: 1, tablet: 2, desktop: 4, xl: 4 }}
              skeletonCount={6}
              cardProps={commonCardProps}
            />
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="bg-gradient-to-r from-[#EE436B08] to-[#009CFF08] w-full pt-6 pb-8 flex flex-col items-center">
        <div className="w-full px-4 sm:px-6 max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <BlackGradientTitle variant="section-header">
              Similar Rental Seeking Posts
            </BlackGradientTitle>
          </div>

          {/* Error State */}
          <div className="mb-8">
            <div className="text-center h-[22rem] flex items-center justify-center bg-white rounded-lg shadow-sm border border-gray-100">
              <div className="max-w-md mx-auto">
               
                <p className="text-gray-500 text-sm">{error}</p>
                <div className="mt-4">
                  <SeeMore
                    text="View All Rentals"
                    href="/rentals"
                    size="small"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render carousel
  return (
    <div className="bg-gradient-to-r from-[#EE436B08] to-[#009CFF08] w-full pt-6 pb-8 flex flex-col items-center">
      <div className="w-full px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <BlackGradientTitle variant="section-header">
            Similar Rental Seeking Posts
          </BlackGradientTitle>
        </div>

        <div className="mb-8">
          {similarRentals.length > 0 ? (
            <CarouselBase
              isLoading={loading}
              data={similarRentals}
              SkeletonComponent={RentalCardSkeleton}
              CardComponent={RentalCardWrapper}
              showNavigation={!loading}
              className="py-4 scrollbar-hide"
              itemsPerView={{ mobile: 1, tablet: 2, desktop: 4, xl: 4 }}
              skeletonCount={6}
              cardProps={commonCardProps}
            />
          ) : (
            <div className="text-center h-[22rem] flex items-center justify-center">
              <div className="max-w-md mx-auto">
                <div className="w-20 h-20 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                </div>
                <p className="text-gray-600 text-lg font-medium mb-2">
                  No Similar Rental Seeking Posts available
                </p>
                <p className="text-gray-500 text-sm">
                  Check back later for new listings
                </p>
                <div className="mt-4">
                  <SeeMore
                    text="View All Rentals"
                    href="/rentals"
                    size="small"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {similarRentals.length > 0 && (
          <div className="flex justify-center">
            <SeeMore
              text="View All Rentals"
              href="/rentals"
              size="small"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default SimilarRentalPostsCarousel;
