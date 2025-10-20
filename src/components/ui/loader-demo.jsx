"use client";
import React from "react";
import { 
  HousingLoader, 
  TravelLoader, 
  LegalLoader, 
  EventsLoader, 
  PlatformLoader, 
  CardSkeletonLoader, 
  InlineSpinner, 
  PageLoader 
} from "./themed-loaders";

// Demo component to showcase all loaders
const LoaderDemo = () => {
  return (
    <div className="p-8 space-y-12 bg-gray-50 min-h-screen">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">MelodyMocktail Loaders</h1>
        <p className="text-gray-600">Themed loaders for housing, travel, legal, and events</p>
      </div>

      {/* Individual Service Loaders */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <h3 className="font-semibold mb-4 text-center">Housing Loader</h3>
          <HousingLoader />
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm">
          <h3 className="font-semibold mb-4 text-center">Travel Loader</h3>
          <TravelLoader />
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm">
          <h3 className="font-semibold mb-4 text-center">Legal Loader</h3>
          <LegalLoader />
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm">
          <h3 className="font-semibold mb-4 text-center">Events Loader</h3>
          <EventsLoader />
        </div>
      </div>

      {/* Platform Loader */}
      <div className="bg-white rounded-lg p-6 shadow-sm">
        <h3 className="font-semibold mb-4 text-center">Platform Loader</h3>
        <PlatformLoader />
      </div>

      {/* Card Skeleton Loaders */}
      <div className="space-y-6">
        <h3 className="text-xl font-semibold text-center">Card Skeleton Loaders</h3>
        
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <h4 className="font-medium mb-4">Housing Cards</h4>
          <CardSkeletonLoader count={3} type="housing" />
        </div>

        <div className="bg-white rounded-lg p-4 shadow-sm">
          <h4 className="font-medium mb-4">Travel Cards</h4>
          <CardSkeletonLoader count={3} type="travel" />
        </div>
      </div>

      {/* Inline Spinners */}
      <div className="bg-white rounded-lg p-6 shadow-sm">
        <h3 className="font-semibold mb-4 text-center">Inline Spinners</h3>
        <div className="flex justify-center space-x-8 items-center">
          <div className="text-center">
            <InlineSpinner size="xs" />
            <p className="text-sm mt-2">Extra Small</p>
          </div>
          <div className="text-center">
            <InlineSpinner size="sm" />
            <p className="text-sm mt-2">Small</p>
          </div>
          <div className="text-center">
            <InlineSpinner size="md" />
            <p className="text-sm mt-2">Medium</p>
          </div>
          <div className="text-center">
            <InlineSpinner size="lg" />
            <p className="text-sm mt-2">Large</p>
          </div>
        </div>
      </div>

      {/* Usage Examples */}
      <div className="bg-white rounded-lg p-6 shadow-sm">
        <h3 className="font-semibold mb-4">Usage Examples</h3>
        <div className="space-y-4 text-sm">
          <div className="bg-gray-100 p-3 rounded">
            <p className="font-medium">Travel Companion Page:</p>
            <code className="text-blue-600">{"<TravelLoader message=\"Finding your travel buddy...\" />"}</code>
          </div>
          <div className="bg-gray-100 p-3 rounded">
            <p className="font-medium">Housing Listings:</p>
            <code className="text-blue-600">{"<CardSkeletonLoader count={6} type=\"housing\" />"}</code>
          </div>
          <div className="bg-gray-100 p-3 rounded">
            <p className="font-medium">Button Loading:</p>
            <code className="text-blue-600">{"<InlineSpinner size=\"sm\" />"}</code>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoaderDemo;