"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import RentalCardSkeleton from "@/components/cards/rental/seeking/rental-seeking-skeleton";
import api from "@/lib/axios";
import RentalCard from "@/components/cards/rental/rental-posting";

const WishlistRentalsPage = () => {
  const router = useRouter();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchWishlistRentals = async () => {
    setLoading(true);
    try {
      // 👈 OPTIONAL: Add cache-buster if your API caches responses (prevents stale data)
      const timestamp = Date.now();
      const response = await api.get(`/api/v1/wishlist?type=rental&t=${timestamp}`);
      
      if (response.data && response.data.data) {
        const mapped = (response.data.data.rental || []).map((item) => ({
          id: item.id || item._id,
          images: item.property_photos || [],
          title: item.title || item.property_name || "Rental Property",
          distance: `${item.address?.city}, ${item.address?.state}` || "Location not specified",
          beds: item.total_bedrooms || 0,
          baths: item.total_washrooms || 0,
          area: item.property_size ? `${item.property_size} sqft` : "Area not specified",
          price: item.rent_price ? `$${item.rent_price}` : "Price not specified",
          isPromoted: item.is_boosted || false,
          isNew: item.isNew || false,
          status : item.status || "",
          isWishlisted: item.is_wishlisted ?? true, // 👈 Dynamic from API (allows icon to update after refetch)
          amenities: item.property_amenities || [],
          postedBy: item.posted_by?.name || "Anonymous",
          distanceMetrics: {
            car: item.city_center_info?.driving?.duration || "",
            bicycle: item.city_center_info?.bicycling?.duration || "",
            walk: item.city_center_info?.walking?.duration || "",
          },
          propertyType: item.property_type || "",
          rentalType: item.rental_type || "",
        }));
        setListings(mapped);
      } else {
        setListings([]);
      }
    } catch (err) {
      console.error("Failed to fetch rental wishlist:", err);
      setListings([]); // Empty on error
    } finally {
      setLoading(false);
    }
  };

  // 👈 SIMPLIFIED: Refetch API immediately on any successful wishlist action (add/remove)
  const handleWishlistUpdate = () => {
    console.log("Wishlist action success - refetching list..."); // 👈 DEBUG: Check console to confirm trigger
    fetchWishlistRentals(); // Full refetch from server
  };

  useEffect(() => {
    fetchWishlistRentals();
  }, []);

  return (
    <div className="min-h-screen">
      {loading ? (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
          {Array.from({ length: 8 }).map((_, index) => (
            <RentalCardSkeleton key={index} size={"small"} />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="flex items-center justify-center min-h-[400px] w-full">
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
              <Heart className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No rental properties in your wishlist
            </h3>
            <p className="text-gray-500 text-sm">
              Save rental properties you&apos;re interested in to keep track of them
            </p>
          </div>
        </div>
      ) : (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
          {listings.map((item, index) => (
            <div
              key={item.id || index}
              className="transition-all duration-200"
            >
              <RentalCard
                id={item.id}
                images={item.images}
                title={item.title}
                distance={item.distance}
                beds={item.beds}
                baths={item.baths}
                area={item.area}
                price={item.price}
                isPromoted={item.isPromoted}
                isNew={item.isNew}
                status={item.status}
                isWishlisted={item.isWishlisted} // 👈 Dynamic (updates after refetch)
                redirectUrl={typeof window !== "undefined" ? window.location.origin + `/rentals/posting/${item.id}` : ""}
                openInNewTab={true}
                // 👈 Pass simple callback (triggered on wishlist success via RentalCard forwarding)
                handleWishlist={handleWishlistUpdate}
                onCardClick={(rentalData) => {
                  router.push(`/rentals/posting/${rentalData.id}`);
                }}
                handleMoreDetails={(e) => {
                  e.stopPropagation();
                  router.push(`/rentals/posting/${item.id}`);
                }}
                size="small"
                amenities={item.amenities}
                postedBy={item.postedBy}
                distanceMetrics={item.distanceMetrics}
                itemType="property_id"
                propertyType={item.propertyType}
                rentalType={item.rentalType}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default WishlistRentalsPage;
