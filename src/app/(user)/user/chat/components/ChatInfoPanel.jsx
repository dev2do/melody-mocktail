import React from 'react';
import { Button } from '@/components/ui/button';
import { Home, Plane, MapPin, Calendar, User } from 'lucide-react';

export function ChatInfoPanel({ selectedUser }) {
    if (!selectedUser) {
        return null;
    }

    const hasPropertyDetails = selectedUser.property_details && selectedUser.property_details.length > 0;
    const hasCompanionDetails = selectedUser.companion_details && selectedUser.companion_details.length > 0;
    const hasAnyDetails = hasPropertyDetails || hasCompanionDetails;

    const getType=(post_type,id)=>{
        if(post_type==='rental'){
            return  window.open(`/rentals/posting/${id}`, '_blank')
        }
        return  window.open(`/rentals/seeking/${id}`, '_blank')
    }
    return (
        <div className='hidden xl:flex w-70 border-l border-gray-200 bg-white flex-col'>
            <div className='flex-1 flex flex-col overflow-hidden'>
                <div className='border-b border-gray-200 flex-shrink-0'>
                    <div className='p-6 flex items-center gap-2 h-[88px]'>
                        <svg className='w-5 h-5 text-gray-500' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                            <path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z' />
                        </svg>
                        <h3 className='font-semibold text-gray-900'>About this conversation</h3>
                    </div>
                </div>

                {/* Scrollable content section */}
                <div className='flex-1 overflow-y-auto p-2'>
                    {hasAnyDetails ? (
                        <div className='space-y-2'>
                            {/* Property Details Section */}
                            {hasPropertyDetails && (
                                <div className='space-y-2'>
                                    <h3 className='text-sm font-semibold text-gray-700 uppercase tracking-wide flex items-center gap-2'>
                                        <Home className='w-4 h-4' />
                                        Properties ({selectedUser.property_details.length})
                                    </h3>
                                    {selectedUser.property_details.map((property, index) => (
                                        <div key={property.property_id || index} className='bg-gray-50 rounded-lg p-4'>
                                            <div className='flex items-center gap-2 mb-2'>
                                                <span className='bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full font-medium'>PROPERTY</span>
                                            </div>
                                            <h4 className='font-medium text-gray-900 mb-2'>Property {index + 1}</h4>

                                            <div className='mb-4'>
                                                <img
                                                    src={property.image || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=300&h=200&fit=crop'}
                                                    alt='Property'
                                                    className='w-full h-32 object-cover rounded-lg'
                                                />
                                            </div>

                                            <h5 className='font-semibold text-gray-900 mb-2 line-clamp-2'>
                                                {property.title}
                                            </h5>
                                            
                                            {property.rent_price && (
                                                <div className='flex items-center gap-1 text-sm text-gray-600 mb-2'>
                                                    <span className='font-semibold text-green-600'>₹{property.rent_price}/month</span>
                                                </div>
                                            )}

                                            <div className='flex items-center gap-1 text-sm text-gray-600 mb-4'>
                                                <Calendar className='w-4 h-4' />
                                                <span className='text-xs text-gray-500'>
                                                    {property.time ? new Date(property.time).toLocaleDateString() : 'Recently shared'}
                                                </span>
                                            </div>

                                            <Button 
                                                className='w-full bg-teal-700 hover:bg-teal-800 text-white text-sm'
                                                onClick={()=>getType(property.post_type,property.property_id)}
                                            >
                                                View Property
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Companion Details Section */}
                            {hasCompanionDetails && (
                                <div className='space-y-4'>
                                    <h3 className='text-sm font-semibold text-gray-700 uppercase tracking-wide flex items-center gap-2'>
                                        <Plane className='w-4 h-4' />
                                        Travel Companions ({selectedUser.companion_details.length})
                                    </h3>
                                    {selectedUser.companion_details.map((companion, index) => (
                                        <div key={companion.companion_id || index} className='bg-orange-50 rounded-lg p-4'>
                                            <div className='flex items-center gap-2 mb-2'>
                                                <span className='bg-orange-100 text-orange-700 text-xs px-2 py-1 rounded-full font-medium'>TRAVEL COMPANION</span>
                                            </div>
                                            <h4 className='font-medium text-gray-900 mb-3'>Travel Request {index + 1}</h4>

                                            {/* Traveler Info */}
                                            <div className='space-y-3 mb-4'>
                                                <div className='flex items-center gap-2'>
                                                    <User className='w-4 h-4 text-gray-500' />
                                                    <div>
                                                        <span className='font-medium text-gray-900'>{companion.passenger_name}</span>
                                                        <div className='text-sm text-gray-600'>
                                                            {companion.age} years old • {companion.gender}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Travel Route */}
                                                {(companion.from || companion.to) && (
                                                    <div className='bg-white rounded-lg p-3 border'>
                                                        <div className='flex items-center gap-2 text-sm'>
                                                            <MapPin className='w-4 h-4 text-green-600' />
                                                            <div className='flex-1'>
                                                                <div className='font-medium text-gray-900'>
                                                                    {companion.from?.city || 'Departure City'}
                                                                </div>
                                                                <div className='text-xs text-gray-500'>
                                                                    {companion.from?.airport_code && `(${companion.from.airport_code})`}
                                                                </div>
                                                            </div>
                                                            <div className='text-gray-400'>→</div>
                                                            <div className='flex-1 text-right'>
                                                                <div className='font-medium text-gray-900'>
                                                                    {companion.to?.city || 'Destination City'}
                                                                </div>
                                                                <div className='text-xs text-gray-500'>
                                                                    {companion.to?.airport_code && `(${companion.to.airport_code})`}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Travel Dates */}
                                                {(companion.from?.date || companion.to?.date) && (
                                                    <div className='bg-white rounded-lg p-3 border'>
                                                        <div className='text-sm'>
                                                            <div className='font-medium text-gray-700 mb-1'>Travel Dates</div>
                                                            {companion.from?.date && (
                                                                <div className='text-gray-600'>
                                                                    Departure: {new Date(companion.from.date).toLocaleDateString()}
                                                                    {companion.from.time && ` at ${companion.from.time}`}
                                                                </div>
                                                            )}
                                                            {companion.to?.date && (
                                                                <div className='text-gray-600'>
                                                                    Arrival: {new Date(companion.to.date).toLocaleDateString()}
                                                                    {companion.to.time && ` at ${companion.to.time}`}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Flexible Dates Info */}
                                                {(companion.from?.flexible_date || companion.to?.flexible_date) && (
                                                    <div className='flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded'>
                                                        <Calendar className='w-3 h-3' />
                                                        Flexible with dates
                                                    </div>
                                                )}
                                            </div>

                                            <div className='flex items-center gap-1 text-sm text-gray-600 mb-4'>
                                                <Calendar className='w-4 h-4' />
                                                <span className='text-xs text-gray-500'>
                                                    {companion.time ? new Date(companion.time).toLocaleDateString() : 'Recently shared'}
                                                </span>
                                            </div>

                                            <Button 
                                                className='w-full bg-orange-600 hover:bg-orange-700 text-white text-sm'
                                                onClick={() => window.open(`/travel-companion/seeking/${companion.companion_id}`, '_blank')}
                                            >
                                                View post
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ) : (
                        // Show "no details" UI when no property_details or companion_details
                        <div className='bg-gray-50 rounded-lg p-6 text-center'>
                            <div className='w-16 h-16 mx-auto mb-4 bg-gray-200 rounded-full flex items-center justify-center'>
                                <svg className='w-8 h-8 text-gray-400' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                                    <path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z' />
                                </svg>
                            </div>
                            <h4 className='font-medium text-gray-900 mb-2'>No Shared Content</h4>
                            <p className='text-sm text-gray-500 mb-4'>
                                No properties or travel companion requests have been shared in this conversation yet.
                            </p>
                            <div className='text-xs text-gray-400'>
                                Shared content will appear here
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}