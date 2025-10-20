"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import RentalCardSkeleton from "@/components/cards/rental/seeking/rental-seeking-skeleton"
import api from "@/lib/axios";
import RentalSeekingCards from "@/components/cards/rental/seeking/rental-seeking";

const WishlistSeekingPage = () => {
  const router = useRouter();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchWishlistSeeking = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/v1/wishlist?type=seeking');
      if (response.data && response.data.data) {
        const seekingTypeLabels = {
          "shared_room": "Shared Room",
          "single_room": "Single Room",
          "entire_property": "Entire Property",
          "multiple_rooms": "Multiple Rooms"
        };

        const mapped = (response.data.data.seeking || []).map((item) => ({
          id: item.id || item._id,
          title: item.title || "Rental Request",
          locations: Array.isArray(item.preferred_location)
            ? item.preferred_location.join(", ")
            : item.preferred_location || "Location not specified",
          moveInDate: item.preferred_move_in_date
            ? new Date(item.preferred_move_in_date).toLocaleDateString()
            : "Flexible",
          gender: item.preferred_gender ?
            item.preferred_gender.charAt(0).toUpperCase() + item.preferred_gender.slice(1) : "Any",
          roomType: Array.isArray(item.seeking_type)
            ? item.seeking_type.map(type => seekingTypeLabels[type] || type).join(", ")
            : seekingTypeLabels[item.seeking_type] || item.seeking_type || "Any room type",
          budget: item.rent_budget ? `${item.rent_budget}` : "Budget not specified",
          people: item.preferred_no_of_people || "Not specified",
          leaseType: item.stay_duration || "Flexible",
          postedBy: item.posted_by?.name || "Anonymous",
          status : item.status || " ",
          postedOn: item.posted_on
            ? new Date(item.posted_on).toLocaleDateString()
            : item.seekingExpiryAt
              ? new Date(item.seekingExpiryAt).toLocaleDateString()
              : "Recently",
          isBoosted: item.is_boosted || false,
          is_wishlisted: item.is_wishlisted || false,
        }));
        setListings(mapped);
      }
    } catch (err) {
      console.error("Failed to fetch seeking wishlist:", err);
      setListings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlistSeeking();
  }, []);

  const handleWishlistUpdate = () => {
    fetchWishlistSeeking(); // Refresh list when item is removed from wishlist
  };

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
              No seeking requests in your wishlist
            </h3>
            <p className="text-gray-500 text-sm">
              Save seeking requests you&apos;re interested in to keep track of them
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
              <RentalSeekingCards
                data={item}
                id={item.id}
                locations={item.locations}
                moveInDate={item.moveInDate}
                gender={item.gender}
                roomType={item.roomType}
                budget={item.budget}
                people={item.people}
                postedOn={item.postedOn}
                isPromoted={item.isBoosted}
                status={item.status}
                isWishlisted={true}
                redirectUrl={typeof window !== "undefined" ? window.location.origin + `/rentals/seeking/${item.id}` : ""}
                onWishlistToggle={handleWishlistUpdate}
                onCardClick={(listingData) => {
                  router.push(`/rentals/seeking/${listingData.id}`);
                }}
                size="small"
                handleMoreDetails={(e) => {
                  e.stopPropagation();
                  router.push(`/rentals/seeking/${item.id}`);
                }}
                idKey="propertySeeking_id"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default WishlistSeekingPage;