'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { 
  CalendarDays, 
  Bed, 
  Bath, 
  Ruler, 
  Home, 
  Edit, 
  MapPin, 
  DollarSign,
  Star,
  Users,
  CheckCircle,
  Clock
} from 'lucide-react';
import Image from 'next/image';

export default function EditPreview({ formData, onBack, onSubmit, propertyData }) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCurrency = (amount, currency = 'USD') => {
    const currencySymbols = {
      'USD': '$',
      'EUR': '€',
      'GBP': '£',
      'CAD': 'C$',
      'AUD': 'A$',
      'INR': '₹'
    };
    return `${currencySymbols[currency] || '$'}${amount}`;
  };

  const formatLeaseDuration = (duration) => {
    const durations = {
      '1_month': '1 Month',
      '3_months': '3 Months',
      '6_months': '6 Months',
      '1_year': '1 Year',
      '2_years': '2 Years',
      'flexible': 'Flexible'
    };
    return durations[duration] || duration;
  };

  const getMainImage = () => {
    if (formData?.property_photos && formData.property_photos.length > 0) {
      return formData.property_photos[0];
    }
    return '/images/placeholder-property.jpg';
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-2xl font-bold">Preview Your Listing</h3>
          <p className="text-gray-600">Review all details before publishing your property listing</p>
        </div>
        <Button variant="secondary" className="flex items-center gap-2">
          <Edit className="w-4 h-4" />
          Edit Details
        </Button>
      </div>

      {/* Main Property Card */}
      <Card className="overflow-hidden">
        {/* Header */}
        <div className="relative h-64 md:h-80">
          <Image
            src={getMainImage()}
            alt={formData?.title || 'Property'}
            fill
            className="object-cover"
          />
          <div className="absolute top-4 left-4">
            <Badge className="bg-[#EE436B] text-white">
              {formData?.property_type?.toUpperCase()}
            </Badge>
          </div>
          <div className="absolute top-4 right-4">
            <Badge variant="secondary">
              {formData?.rental_type?.replace('_', ' ').toUpperCase()}
            </Badge>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Title and Address */}
          <div>
            <h2 className="text-2xl font-bold mb-2">{formData?.title}</h2>
            <div className="flex items-center text-gray-600">
              <MapPin className="w-4 h-4 mr-1" />
              <span className="text-sm">
                {formData?.address?.house_no}, {formData?.address?.address_details}, 
                {formData?.address?.city}, {formData?.address?.state}, {formData?.address?.country}
              </span>
            </div>
          </div>

          {/* Key Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <DollarSign className="w-6 h-6 mx-auto mb-2 text-[#EE436B]" />
              <p className="text-lg font-bold">
                {formatCurrency(formData?.rent_price, formData?.rent_currency)}
              </p>
              <p className="text-xs text-gray-600">Monthly Rent</p>
            </div>
            
            <div className="text-center p-4 border rounded-lg">
              <CalendarDays className="w-6 h-6 mx-auto mb-2 text-[#EE436B]" />
              <p className="text-lg font-bold">
                {formatLeaseDuration(formData?.lease_duration)}
              </p>
              <p className="text-xs text-gray-600">Lease Duration</p>
            </div>
            
            {formData?.room_details && formData.room_details.length > 0 && (
              <>
                <div className="text-center p-4 border rounded-lg">
                  <Bed className="w-6 h-6 mx-auto mb-2 text-[#EE436B]" />
                  <p className="text-lg font-bold">{formData.room_details.length}</p>
                  <p className="text-xs text-gray-600">Rooms</p>
                </div>
                
                <div className="text-center p-4 border rounded-lg">
                  <Bath className="w-6 h-6 mx-auto mb-2 text-[#EE436B]" />
                  <p className="text-lg font-bold">
                    {formData.room_details.reduce((total, room) => total + (room.bathrooms || 0), 0)}
                  </p>
                  <p className="text-xs text-gray-600">Bathrooms</p>
                </div>
              </>
            )}
          </div>

          {/* Description */}
          <div>
            <h3 className="font-semibold mb-2">Description</h3>
            <p className="text-gray-700 text-sm leading-relaxed">
              {formData?.overview}
            </p>
          </div>
        </div>
      </Card>

      {/* Detailed Information Tabs */}
      <Tabs defaultValue="amenities" className="w-full">
        <TabsList className="grid grid-cols-5 w-full">
          <TabsTrigger value="amenities">Amenities</TabsTrigger>
          <TabsTrigger value="rooms">Rooms</TabsTrigger>
          <TabsTrigger value="policies">Policies</TabsTrigger>
          <TabsTrigger value="bills">Bills</TabsTrigger>
          <TabsTrigger value="media">Media</TabsTrigger>
        </TabsList>

        {/* Amenities */}
        <TabsContent value="amenities" className="mt-6">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Property Amenities</h3>
            
            {formData?.top_amenities && formData.top_amenities.length > 0 && (
              <div className="mb-6">
                <h4 className="font-medium mb-3 flex items-center gap-2">
                  <Star className="w-4 h-4 text-[#EE436B] fill-current" />
                  Top Features
                </h4>
                <div className="flex flex-wrap gap-2">
                  {formData.top_amenities.map((feature, index) => (
                    <Badge key={index} className="bg-[#EE436B] text-white">
                      {feature}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h4 className="font-medium mb-3">All Amenities</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                {formData?.amenities?.map((amenity, index) => (
                  <Badge key={index} variant="outline">
                    {amenity}
                  </Badge>
                ))}
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Rooms */}
        <TabsContent value="rooms" className="mt-6">
          <div className="grid gap-4">
            {formData?.room_details?.map((room, index) => (
              <Card key={index} className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-semibold">
                    {room.room_number || `Room ${index + 1}`}
                  </h3>
                  <Badge variant="outline">{room.room_type}</Badge>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div className="text-center">
                    <Bed className="w-5 h-5 mx-auto mb-1 text-gray-600" />
                    <p className="text-sm font-medium">{room.total_beds || 'N/A'} Beds</p>
                  </div>
                  <div className="text-center">
                    <Bath className="w-5 h-5 mx-auto mb-1 text-gray-600" />
                    <p className="text-sm font-medium">{room.bath_type || 'N/A'}</p>
                  </div>
                  <div className="text-center">
                    <Ruler className="w-5 h-5 mx-auto mb-1 text-gray-600" />
                    <p className="text-sm font-medium">{room.room_size || 'N/A'} sq ft</p>
                  </div>
                  {room.rent_price && (
                    <div className="text-center">
                      <DollarSign className="w-5 h-5 mx-auto mb-1 text-gray-600" />
                      <p className="text-sm font-medium">
                        {formatCurrency(room.rent_price, formData?.rent_currency)}/mo
                      </p>
                    </div>
                  )}
                </div>

                {room.room_amenities && room.room_amenities.length > 0 && (
                  <div className="mb-4">
                    <h4 className="font-medium mb-2">Room Amenities</h4>
                    <div className="flex flex-wrap gap-1">
                      {room.room_amenities.map((amenity, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {amenity}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Room Media */}
                {((room.room_photos && room.room_photos.length > 0) || (room.room_videos && room.room_videos.length > 0)) && (
                  <div>
                    <h4 className="font-medium mb-2">Room Media</h4>
                    
                    {/* Room Photos */}
                    {room.room_photos && room.room_photos.length > 0 && (
                      <div className="mb-3">
                        <p className="text-xs text-gray-600 mb-2">Photos ({room.room_photos.length})</p>
                        <div className="grid grid-cols-3 gap-2">
                          {room.room_photos.slice(0, 3).map((photo, idx) => (
                            <div key={idx} className="aspect-square relative rounded overflow-hidden">
                              <Image
                                src={photo}
                                alt={`Room photo ${idx + 1}`}
                                fill
                                className="object-cover"
                              />
                            </div>
                          ))}
                          {room.room_photos.length > 3 && (
                            <div className="aspect-square bg-gray-100 rounded flex items-center justify-center">
                              <span className="text-xs text-gray-600">+{room.room_photos.length - 3} more</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    
                    {/* Room Videos */}
                    {room.room_videos && room.room_videos.length > 0 && (
                      <div>
                        <p className="text-xs text-gray-600 mb-2">Videos ({room.room_videos.length})</p>
                        <div className="grid grid-cols-2 gap-2">
                          {room.room_videos.slice(0, 2).map((video, idx) => (
                            <div key={idx} className="aspect-video relative rounded overflow-hidden">
                              <video
                                src={video}
                                className="w-full h-full object-cover"
                                controls={false}
                                muted
                              />
                            </div>
                          ))}
                          {room.room_videos.length > 2 && (
                            <div className="aspect-video bg-gray-100 rounded flex items-center justify-center">
                              <span className="text-xs text-gray-600">+{room.room_videos.length - 2} more</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Policies */}
        <TabsContent value="policies" className="mt-6">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Property Policies</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium mb-3">General Policies</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Preferred Tenant:</span>
                    <Badge variant="outline">{formData?.preferred_tenant}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Furnished:</span>
                    <Badge variant="outline">{formData?.preferences?.furnished}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Smoking:</span>
                    <Badge variant="outline">{formData?.preferences?.smoking}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Drinking:</span>
                    <Badge variant="outline">{formData?.preferences?.drinking}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Pets:</span>
                    <Badge variant="outline">{formData?.preferences?.pet_policy}</Badge>
                  </div>
                </div>
              </div>
              
              {formData?.tenant_questions && formData.tenant_questions.length > 0 && (
                <div>
                  <h4 className="font-medium mb-3">Tenant Questions</h4>
                  <ul className="space-y-1">
                    {formData.tenant_questions.map((question, index) => (
                      <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                        <CheckCircle className="w-3 h-3 mt-1 text-green-500 flex-shrink-0" />
                        {question}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </Card>
        </TabsContent>

        {/* Bills */}
        <TabsContent value="bills" className="mt-6">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Bills Included in Rent</h3>
            
            {formData?.bills_included && formData.bills_included.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {formData.bills_included.map((bill, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">{bill}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600">No bills included in rent</p>
            )}
          </Card>
        </TabsContent>

        {/* Media */}
        <TabsContent value="media" className="mt-6">
          <div className="space-y-6">
            {/* Images */}
            {formData?.property_photos && formData.property_photos.length > 0 && (
              <Card className="p-6">
                <h3 className="font-semibold mb-4">Property Images ({formData.property_photos.length})</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {formData.property_photos.map((image, index) => (
                    <div key={index} className="aspect-square relative rounded-lg overflow-hidden">
                      <Image
                        src={image}
                        alt={`Property image ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Videos */}
            {formData?.property_videos && formData.property_videos.length > 0 && (
              <Card className="p-6">
                <h3 className="font-semibold mb-4">Property Videos ({formData.property_videos.length})</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {formData.property_videos.map((video, index) => (
                    <div key={index} className="aspect-video relative rounded-lg overflow-hidden">
                      <video
                        src={video}
                        controls
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Room Media */}
            {formData?.room_details && formData.room_details.some(room => (room.room_photos && room.room_photos.length > 0) || (room.room_videos && room.room_videos.length > 0)) && (
              <Card className="p-6">
                <h3 className="font-semibold mb-4">Room Media</h3>
                <div className="space-y-6">
                  {formData.room_details.map((room, roomIndex) => (
                    ((room.room_photos && room.room_photos.length > 0) || (room.room_videos && room.room_videos.length > 0)) && (
                      <div key={roomIndex}>
                        <h4 className="font-medium mb-3">{room.room_number || `Room ${roomIndex + 1}`}</h4>
                        
                        {/* Room Photos */}
                        {room.room_photos && room.room_photos.length > 0 && (
                          <div className="mb-4">
                            <p className="text-sm text-gray-600 mb-2">Photos ({room.room_photos.length})</p>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                              {room.room_photos.map((photo, photoIndex) => (
                                <div key={photoIndex} className="aspect-square relative rounded-lg overflow-hidden">
                                  <Image
                                    src={photo}
                                    alt={`${room.room_number || 'Room'} photo ${photoIndex + 1}`}
                                    fill
                                    className="object-cover"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {/* Room Videos */}
                        {room.room_videos && room.room_videos.length > 0 && (
                          <div>
                            <p className="text-sm text-gray-600 mb-2">Videos ({room.room_videos.length})</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {room.room_videos.map((video, videoIndex) => (
                                <div key={videoIndex} className="aspect-video relative rounded-lg overflow-hidden">
                                  <video
                                    src={video}
                                    controls
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  ))}
                </div>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Availability Info */}
      <Card className="p-6 bg-green-50 border-green-200">
        <div className="flex items-center gap-3">
          <Clock className="w-6 h-6 text-green-600" />
          <div>
            <h3 className="font-semibold text-green-800">Available from {formData?.available_from_date}</h3>
            <p className="text-sm text-green-600">
              Lease duration: {formatLeaseDuration(formData?.lease_duration)}
            </p>
          </div>
        </div>
      </Card>

      {/* Final Actions */}
      <Card className="p-6 bg-blue-50 border-blue-200">
        <div className="text-center space-y-4">
          <h3 className="font-semibold text-blue-800">Ready to Update Your Listing?</h3>
          <p className="text-sm text-blue-600">
            By updating, you confirm that all information is accurate and up to date.
          </p>
          
          <div className="flex justify-center gap-4">
            <Button 
              variant="outline" 
              onClick={onBack}
              disabled={isSubmitting}
            >
              Back to Edit
            </Button>
            
            <Button 
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="bg-[#EE436B] hover:bg-[#EE436B]/90 min-w-[140px]"
            >
              {isSubmitting ? 'Updating...' : 'Update Listing'}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}