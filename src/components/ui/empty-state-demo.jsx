"use client";
import React, { useState } from "react";
import { 
  EmptyState, 
  HousingEmptyState, 
  TravelEmptyState, 
  LegalEmptyState, 
  EventsEmptyState, 
  ComingSoonState, 
  SmartEmptyState 
} from "./empty-states";
import { Button } from "@/components/ui/button";

// Demo component to showcase all empty states
const EmptyStateDemo = () => {
  const [selectedCategory, setSelectedCategory] = useState("Housing");
  const [selectedType, setSelectedType] = useState("listings");
  const [selectedFilter, setSelectedFilter] = useState("All");

  const categories = ["Housing", "Travel Companion", "Legal", "Events"];
  const types = ["listings", "create", "search"];
  const filters = ["All", "Draft", "Active", "Expired"];

  const handleCreateClick = () => {
    alert(`Create ${selectedCategory} clicked!`);
  };

  return (
    <div className="p-8 space-y-8 bg-gray-50 min-h-screen">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">MelodyMocktail Empty States</h1>
        <p className="text-gray-600">Comprehensive empty states for all platform services</p>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-lg p-6 shadow-sm">
        <h3 className="font-semibold mb-4">Demo Controls</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Category</label>
            <select 
              value={selectedCategory} 
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full border rounded px-3 py-2"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Type</label>
            <select 
              value={selectedType} 
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full border rounded px-3 py-2"
            >
              {types.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Filter</label>
            <select 
              value={selectedFilter} 
              onChange={(e) => setSelectedFilter(e.target.value)}
              className="w-full border rounded px-3 py-2"
            >
              {filters.map(filter => (
                <option key={filter} value={filter}>{filter}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Smart Empty State Demo */}
      <div className="bg-white rounded-lg shadow-sm">
        <div className="p-4 border-b">
          <h3 className="font-semibold">Smart Empty State</h3>
          <p className="text-sm text-gray-600">
            Category: {selectedCategory} | Type: {selectedType} | Filter: {selectedFilter}
          </p>
        </div>
        <SmartEmptyState 
          category={selectedCategory}
          type={selectedType}
          onCreateClick={handleCreateClick}
          filter={selectedFilter}
        />
      </div>

      {/* Individual Empty States */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-4 border-b">
            <h3 className="font-semibold">Housing Empty State</h3>
          </div>
          <HousingEmptyState 
            type={selectedType}
            onCreateClick={handleCreateClick}
            filter={selectedFilter}
          />
        </div>

        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-4 border-b">
            <h3 className="font-semibold">Travel Companion Empty State</h3>
          </div>
          <TravelEmptyState 
            type={selectedType}
            onCreateClick={handleCreateClick}
            filter={selectedFilter}
          />
        </div>

        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-4 border-b">
            <h3 className="font-semibold">Legal Services Empty State</h3>
          </div>
          <LegalEmptyState 
            type={selectedType}
          />
        </div>

        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-4 border-b">
            <h3 className="font-semibold">Events Empty State</h3>
          </div>
          <EventsEmptyState 
            type={selectedType}
            onCreateClick={handleCreateClick}
            filter={selectedFilter}
          />
        </div>
      </div>

      {/* Coming Soon States */}
      <div className="space-y-6">
        <h3 className="text-xl font-semibold text-center">Coming Soon States</h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-sm">
            <div className="p-4 border-b">
              <h3 className="font-semibold">Legal Services Coming Soon</h3>
            </div>
            <ComingSoonState category="Legal" />
          </div>

          <div className="bg-white rounded-lg shadow-sm">
            <div className="p-4 border-b">
              <h3 className="font-semibold">Events Coming Soon</h3>
            </div>
            <ComingSoonState category="Events" />
          </div>
        </div>
      </div>

      {/* Usage Examples */}
      <div className="bg-white rounded-lg p-6 shadow-sm">
        <h3 className="font-semibold mb-4">Usage Examples</h3>
        <div className="space-y-4 text-sm">
          <div className="bg-gray-100 p-3 rounded">
            <p className="font-medium">Smart Empty State (Recommended):</p>
            <code className="text-blue-600">
              {"<SmartEmptyState category=\"Housing\" type=\"listings\" onCreateClick={handleCreate} filter=\"All\" />"}
            </code>
          </div>
          <div className="bg-gray-100 p-3 rounded">
            <p className="font-medium">Specific Empty State:</p>
            <code className="text-blue-600">
              {"<HousingEmptyState type=\"create\" onCreateClick={handleCreate} />"}
            </code>
          </div>
          <div className="bg-gray-100 p-3 rounded">
            <p className="font-medium">Coming Soon State:</p>
            <code className="text-blue-600">
              {"<ComingSoonState category=\"Legal\" />"}
            </code>
          </div>
        </div>
      </div>

      {/* Features List */}
      <div className="bg-white rounded-lg p-6 shadow-sm">
        <h3 className="font-semibold mb-4">Features</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-medium mb-2">Empty State Features:</h4>
            <ul className="text-sm space-y-1 text-gray-600">
              <li>• Service-specific icons and messaging</li>
              <li>• Context-aware action buttons</li>
              <li>• Filter-aware descriptions</li>
              <li>• Responsive design</li>
              <li>• Brand-consistent styling</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-2">Coming Soon Features:</h4>
            <ul className="text-sm space-y-1 text-gray-600">
              <li>• Feature preview cards</li>
              <li>• Notification signup</li>
              <li>• Feedback collection</li>
              <li>• Progress indicators</li>
              <li>• Interactive elements</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmptyStateDemo;