"use client";
import React, { useState, useEffect } from 'react';
import api from '@/lib/axios';
import Cookies from 'js-cookie';
import { Button } from '@/components/ui/button';
import { Loader2, MapPin, Calendar, DollarSign, Bed, Bath, Square } from 'lucide-react';



export function PropertyDetails({ propertyId, onClose }) {
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const token = Cookies.get('userToken');

  useEffect(() => {
    const fetchPropertyDetails = async () => {
      if (!propertyId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await api.get(`/api/v1/property/${propertyId}`)

        const propertyData = response.data.data.property;
        setProperty(propertyData);
      } catch (err) {
        console.error("Error fetching property details:", err);
        setError('Failed to load property details');
      } finally {
        setLoading(false);
      }
    };

    fetchPropertyDetails();
  }, [propertyId, token]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-6">
        <Loader2 className="w-6 h-6 animate-spin text-gray-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-center">
        <p className="text-red-500 text-sm">{error}</p>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="p-4 text-center">
        <p className="text-gray-500 text-sm">No property details available</p>
      </div>
    );
  }

  // Get the first image or fallback
  const propertyImage = property.images && property.images.length > 0 
    ? property.images[0] 
    : 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=300&h=200&fit=crop';

  // Format rent price
  const rentPrice = property.rent_price || property.rent_starts_from || 'N/A';
  
  // Get property type badge
  const getPropertyTypeBadge = () => {
    if (property.property_for === 'rent') {
      return { text: 'RENTAL OFFER', color: 'bg-green-100 text-green-700' };
    } else if (property.property_for === 'seeking') {
      return { text: 'RENTAL REQUIREMENT', color: 'bg-blue-100 text-blue-700' };
    }
    return { text: 'PROPERTY', color: 'bg-gray-100 text-gray-700' };
  };

  const badge = getPropertyTypeBadge();

  return (
    <div className="bg-gray-50 rounded-lg p-4">
      <div className="flex items-center gap-2 mb-2">
        <span className={`text-xs px-2 py-1 rounded-full font-medium ${badge.color}`}>
          {badge.text}
        </span>
      </div>
      
      <h4 className="font-medium text-gray-900 mb-2">Property Details</h4>

      <div className="mb-4">
        <img
          src={propertyImage}
          alt="Property"
          className="w-full h-32 object-cover rounded-lg"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=300&h=200&fit=crop';
          }}
        />
      </div>

      <h5 className="font-semibold text-gray-900 mb-2 line-clamp-2">
        {property.title || property.property_name || 'Property Listing'}
      </h5>
      
      <div className="flex items-center gap-1 text-sm text-gray-600 mb-2">
        <MapPin className="w-4 h-4" />
        <span className="line-clamp-1">
          {property.address || `${property.city || ''}, ${property.state || ''}`}
        </span>
      </div>

      <div className="text-2xl font-bold text-gray-900 mb-4">
        ${rentPrice}{rentPrice !== 'N/A' ? '/month' : ''}
      </div>

      {/* Property details */}
      <div className="grid grid-cols-2 gap-2 mb-4 text-xs">
        {property.total_bedrooms && (
          <div className="flex items-center gap-1 text-gray-600">
            <Bed className="w-3 h-3" />
            <span>{property.total_bedrooms} bed</span>
          </div>
        )}
        {property.total_bathrooms && (
          <div className="flex items-center gap-1 text-gray-600">
            <Bath className="w-3 h-3" />
            <span>{property.total_bathrooms} bath</span>
          </div>
        )}
        {property.property_size && (
          <div className="flex items-center gap-1 text-gray-600">
            <Square className="w-3 h-3" />
            <span>{property.property_size} sqft</span>
          </div>
        )}
        {property.available_from_date && (
          <div className="flex items-center gap-1 text-gray-600">
            <Calendar className="w-3 h-3" />
            <span>{new Date(property.available_from_date).toLocaleDateString()}</span>
          </div>
        )}
      </div>

      <Button 
        className="w-full bg-teal-700 hover:bg-teal-800 text-white"
        onClick={() => {
          // Open property detail page in new tab
          window.open(`/rental/${propertyId}`, '_blank');
        }}
      >
        View Full Listing
      </Button>
    </div>
  );
}