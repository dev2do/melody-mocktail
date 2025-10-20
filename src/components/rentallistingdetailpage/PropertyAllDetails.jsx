import React, { useRef, useEffect, useState } from "react";
import SubRoom from "../common/SubRoom";
import AmentitiesOfRentalListingDetail from "./AmentitiesOfRentalListingDetail";


export default function PropertyAllDetails({
  property,
  tabTitles,
//   sectionRefs,
//   handleScrollTo,
  LastPrefrencesForEntier
}) {
  const [activeTab, setActiveTab] = useState(0);
  const [activeShear, setActiveShear] = useState(0);

  const sectionRefs = {
    overview: useRef(),
    commonamenities: useRef(),
    amenities: useRef(),
    billsIncluded: useRef(),
    additionalInfo: useRef(),
  };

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
   const secondDivRef = useRef(null);
  const [isSticky, setIsSticky] = useState(false);


  const handleScrollTo = (key) => {
    const offset = 340; // adjust to your sticky nav height
    const el = sectionRefs[key]?.current;
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    

    const handleScroll = () => {
        const tabBar = secondDivRef.current;
        const lastSection = sectionRefs.additionalInfo?.current;
        if (!tabBar || !lastSection) return;
    
        const tabBottom = tabBar.getBoundingClientRect().bottom;
        const lastSectionBottom = lastSection.getBoundingClientRect().bottom;
    
        if (lastSectionBottom <= tabBottom) {
          setIsSticky(false);
        } else {
          const top = tabBar.getBoundingClientRect().top;
          if(top<=190){
            setIsSticky(true)
          }
          
          
          // setIsSticky(top <= 700); // adjust this offset as needed
        }
      };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);


//   scroll and stick behviour
useEffect(() => {
  const observerOptions = {
    root: null,
    rootMargin: "-40% 0px -50% 0px", // adjust top/bottom to center more accurately
    threshold: 0.1, // avoids firing too early
  };

  const debounce = (fn, delay) => {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  };

  const debouncedSetActiveTab = debounce((index) => setActiveTab(index), 50);

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && entry.intersectionRatio > 0.1) {
        const index = Object.values(sectionRefs).findIndex(
          (ref) => ref.current === entry.target
        );
        if (index !== -1) {
          // setActiveTab(index);
          debouncedSetActiveTab(index);
        }
      }
    });
  }, observerOptions);

  Object.values(sectionRefs).forEach((ref) => {
    if (ref?.current) observer.observe(ref.current);
  });

  return () => {
    Object.values(sectionRefs).forEach((ref) => {
      if (ref?.current) observer.unobserve(ref.current);
    });
  };
}, [sectionRefs]);
  

  return (
    <div className="w-[100%] max-w-[1920px]">
      <div className="w-[100%] xl:w-[90%] mx-auto flex flex-col gap-3 pl-1.5 overflow-y-auto">
        <div
          ref={secondDivRef}
          className={`relative w-[100%] xl:w-[100%] flex xl:flex-wrap xl:justify-between items-center gap-5 xl:gap-0 mt-8 overflow-x-auto xl:overflow-visible whitespace-nowrap scrollbar-hide ${
            isSticky ? "" : ""
          }`}
        // className={`elative w-[100%] xl:w-[100%] flex flex-row xl:flex-wrap xl:justify-between items-center gap-5 overflow-x-auto xl:overflow-visible whitespace-nowrap scrollbar-hide transition-all duration-300  ${
        //     isSticky ? "fixed top-[150px] bg-white shadow-md z-40" : ""
        //   }`}
          >
        <div className=" xl:w-[70%]  flex xl:flex-wrap  items-center gap-6 xl:gap-15  overflow-x-auto xl:overflow-visible whitespace-nowrap scrollbar-hide ">
            {tabTitles.map((title, index) => (
              <p
                key={index}
                onClick={() => {
                  handleScrollTo(Object.keys(sectionRefs)[index]);
                  setActiveTab(index);
                }}
                className={`flex items-center text-base justify-center cursor-pointer border-b-[2px] ${
                  activeTab === index
                    ? "border-[#EE436B] text-[#EE436B]"
                    : "border-transparent"
                }`}
              >
                {title}
              </p>
            ))}
          </div>
          <div className="xl:flex w-[30%] justify-center  items-center hidden ">
            <p className=" w-[209px] text-center text-[#EE436B] rounded-[20px] px-3 py-2 border-1 cursor-pointer font-semibold
             border-[#EE436B]">
              Check Availability
            </p>
          </div>
        </div>
         <div className="flex w-[100%] justify-center mt-6 absolute bottom-10  items-center xl:hidden ">
            <p className=" w-[200px] text-center bg-[#EE436B] text-[#ffffff] rounded-[10px] px-2 py-4 border-1 cursor-pointer 
             border-[#EE436B]">
              Check Availability
            </p>
          </div>

        {/* Parent with fixed height and overflow hidden */}
        <div className="flex w-[100%] overflow-hidden relative">
          {/* Left Section */}
          <div className="w-[100%] xl:w-[70%]  pl-1 xl:pl-0 flex flex-col  ">
            {/* Overview */}
            <div ref={sectionRefs.overview}>
              <h2 className="font-bold text-base my-4">Overview</h2>
              <p className="my-2 w-[100%] text-base text-[#525252]">
                {property?.overview}
              </p>
            </div>

            {/* Multiple Room Section */}
            {property?.rental_type === "multiple_rooms" &&
              allRooms.length > 0 && (
                <div className="w-[100%] flex flex-col">
                  <h2 className="w-[100%] text-base font-bold my-4">
                    Room Types
                  </h2>
                  <div className="w-[100%] h-[34px] flex justify-center xl:justify-start items-center my-3">
                    <div className="w-[70%] xl:w-[40%] h-[34px] cursor-pointer flex gap-6 my-3">
                      {Shared.map((tab, index) => (
                        <p
                          key={index}
                          onClick={() => setActiveShear(index)}
                          className={`flex items-center text-xl justify-center cursor-pointer border-b-[2px] ${
                            activeShear === index
                              ? "border-[#EE436B] text-[#EE436B] font-bold"
                              : "border-transparent"
                          }`}
                        >
                          {tab.label}
                        </p>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <div className="flex xl:flex-col w-[100%] xl:gap-[5vh] xl:ml-0 flex-row overflow-x-scroll xl:overflow-hidden pb-5 xl:py-2">
                      {allRooms.filter(Shared[activeShear].filter).length >
                      0 ? (
                        allRooms
                          .filter(Shared[activeShear].filter)
                          .map((room, idx) => (
                            <div
                              key={idx}
                              className="snap-start min-w-[95%] md:min-w-[50%] xl:min-w-[95%]"
                            >
                              <SubRoom
                                room={{
                                  ...room,
                                  available_from_date: room.available_from_date
                                    ? new Date(
                                        room.available_from_date
                                      ).toLocaleDateString()
                                    : "N/A",
                                }}
                              />
                            </div>
                          ))
                      ) : (
                        <p className="text-gray-500 text-base font-medium py-4 px-2">
                          No rooms available in this category.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

            {/* Amentities Section */}
            <div
              ref={(el) => (sectionRefs.overview.current = el)}
              className="flex flex-col"
            >
              <AmentitiesOfRentalListingDetail
                property={property}
                sectionRefs={sectionRefs}
                tabTitles={tabTitles}
                handleScrollTo={handleScrollTo}

                LastPrefrencesForEntier={LastPrefrencesForEntier}

              />
            </div>
          </div>

          {/* Right Section (Ads) */}
          <div className="w-[30%] hidden xl:flex flex-col absolute right-0  overflow-hidden mt-5">
            <div className="h-[30vh] max-h-[250px] w-full bg-gray-300 mb-8 flex items-center justify-center">
              <img
                src="/svg/ads.png"
                alt="Section Green"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="h-[30vh] max-h-[250px] w-full bg-gray-300 mb-8 flex items-center justify-center">
              <img
                src="/svg/ads.png"
                alt="Section Green"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="h-[50vh] max-h-[552px] w-full bg-gray-300 mb-8 flex items-center justify-center">
              <img
                src="/svg/ads.png"
                alt="Section Fuchsia"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="h-[20vh] w-full my-auto flex gap-2">
              <div className="h-full w-1/2 bg-gary-300 flex items-center justify-center">
                <img
                  src="/svg/ads.png"
                  alt="Split 1"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="h-full w-1/2 bg-gary-300 flex items-center justify-center">
                <img
                  src="/svg/ads.png"
                  alt="Split 2"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


