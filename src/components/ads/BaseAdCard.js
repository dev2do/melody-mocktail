"use client";

import React from 'react';
import { getAdCardConfig, getCardEffects } from './adCardConfigs';

const BaseAdCard = ({
  cardType = 'rental-posting',
  size = 'medium',
  content = null,
  onClick = () => {},
  isHovered = false,
  isActive = false,
  className = '',
}) => {
  // Get configuration for this card type and size
  const config = getAdCardConfig(cardType, size);
  const effects = getCardEffects(cardType, isHovered, isActive);

  // Combine all classes
  const containerClasses = [
    config.containerClasses,
    config.maxWidth,
    effects.border,
    effects.shadow,
    effects.transform,
    effects.transition,
    className
  ].filter(Boolean).join(' ');

  // Default content if none provided
  const defaultContent = {
    title: "Discover More",
    description: "Find what you're looking for with our premium services",
    buttonText: "Learn More",
    icon: "🏠",
    background: "bg-gradient-to-br from-[#EE436B] to-pink-600",
    buttonColor: "bg-white text-[#EE436B] hover:bg-gray-100",
  };

  const adContent = content || defaultContent;

  // Special layout for travel companion horizontal (large size)
  if (config.layout === 'travel-companion-horizontal') {
    return (
      <div className="border-0">
        <article className="w-full max-w-[43.75rem] h-[15rem] bg-white mx-auto rounded-xl overflow-hidden shadow-xl flex">
          {/* Flight Route Section */}
          <div className="relative w-1/2 bg-gradient-to-br from-blue-400 to-blue-600 p-6 text-white">
            {/* Sponsored Badge */}
            <div className="absolute top-0 left-0 w-[7.5rem] text-center bg-gradient-to-r from-blue-500 to-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-br-lg rounded-tl-xl">
              Sponsored
            </div>

            {/* Flight route display */}
            <div className="pt-8 flex justify-between items-center text-white">
              <span className="text-lg font-bold">({adContent.fromCode || 'NYC'})</span>
              <div className="flex items-center gap-1">
                <span className="mx-2 rotate-90 text-2xl">✈️</span>
              </div>
              <span className="text-lg font-bold">({adContent.toCode || 'LAX'})</span>
            </div>

            <div className="mt-2 flex justify-between text-base font-semibold">
              <p>{adContent.fromCity || 'New York'}</p>
              <p>{adContent.toCity || 'Los Angeles'}</p>
            </div>
          </div>

          {/* Content Section */}
          <div className="w-1/2 p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{adContent.title}</h3>
              <p className="text-sm text-gray-600 mb-4">{adContent.description}</p>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400">Sponsored By:</p>
                <p className="text-sm font-semibold">Travel Partner</p>
              </div>
              <button 
                className="bg-pink-500 text-white font-semibold text-sm px-5 py-2 rounded-full hover:bg-pink-600 transition-colors"
                onClick={onClick}
              >
                {adContent.buttonText || 'View Details'}
              </button>
            </div>
          </div>
        </article>
      </div>
    );
  }

  // Special layout for travel companion - exact match to screenshot structure
  if (config.layout === 'travel-companion') {
    return (
      <div className="relative w-full max-w-[22rem] bg-white mx-auto rounded-xl overflow-hidden shadow-md font-sans text-black">
        {/* Wishlist icon (top left) */}
        <div className="absolute top-2 left-2 cursor-pointer">
          <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 000-6.364 4.5 4.5 0 00-6.364 0L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </div>

        {/* Sponsored Badge - positioned like promoted badge */}
        <div className="bg-gradient-to-r absolute top-0 left-0 w-[7.5rem] text-center from-blue-400 to-blue-600 text-[0.75rem] text-[#ffffff] font-semibold px-[1.25rem] py-[0.5rem] rounded-br-[1rem] rounded-tl-xl shadow-md">
          Sponsored
        </div>

        {/* Traveler Name Section */}
        <div className="pt-8 px-4 pb-2">
          <p className="text-gray-500 text-sm">Travel Offer</p>
          <p className="text-lg font-bold text-black">
            {adContent.title}
          </p>
        </div>

        {/* Flight Route Section */}
        <div className="px-4 py-2">
          <div className="flex justify-between items-center text-lg font-bold">
            <span>({adContent.fromCode || 'NYC'})</span>
            <div className="flex items-center gap-1 text-gray-500">
              <span className="text-sm">{">>>"}</span>
              <span className="text-sm">{">>>"}</span>
              <span className="text-black mx-2 rotate-90 text-xl">{adContent.icon}</span>
              <span className="text-sm">{">>>"}</span>
              <span className="text-sm">{">>>"}</span>
            </div>
            <span>({adContent.toCode || 'LAX'})</span>
          </div>

          <div className="mt-1 flex justify-between text-lg font-semibold">
            <p>{adContent.fromCity || 'New York'}</p>
            <p>{adContent.toCity || 'Los Angeles'}</p>
          </div>

          <div className="mt-1 flex justify-between text-sm text-gray-500">
            <p>{adContent.fromDate || 'Special Offer'}</p>
            <p>{adContent.toDate || 'Limited Time'}</p>
          </div>
        </div>

        {/* Bottom Section with Sponsor Info */}
        <div className="flex items-center justify-between px-4 py-3 mt-2 bg-white border-t border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
              <span className="text-sm">📢</span>
            </div>
            <div>
              <p className="text-xs text-gray-400">Sponsored By:</p>
              <p className="text-sm font-semibold">Travel Partner</p>
            </div>
          </div>

          <button 
            className="bg-pink-500 text-white font-semibold text-sm px-5 py-1 rounded-full shadow-sm hover:bg-pink-600 transition-colors"
            onClick={onClick}
          >
            {adContent.buttonText || 'View Details'}
          </button>
        </div>
      </div>
    );
  }

  // Render based on layout
  if (config.layout === 'horizontal') {
    return (
      <article 
        className={containerClasses}
        style={{ fontSize: config.fontSize }}
        onClick={onClick}
      >
        {/* Left side - Ad content (50%) */}
        <div className="w-1/2 relative">
          <div className={`${adContent.background} h-full flex flex-col justify-between ${config.padding} text-white relative overflow-hidden`}>
            
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="w-full h-full bg-white/20 transform rotate-12 scale-150 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
            </div>

            {/* Ad Label */}
            <div className="absolute top-2 right-2 bg-white/20 px-2 py-1 rounded text-xs font-medium">
              Sponsored
            </div>

            {/* Content */}
            <div className="relative z-10 flex-1 flex flex-col justify-center">
              <div className="text-3xl mb-2">
                {adContent.icon}
              </div>
              <h3 className="text-lg font-bold mb-2">
                {adContent.title}
              </h3>
              <p className="text-sm opacity-90 mb-4">
                {adContent.description}
              </p>
              
              {/* CTA Button */}
              <button className={`${adContent.buttonColor} px-4 py-2 rounded-md text-sm font-medium transition-colors w-full`}>
                {adContent.buttonText}
              </button>
            </div>
          </div>
        </div>

        {/* Right side - Visual/Image space (50%) */}
        <div className="w-1/2 bg-gray-100 flex items-center justify-center">
          <div className="text-6xl opacity-20">
            {adContent.icon}
          </div>
        </div>
      </article>
    );
  }

  // Vertical layout (default)
  return (
    <article 
      className={containerClasses}
      style={{ fontSize: config.fontSize }}
      onClick={onClick}
    >
      <div className={`${adContent.background} h-full flex flex-col justify-between ${config.padding} text-white relative overflow-hidden`}>
        
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="w-full h-full bg-white/20 transform rotate-12 scale-150 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
        </div>

        {/* Ad Label */}
        <div className="absolute top-2 right-2 bg-white/20 px-2 py-1 rounded text-xs font-medium">
          Sponsored
        </div>

        {/* Content */}
        <div className="relative z-10 flex-1 flex flex-col justify-center">
          <div className="text-center mb-4">
            <div className="text-4xl mb-3">
              {adContent.icon}
            </div>
            <h3 className="text-lg font-bold mb-2">
              {adContent.title}
            </h3>
            <p className="text-sm opacity-90 mb-4">
              {adContent.description}
            </p>
          </div>
        </div>

        {/* CTA Button */}
        <div className="relative z-10">
          <button className={`${adContent.buttonColor} px-4 py-2 rounded-md text-sm font-medium transition-colors w-full`}>
            {adContent.buttonText}
          </button>
        </div>
      </div>
    </article>
  );
};

export default BaseAdCard;