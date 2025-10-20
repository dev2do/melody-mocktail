import React from 'react';
import Image from 'next/image';

const InlineAdCard = ({ 
  variant = 'default',
  size = 'medium',
  type = 'general',
  onClick = () => {},
}) => {
  const getSizeClasses = () => {
    switch (size) {
      case "small":
        return {
          container: "bg-white rounded-md overflow-hidden w-full max-w-[18rem] h-[19rem] shadow-xl transition-shadow cursor-pointer mx-auto",
          padding: "p-[0.5rem] sm:p-[0.75rem]",
          textSize: "text-xs",
          titleSize: "text-base",
        };
      case "medium":
        return {
          container: "bg-white rounded-md overflow-hidden w-full max-w-[22rem] h-[22rem] shadow-xl transition-shadow cursor-pointer mx-auto",
          padding: "p-[0.5rem] sm:p-[0.75rem] md:p-[1rem]",
          textSize: "text-sm",
          titleSize: "text-lg",
        };
      case "large":
        return {
          container: "bg-white rounded-md overflow-hidden w-full max-w-[24rem] h-[26rem] shadow-xl transition-shadow cursor-pointer mx-auto",
          padding: "p-[1.25rem]",
          textSize: "text-sm",
          titleSize: "text-xl",
        };
      case "travel-companion":
        return {
          container: "bg-white rounded-md overflow-hidden w-full max-w-[22rem] h-[26rem] shadow-xl transition-shadow cursor-pointer mx-auto",
          padding: "p-[1rem]",
          textSize: "text-sm",
          titleSize: "text-lg",
        };
      case "wide":
        return {
          container: "bg-white rounded-md overflow-hidden w-full max-w-[26rem] h-[22rem] shadow-xl transition-shadow cursor-pointer mx-auto",
          padding: "p-[1rem]",
          textSize: "text-sm",
          titleSize: "text-lg",
        };
      default:
        return {
          container: "bg-white rounded-md overflow-hidden w-full max-w-[22rem] h-[24rem] shadow-xl transition-shadow cursor-pointer mx-auto",
          padding: "p-[1rem]",
          textSize: "text-sm",
          titleSize: "text-lg",
        };
    }
  };

  const sizeClasses = getSizeClasses();

  const getAdVariantsByType = () => {
    const typeConfigs = {
      'rental-seeking': {
        default: {
          background: "bg-gradient-to-br from-[#EE436B]/80 to-[#EE436B]",
          title: "Looking for Roommates?",
          description: "Post your rental seeking request to find perfect flatmates",
          buttonText: "Post Request",
          buttonColor: "bg-white text-[#EE436B] hover:bg-gray-100",
          icon: "🏠",
        },
        premium: {
          background: "bg-gradient-to-br from-purple-400 to-purple-600",
          title: "Premium Matching",
          description: "Get priority placement for your rental seeking request",
          buttonText: "Upgrade Now",
          buttonColor: "bg-white text-purple-600 hover:bg-gray-100",
          icon: "✨",
        },
        services: {
          background: "bg-gradient-to-br from-green-400 to-green-600",
          title: "Moving Services",
          description: "Professional moving assistance for your next place",
          buttonText: "Get Quote",
          buttonColor: "bg-white text-green-600 hover:bg-gray-100",
          icon: "📦",
        },
      },
      'general': {
        default: {
          background: "bg-gradient-to-br from-blue-400 to-blue-600",
          title: "Find Your Perfect Home",
          description: "Discover thousands of rental properties in your area",
          buttonText: "Explore Now",
          buttonColor: "bg-white text-blue-600 hover:bg-gray-100",
          icon: "🏠",
        },
        premium: {
          background: "bg-gradient-to-br from-purple-400 to-purple-600",
          title: "Premium Properties",
          description: "Luxury rentals with exclusive amenities",
          buttonText: "View Luxury",
          buttonColor: "bg-white text-purple-600 hover:bg-gray-100",
          icon: "✨",
        },
        services: {
          background: "bg-gradient-to-br from-green-400 to-green-600",
          title: "Moving Services",
          description: "Professional moving assistance available",
          buttonText: "Get Quote",
          buttonColor: "bg-white text-green-600 hover:bg-gray-100",
          icon: "📦",
        },
        insurance: {
          background: "bg-gradient-to-br from-orange-400 to-orange-600",
          title: "Property Insurance",
          description: "Protect your rental with comprehensive coverage",
          buttonText: "Learn More",
          buttonColor: "bg-white text-orange-600 hover:bg-gray-100",
          icon: "🛡️",
        },
      }
    };
    
    return typeConfigs[type] || typeConfigs['general'];
  };

  const adVariants = getAdVariantsByType();
  const currentVariant = adVariants[variant] || adVariants.default;

  return (
    <div 
      className={sizeClasses.container}
      onClick={onClick}
    >
      {/* Ad Content */}
      <div className={`${currentVariant.background} h-full flex flex-col justify-between ${sizeClasses.padding} text-white relative overflow-hidden`}>
        
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="w-full h-full bg-white/20 transform rotate-12 scale-150 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
        </div>

        {/* Ad Label */}
        <div className="absolute top-2 right-2 bg-white/20 px-2 py-1 rounded text-xs font-medium">
          Sponsored
        </div>

        {/* Content */}
        <div className="relative z-10">
          <div className="text-4xl mb-3">
            {currentVariant.icon}
          </div>
          <h3 className={`${sizeClasses.titleSize} font-bold mb-2`}>
            {currentVariant.title}
          </h3>
          <p className={`${sizeClasses.textSize} opacity-90 mb-4`}>
            {currentVariant.description}
          </p>
        </div>

        {/* CTA Button */}
        <div className="relative z-10">
          <button className={`${currentVariant.buttonColor} px-4 py-2 rounded-md ${sizeClasses.textSize} font-medium transition-colors w-full`}>
            {currentVariant.buttonText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InlineAdCard;