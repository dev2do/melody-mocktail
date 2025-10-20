import React, { useState, useEffect, useRef, useCallback } from "react";
import { ShieldCheck, Home, MessageSquare, Zap } from "lucide-react";
import BlackGradientTitle from "@/components/titles/black-gradient-title";

const Index = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const carouselRef = useRef(null);
  const sectionRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);

  const features = [
    {
      id: "verified",
      icon: (
        <ShieldCheck className="w-8 h-8 text-green-500" strokeWidth={1.5} />
      ),
      bgColor: "bg-green-50",
      title: "Verified Profiles",
      description:
        "Trust matters. All users can verify their ID for safe and secure interactions.",
    },
    {
      id: "connect",
      icon: <Home className="w-8 h-8 text-pink-500" strokeWidth={1.5} />,
      bgColor: "bg-pink-50",
      title: "List & Connect Instantly",
      description:
        "Post your rental or travel companion need in minutes and start getting leads right away.",
    },
    {
      id: "chat",
      icon: (
        <MessageSquare className="w-8 h-8 text-yellow-500" strokeWidth={1.5} />
      ),
      bgColor: "bg-yellow-50",
      title: "Smart Chat & Lead Management",
      description:
        "Engage directly with interested users, manage conversations, and close deals faster.",
    },
    {
      id: "hustle",
      icon: <Zap className="w-8 h-8 text-blue-500" strokeWidth={1.5} />,
      bgColor: "bg-blue-50",
      title: "Hustle-Free Experience",
      description:
        "From listing to closing, everything is designed to save your time and effort.",
    },
  ];

  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkIfMobile();
    window.addEventListener("resize", checkIfMobile);
    return () => window.removeEventListener("resize", checkIfMobile);
  }, []);

  const nextSlide = useCallback(() => {
    if (isMobile) {
      setCurrentIndex((prevIndex) =>
        prevIndex === features.length - 1 ? 0 : prevIndex + 1
      );
    }
  }, [isMobile, features.length]);

  useEffect(() => {
    if (isMobile) {
      const interval = setInterval(() => {
        nextSlide();
      }, 3000); // Changed interval to 3000 ms (3 seconds)
      return () => clearInterval(interval);
    }
  }, [nextSlide, isMobile]);

  useEffect(() => {
    if (isMobile && carouselRef.current) {
      const cardElements = carouselRef.current.children;
      if (cardElements[currentIndex]) {
        const card = cardElements[currentIndex];
        const container = carouselRef.current;
        const containerRect = container.getBoundingClientRect();
        const cardRect = card.getBoundingClientRect();

        const scrollLeft =
          container.scrollLeft +
          cardRect.left -
          containerRect.left -
          (containerRect.width / 2 - cardRect.width / 2);

        container.scrollTo({
          left: scrollLeft,
          behavior: "smooth",
        });
      }
    }
  }, [currentIndex, isMobile]);

  return (
    <div className="bg-white">
      <section
        ref={sectionRef}
        className="w-full px-2 pt-6 max-w-7xl mx-auto overflow-hidden"
      >
        <div className="text-center mb-12">
          <BlackGradientTitle variant="section-header">
            Why Melody Mocktail ?
          </BlackGradientTitle>
          <p className="text-base xl:text-lg text-center text-gray-600">
            Everything you need to connect, chat, and close deals in one place.
          </p>
        </div>

        {/* Hide scrollbars */}
        {typeof document !== "undefined" && (
          <style jsx global>{`
            .no-scrollbar::-webkit-scrollbar {
              display: none !important;
            }
          `}</style>
        )}

        {/* Cards container */}
        <div
          ref={carouselRef}
          className="flex overflow-x-auto md:grid md:grid-cols-2 lg:grid-cols-4 gap-x-6 pb-6 md:gap-4 no-scrollbar scroll-smooth snap-x snap-mandatory px-[calc(50vw-50%)] md:px-0"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            WebkitOverflowScrolling: "touch",
          }}
        >
          {features.map((feature, index) => (
            <div
              key={feature.id}
              className={`w-full md:w-auto flex-shrink-0 text-center lg:text-start overflow-hidden p-5 border shadow-lg rounded-2xl relative snap-center transition-opacity duration-300 ${
                !isMobile || index === currentIndex
                  ? "opacity-100"
                  : "opacity-70"
              }`}
            >
              {/* Icon container - now normal flow, centered, full rounded */}
              <div
                className={`w-20 h-20 rounded-full flex items-center justify-center  mx-auto mb-6 ${feature.bgColor}`}
                aria-hidden="true"
              >
                <span>{feature.icon}</span>
              </div>

              <h3 className="text-[1rem] font-bold text-gray-800 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* Dots indicator (mobile only) */}
        {isMobile && (
          <div className="flex justify-center gap-2 mt-1 mb-4">
            {features.map((_, index) => (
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
        )}
      </section>
    </div>
  );
};

export default Index;
