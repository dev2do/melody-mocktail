"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Users, Home, MapPin } from "lucide-react";
import { useSwipeGesture } from "@/hooks/useSwipeGesture";

const MultiServiceCarousel = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const services = [
    {
      id: 1,
      category: "Property & Rentals",
      title: "Find Your Perfect Space",
      subtitle: "Discover accommodations that match your lifestyle",
      description: "Browse through 50,000+ verified properties - from single rooms to shared accommodations. Find your ideal living space with our trusted community.",
      features: ["Single Rooms", "Shared Accommodations", "Verified Listings", "Instant Booking"],
      cta: {
        text: "Explore Rentals",
        link: "/rentals"
      },
      stats: "50K+ Properties Listed",
      icon: <Home className="w-8 h-8" />,
      image: "/svg/whymelody.svg",
      gradient: "from-blue-500 to-purple-600",
      bgColor: "bg-blue-50"
    },
    {
      id: 2,
      category: "Travel Companions",
      title: "Never Travel Alone",
      subtitle: "Connect with fellow travelers and explore together",
      description: "Join our network of 5 lakh+ travelers. Find travel buddies, share experiences, and make your journeys memorable and safe.",
      features: ["Travel Buddies", "Airport Connections", "Group Travel", "Safe Journey"],
      cta: {
        text: "Find Travel Partners",
        link: "/travel-companion/seeking"
      },
      stats: "5L+ Travel Connections",
      icon: <MapPin className="w-8 h-8" />,
      image: "/svg/whymelody.svg",
      gradient: "from-green-500 to-teal-600",
      bgColor: "bg-green-50"
    },
    {
      id: 3,
      category: "Community & Lifestyle",
      title: "Join Our Trusted Community",
      subtitle: "Experience life made easier with trusted connections",
      description: "Be part of a verified community of 500K+ users. Enjoy loyalty rewards, connect through chat, and access exclusive lifestyle services.",
      features: ["Verified Profiles", "Loyalty Rewards", "Community Chat", "Exclusive Access"],
      cta: {
        text: "Join Community",
        link: "/user/dashboard"
      },
      stats: "Trusted by 500K+ Users",
      icon: <Users className="w-8 h-8" />,
      image: "/svg/whymelody.svg",
      gradient: "from-pink-500 to-rose-600",
      bgColor: "bg-pink-50"
    }
  ];

  useEffect(() => {
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % services.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, services.length]);

  const handleSlideChange = (index) => {
    setCurrentSlide(index);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const goToNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % services.length);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const goToPrevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + services.length) % services.length);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  const swipeHandlers = useSwipeGesture(goToNextSlide, goToPrevSlide, 75);
  const currentService = services[currentSlide];

  return (
    <div className="w-full min-h-[500px] lg:h-[600px] flex items-center justify-center bg-gradient-to-br from-[#ECC4C433] to-[#FFFFFF] relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-10 left-10 w-20 h-20 rounded-full bg-gradient-to-r from-blue-400 to-purple-400"></div>
        <div className="absolute bottom-10 right-10 w-16 h-16 rounded-full bg-gradient-to-r from-green-400 to-teal-400"></div>
        <div className="absolute top-1/2 left-1/4 w-12 h-12 rounded-full bg-gradient-to-r from-pink-400 to-rose-400"></div>
      </div>

      <div 
        className="max-w-[1240px] w-[90%] lg:w-full h-full relative"
        {...swipeHandlers}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col lg:flex-row items-center justify-between h-full py-10 lg:py-16"
            onMouseEnter={() => setIsAutoPlaying(false)}
            onMouseLeave={() => setIsAutoPlaying(true)}
          >
            {/* Content Section */}
            <div className="flex flex-col w-full lg:w-[55%] gap-6 order-2 lg:order-1">
              {/* Header */}
              <div className="text-center lg:text-left">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="flex items-center justify-center lg:justify-start gap-3 mb-3"
                >
                  <div className={`p-2 rounded-lg bg-gradient-to-r ${currentService.gradient} text-white`}>
                    {currentService.icon}
                  </div>
                  <span className="text-sm lg:text-base font-semibold text-gray-600 uppercase tracking-wide">
                    {currentService.category}
                  </span>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-2xl lg:text-4xl font-bold text-gray-900 mb-2"
                >
                  {currentService.title}
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-lg lg:text-xl text-gray-600 mb-4"
                >
                  {currentService.subtitle}
                </motion.p>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-base text-gray-700 leading-relaxed"
                >
                  {currentService.description}
                </motion.p>
              </div>

              {/* Features */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="grid grid-cols-2 gap-3"
              >
                {currentService.features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${currentService.gradient}`}></div>
                    <span className="text-sm text-gray-700">{feature}</span>
                  </div>
                ))}
              </motion.div>

              {/* Trust Signals */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="flex flex-wrap items-center gap-4 text-xs text-gray-500"
              >
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  <span>Verified Listings</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                  <span>Secure Platform</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                  <span>24/7 Support</span>
                </div>
              </motion.div>

              {/* CTA and Stats */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="flex flex-col sm:flex-row items-center gap-4"
              >
                <Link href={currentService.cta.link}>
                  <button className={`px-8 py-4 bg-gradient-to-r ${currentService.gradient} text-white rounded-lg font-semibold hover:shadow-lg hover:scale-105 transition-all duration-300 flex items-center gap-2 group`}>
                    {currentService.cta.text}
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </Link>
                
                <div className="flex flex-col items-center sm:items-start gap-1">
                  <div className="flex items-center gap-2 text-gray-600">
                    <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${currentService.gradient} animate-pulse`}></div>
                    <span className="font-semibold text-sm">{currentService.stats}</span>
                  </div>
                  <span className="text-xs text-gray-500">Join thousands of users</span>
                </div>
              </motion.div>
            </div>

            {/* Visual Section */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="w-full lg:w-[40%] flex justify-center order-1 lg:order-2 mb-6 lg:mb-0"
            >
              <div className={`relative w-80 h-80 lg:w-96 lg:h-96 rounded-3xl ${currentService.bgColor} p-8 shadow-lg`}>
                <Image
                  src={currentService.image}
                  alt={currentService.title}
                  width={320}
                  height={320}
                  className="w-full h-full object-contain"
                />
                <div className={`absolute -top-4 -right-4 w-8 h-8 rounded-full bg-gradient-to-r ${currentService.gradient} animate-pulse`}></div>
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>


        {/* Page Indicators */}
        <div className="flex justify-center gap-3 mt-8 lg:mt-0 lg:absolute lg:bottom-8 lg:left-1/2 lg:transform lg:-translate-x-1/2">
          {services.map((_, index) => (
            <button
              key={index}
              onClick={() => handleSlideChange(index)}
              className={`relative transition-all duration-300 rounded-full ${
                currentSlide === index
                  ? `w-12 h-3 bg-gradient-to-r ${services[index].gradient} shadow-lg`
                  : "w-3 h-3 bg-gray-300 hover:bg-gray-400 hover:scale-110"
              }`}
              aria-label={`Go to slide ${index + 1}: ${services[index].category}`}
            >
              {currentSlide === index && (
                <motion.div
                  layoutId="activeIndicator"
                  className="absolute inset-0 rounded-full bg-white/20"
                  transition={{ type: "spring", duration: 0.6 }}
                />
              )}
            </button>
          ))}
        </div>

        {/* Service Counter */}
        <div className="absolute top-4 right-4 text-xs text-gray-500 font-medium">
          {currentSlide + 1} / {services.length}
        </div>
      </div>
    </div>
  );
};

export default MultiServiceCarousel;