"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { TravelCompanionCardSkeleton } from "@/components/ui/travel-companion-card-skeleton";
import api from "@/lib/axios";
import TravelCompanionCard from "@/components/cards/travel/travel-companion";

const WishlistCompanionPage = () => {
  const router = useRouter();
  const [companions, setCompanions] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchWishlistCompanions = async () => {
    setLoading(true);
    try {

      const timestamp = Date.now();
      const response = await api.get(`/api/v1/wishlist?type=companion&t=${timestamp}`);
      if (response.data && response.data.data) {
        const mapped = (response.data.data.companion || []).map((item) => ({
          ...item,
          id: item.id || item._id,
        }));
        setCompanions(mapped);
      } else {
        setCompanions([]); 
      }
    } catch (err) {
      console.error("Failed to fetch companion wishlist:", err);
      setCompanions([]); // Empty on error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlistCompanions();
  }, []);


  const handleWishlistUpdate = (e) => {
    console.log("Wishlist action success - refetching list...", e); 
    fetchWishlistCompanions(); // Full refetch from server
  };

  return (
    <div className="min-h-screen">
      {loading ? (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
          <TravelCompanionCardSkeleton count={8} />
        </div>
      ) : companions.length === 0 ? (
        <div className="flex items-center justify-center min-h-[400px] w-full">
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
              <Heart className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No travel companions in your wishlist
            </h3>
            <p className="text-gray-500 text-sm">
              Save travel companions you&apos;re interested in to keep track of them
            </p>
          </div>
        </div>
      ) : (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
          {companions.map((companion, index) => (
            <div
              key={companion.id || index}
              className="transition-all duration-200"
            >
              <TravelCompanionCard
                data={companion}
                id={companion.id}
                passenger_name={companion.passenger_name}
                gender={companion.gender}
                age={companion.age}
                from={companion.from}
                to={companion.to}
                companion_preferences={companion.companion_preferences}
                isPromoted={companion.is_boosted}
                posted_by={companion.posted_by}
                status = {companion.status} 
                isWishlisted={companion.is_wishlisted ?? true}
                itemType="travelCompanion"
                redirectUrl={ typeof window !== "undefined" ? window.location.origin + `/travel-companion/seeking/${companion.id}` : ""}
         
                onWishlistToggle={handleWishlistUpdate}
                onCardClick={(companionData) => {
                  router.push(`/travel-companion/seeking/${companionData.id}`);
                }}
                size="small"
                handleMoreDetails={(e) => {
                  e.stopPropagation();
                  router.push(`/travel-companion/seeking/${companion.id}`);
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default WishlistCompanionPage;
