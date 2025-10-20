import React, { useRef, useEffect, useState } from "react";
import SubRoom from "../common/SubRoom";
import AmentitiesOfRentalListingDetail from "./AmentitiesOfRentalListingDetail";
import TenantQuestionsDialog from "./TenantQuestionsDialog";

export default function AllCategorysOfRentalListingDetail({
  property,
  tabTitles,
  sectionRefs,
  handleScrollTo,
  LastPrefrencesForEntier
}) {
  const [activeTab, setActiveTab] = useState(0);
  const [activeShear, setActiveShear] = useState(0);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const allRooms = property?.room_details || [];
  const singleCount = allRooms.filter(
    (r) => r.room_type === "Single Room"
  ).length;
  const sharedCount = allRooms.filter(
    (r) => r.room_type === "Shared Room"
  ).length;

  const Shared = [
    { label: `All`, filter: () => true },
    ...(singleCount > 0
      ? [
          {
            label: `Single (${singleCount})`,
            filter: (r) => r.room_type === "Single Room",
          },
        ]
      : []),
    ...(sharedCount > 0
      ? [
          {
            label: `Shared (${sharedCount})`,
            filter: (r) => r.room_type === "Shared Room",
          },
        ]
      : []),
  ];

  // Sticky navigation state
  const navigationRef = useRef(null);
  const [isNavigationSticky, setIsNavigationSticky] = useState(false);
  const [navigationOffset, setNavigationOffset] = useState(0);

  // Room tabs sticky state
  const roomTabsRef = useRef(null);
  const [isRoomTabsSticky, setIsRoomTabsSticky] = useState(false);
  const [roomTabsOffset, setRoomTabsOffset] = useState(0);

  // Intersection Observer for smooth sticky behavior
  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: '-140px 0px 0px 0px',
      threshold: 0
    };

    // Navigation sticky observer
    const navigationObserver = new IntersectionObserver(
      ([entry]) => {
        setIsNavigationSticky(!entry.isIntersecting);
      },
      observerOptions
    );

    // Room tabs sticky observer
    const roomTabsObserver = new IntersectionObserver(
      ([entry]) => {
        setIsRoomTabsSticky(!entry.isIntersecting);
      },
      { ...observerOptions, rootMargin: '-250px 0px 0px 0px' }
    );

    if (navigationRef.current) {
      navigationObserver.observe(navigationRef.current);
      setNavigationOffset(navigationRef.current.offsetTop);
    }

    if (roomTabsRef.current) {
      roomTabsObserver.observe(roomTabsRef.current);
      setRoomTabsOffset(roomTabsRef.current.offsetTop);
    }

    return () => {
      navigationObserver.disconnect();
      roomTabsObserver.disconnect();
    };
  }, []);

  const handleTabClick = (index) => {
    handleScrollTo(Object.keys(sectionRefs)[index]);
    setActiveTab(index);
  };

  return (
    <div className="w-full max-w-[1920px] mx-auto">
      <div className="w-full xl:w-[90%] mx-auto px-4 xl:px-0">
        
        {/* Main Navigation - Agoda Style */}
        <div 
          ref={navigationRef}
          className={`transition-all duration-200 ease-out ${
            isNavigationSticky ? 'xl:mb-16 mt-8' : 'mt-8'
          }`}
        >
          <div
            className={`${
              isNavigationSticky
                ? 'xl:fixed xl:top-[140px] xl:left-0 xl:right-0 xl:z-20 xl:bg-white xl:shadow-md xl:border-b xl:border-gray-200 relative bg-transparent'
                : 'relative bg-transparent'
            } transition-all duration-200 ease-out`}
          >
            <div className="max-w-[1920px] mx-auto w-full xl:w-[90%] px-4 xl:px-0">
              <div className="flex items-center justify-between py-3">
                {/* Navigation Tabs */}
                <div className="flex items-center space-x-8 overflow-x-auto scrollbar-hide">
                  {tabTitles.map((title, index) => (
                    <button
                      key={index}
                      onClick={() => handleTabClick(index)}
                      className={`relative whitespace-nowrap px-1 py-3 text-sm font-medium transition-colors duration-200 ${
                        activeTab === index
                          ? 'text-[#EE436B]'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      {title}
                      {activeTab === index && (
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#EE436B] rounded-full transition-all duration-200" />
                      )}
                    </button>
                  ))}
                </div>

                {/* Check Availability Button - Desktop */}
                <div className="hidden xl:block">
                  <button 
                    onClick={() => setIsDialogOpen(true)} 
                    className="bg-[#EE436B] text-white px-6 py-2.5 rounded-lg font-medium hover:bg-[#d63c61] transition-colors duration-200 shadow-sm"
                  >
                    Check Availability
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Check Availability Button - Mobile */}
        <div className="xl:hidden mb-6">
          <button 
            onClick={() => setIsDialogOpen(true)}
            className="w-full bg-[#EE436B] text-white py-3 rounded-lg font-medium hover:bg-[#d63c61] transition-colors duration-200"
          >
            Check Availability
          </button>
        </div>

        {/* Content Container */}
        <div className="flex gap-8">
          {/* Main Content */}
          <div className="flex-1 xl:w-[70%]">
            
            {/* Overview Section */}
            <div ref={sectionRefs.overview} className="mb-8">
              <h2 className="text-xl font-semibold mb-4">Overview</h2>
              <p className="text-gray-600 leading-relaxed">
                {property?.overview}
              </p>
            </div>

            {/* Room Types Section */}
            {property?.rental_type === "multiple_rooms" && allRooms.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold mb-6">Room Types</h2>
                
                {/* Room Tabs - Agoda Style */}
                <div 
                  ref={roomTabsRef}
                  className={`transition-all duration-200 ease-out ${
                    isRoomTabsSticky ? 'xl:mb-16' : ''
                  }`}
                >
                  <div
                    className={`${
                      isRoomTabsSticky
                        ? 'xl:fixed xl:top-[190px] xl:left-0 xl:right-0 xl:z-40 xl:bg-white xl:shadow-sm xl:border-b xl:border-gray-100 relative bg-transparent'
                        : 'relative bg-transparent'
                    } transition-all duration-200 ease-out`}
                  >
                    <div className="max-w-[1920px] mx-auto w-full xl:w-[70%] px-4 xl:px-0">
                      <div className="flex items-center space-x-6 py-3 overflow-x-auto scrollbar-hide">
                        {Shared.map((tab, index) => (
                          <button
                            key={index}
                            onClick={() => setActiveShear(index)}
                            className={`relative whitespace-nowrap px-1 py-2 text-sm font-medium transition-colors duration-200 ${
                              activeShear === index
                                ? 'text-[#EE436B]'
                                : 'text-gray-600 hover:text-gray-900'
                            }`}
                          >
                            {tab.label}
                            {activeShear === index && (
                              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#EE436B] rounded-full transition-all duration-200" />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Room Cards */}
                <div className="space-y-4">
                  {allRooms.filter(Shared[activeShear].filter).length > 0 ? (
                    allRooms
                      .filter(Shared[activeShear].filter)
                      .map((room, idx) => (
                        <div key={idx} className="transition-all duration-300 ease-out">
                          <SubRoom
                            room={{
                              ...room,
                              available_from_date: room.available_from_date
                                ? new Date(room.available_from_date).toLocaleDateString()
                                : "N/A",
                            }}
                            propertyId={property?.id}
                          />
                        </div>
                      ))
                  ) : (
                    <div className="text-center py-12 bg-gray-50 rounded-lg">
                      <p className="text-gray-500">No rooms available in this category.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Amenities Section */}
            <div ref={(el) => (sectionRefs.overview.current = el)}>
              <AmentitiesOfRentalListingDetail
                property={property}
                sectionRefs={sectionRefs}
                tabTitles={tabTitles}
                handleScrollTo={handleScrollTo}
                LastPrefrencesForEntier={LastPrefrencesForEntier}
              />
            </div>
          </div>

          {/* Sidebar - Desktop Only */}
          <div className="hidden xl:block w-[30%] sticky top-[150px] h-fit">
            <div className="space-y-6">
              {/* Ad Slots */}
              <div className="bg-gray-100 rounded-lg overflow-hidden aspect-[4/3]">
                <img
                  src="/svg/ads.png"
                  alt="Advertisement"
                  className="w-full h-full object-cover"
                />
              </div>
              
              <div className="bg-gray-100 rounded-lg overflow-hidden aspect-[4/3]">
                <img
                  src="/svg/ads.png"
                  alt="Advertisement"
                  className="w-full h-full object-cover"
                />
              </div>
              
              <div className="bg-gray-100 rounded-lg overflow-hidden aspect-[4/5]">
                <img
                  src="/svg/ads.png"
                  alt="Advertisement"
                  className="w-full h-full object-cover"
                />
              </div>
              
              {/* Split ads */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-100 rounded-lg overflow-hidden aspect-square">
                  <img
                    src="/svg/ads.png"
                    alt="Advertisement"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="bg-gray-100 rounded-lg overflow-hidden aspect-square">
                  <img
                    src="/svg/ads.png"
                    alt="Advertisement"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <TenantQuestionsDialog 
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        propertyId={property?.id}
        // roomId={room?.id}
      />
    </div>
  );
}