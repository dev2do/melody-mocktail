import React from 'react';
import Image from 'next/image';

const HorizontalBanner = ({ 
  variant = 'default',
  onClick = () => {},
}) => {
  const bannerVariants = {
    default: {
      background: "bg-gradient-to-r from-[#EE436B] to-pink-600",
      title: "Find Your Dream Property",
      subtitle: "Browse thousands of verified listings across the city",
      buttonText: "Start Searching",
      buttonColor: "bg-white text-[#EE436B] hover:bg-gray-100",
      icon: "🏠",
    },
    premium: {
      background: "bg-gradient-to-r from-purple-500 to-purple-700",
      title: "Premium Property Listings",
      subtitle: "Exclusive luxury homes and apartments with premium amenities",
      buttonText: "View Premium",
      buttonColor: "bg-white text-purple-600 hover:bg-gray-100",
      icon: "✨",
    },
    services: {
      background: "bg-gradient-to-r from-blue-500 to-blue-700",
      title: "Complete Moving Solutions",
      subtitle: "Professional movers, insurance, and setup services for your new home",
      buttonText: "Get Started",
      buttonColor: "bg-white text-blue-600 hover:bg-gray-100",
      icon: "📦",
    },
    financial: {
      background: "bg-gradient-to-r from-green-500 to-green-700",
      title: "Home Financing Options",
      subtitle: "Get pre-approved for mortgages and rental financing solutions",
      buttonText: "Learn More",
      buttonColor: "bg-white text-green-600 hover:bg-gray-100",
      icon: "💰",
    },
  };

  const currentVariant = bannerVariants[variant] || bannerVariants.default;

  return (
    <div 
      className="w-full max-h-[200px] h-[180px] relative cursor-pointer group overflow-hidden rounded-lg shadow-lg"
      onClick={onClick}
    >
      {/* Background */}
      <div className={`${currentVariant.background} w-full h-full relative`}>
        
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/20 rounded-full transform translate-x-20 -translate-y-20"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/20 rounded-full transform -translate-x-16 translate-y-16"></div>
        </div>

        {/* Content Container */}
        <div className="relative z-10 h-full flex items-center justify-between px-8 py-6">
          
          {/* Left Content */}
          <div className="flex-1 text-white">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-3xl">{currentVariant.icon}</span>
              <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-medium">
                Sponsored
              </span>
            </div>
            
            <h2 className="text-2xl md:text-3xl font-bold mb-2 group-hover:text-white/90 transition-colors">
              {currentVariant.title}
            </h2>
            
            <p className="text-white/90 text-sm md:text-base max-w-2xl">
              {currentVariant.subtitle}
            </p>
          </div>

          {/* Right CTA */}
          <div className="flex-shrink-0 ml-6">
            <button className={`${currentVariant.buttonColor} px-6 py-3 rounded-lg font-semibold text-sm md:text-base transition-all transform group-hover:scale-105 shadow-lg`}>
              {currentVariant.buttonText}
            </button>
          </div>
        </div>

        {/* Hover Effect */}
        <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      </div>

      {/* Mobile Layout */}
      <div className="md:hidden absolute inset-0 bg-gradient-to-r from-black/50 to-transparent">
        <div className="flex flex-col justify-center h-full px-6 text-white">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">{currentVariant.icon}</span>
            <span className="bg-white/20 px-2 py-1 rounded text-xs">Sponsored</span>
          </div>
          <h2 className="text-xl font-bold mb-1">{currentVariant.title}</h2>
          <p className="text-sm text-white/90 mb-3">{currentVariant.subtitle}</p>
          <button className={`${currentVariant.buttonColor} px-4 py-2 rounded font-medium text-sm w-fit`}>
            {currentVariant.buttonText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default HorizontalBanner;