import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import AdvertisePopup from "./AdvertisePopup";
import SeeMore from "../CTA/see-more";

// Add styles to the <head> for webkit scrollbar hiding
if (typeof document !== "undefined") {
  const style = document.createElement("style");
  style.textContent = `
    .carousel-container::-webkit-scrollbar {
      display: none !important;
    }
  `;
  document.head.appendChild(style);
}

export default function PartnerList() {
  const cards = [
    {
      title: "Advertise With Us",
      description:
        "Connect with 1M+ engaged followers. Showcase your brand, reach NRIs & students, and grow with MelodyMocktail!",
      buttonText: "Advertise With Us",
      img: "https://t3.ftcdn.net/jpg/02/85/93/08/240_F_285930812_jUFPkZW3ISHFdcpSGLj7dl0raoxaOU2y.jpg",
    },
    {
      title: "Success Stories",
      description:
        "Sunshine Realty increased bookings by 40% in just 3 months with us. Join 200+ property owners who've found success advertising on MelodyMocktail.",
      buttonText: "View Success Stories",
      img: "/images/success.avif",
    },
    {
      title: "Advertiser Testimonials",
      description:
        '"MelodyMocktail helped us fill 8 vacant units in under 2 weeks. Their targeted advertising platform connects us with quality tenants faster than any other service."',
      buttonText: "Read Testimonials",
      img: "/images/list.jpg",
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const carouselRef = useRef(null);
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prevIndex) =>
      prevIndex === cards.length - 1 ? 0 : prevIndex + 1
    );
  }, [cards.length]);

  const prevSlide = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === 0 ? cards.length - 1 : prevIndex - 1
    );
  };

  useEffect(() => {
    const interval = setInterval(() => {
      nextSlide();
    }, 3000);

    return () => clearInterval(interval);
  }, [nextSlide]);

  useEffect(() => {
    if (carouselRef.current) {
      const cardElements = carouselRef.current.querySelectorAll(".carousel-card");
      if (cardElements[currentIndex]) {
        const cardWidth = cardElements[currentIndex].offsetWidth;
        const gapWidth = 16;
        const scrollAmount = currentIndex * (cardWidth + gapWidth);

        carouselRef.current.scrollTo({
          left: scrollAmount,
          behavior: "smooth",
        });
      }
    }
  }, [currentIndex]);

  const handleCardClick = (index) => {
    if (index === 0) {
      setIsPopupOpen(true);
    }
  };

  const closePopup = () => {
    setIsPopupOpen(false);
  };

  return (
    <>
      <div className="w-full bg-[#ffffff] py-3 flex flex-col justify-center items-center">
        <div className="relative w-full sm:px-6 max-w-7xl mx-2  mb-12">
          <div
            ref={carouselRef}
            className="flex  gap-2 overflow-x-auto   px-4 xl:pl-2 xl:w-[100%]  scroll-smooth"
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
              WebkitOverflowScrolling: "touch",
            }}
          >
            {cards.map((card, index) => (
              <div
                key={index}
                onClick={() => handleCardClick(index)}
                className={`
                  carousel-card flex-shrink-0 w-[100%] xl:w-[50%] relative h-[180px] lg:h-[210px] 
                  border cursor-pointer rounded-lg overflow-hidden group snap-center
                  ${index === currentIndex ? "opacity-100" : "opacity-70"}
                `}
              >
                <Image
                  src={card.img}
                  alt={card.title}
                  fill="true"
                  sizes="(max-width: 768px) 385px, 50%"
                  className="absolute inset-0 w-full h-full object-cover transform transition-transform duration-500 ease-in-out group-hover:scale-110"
                />
                <div className="relative z-10 h-full p-4 flex flex-col justify-between items-start gap-2">
                  <div className="w-[240px] xl:w-[370px]">
                    <h2 className="text-black text-[18px] xl:text-lg font-bold line-clamp-2">
                      {card.title}
                    </h2>
                    <p className="text-black text-[14px] xl:text-sm py-1 lg:py-4 whitespace-normal break-words line-clamp-3">
                      {card.description}
                    </p>
                  </div>
                  <div className="px-3 py-1 xl:py-2 w-auto font-semibold flex items-center justify-center rounded-sm bg-white text-xs">
                    {card.buttonText}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Navigation Buttons */}
          <button
            onClick={prevSlide}
            className="absolute hidden lg:block left-0 bg-gray-200 top-1/2 -translate-y-1/2 z-20 hover:bg-white p-2 rounded-full shadow-md"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
          </button>

          <button
            onClick={nextSlide}
            className="absolute hidden lg:block right-0 bg-gray-200 top-1/2 -translate-y-1/2 z-20 hover:bg-white p-2 rounded-full shadow-md"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </button>

          {/* Dots Indicator */}
          <div className="flex justify-center gap-2 mt-4">
            {cards.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  index === currentIndex ? "bg-[#EE436B] w-4" : "bg-gray-300"
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* See More button opens popup */}
      <div className="flex justify-center ">
        <SeeMore
          text="Advertise With Us"
          size="small"
          onClick={() => setIsPopupOpen(true)}
        />
      </div>

      <AdvertisePopup isOpen={isPopupOpen} onClose={closePopup} />
    </>
  );
}
