'use client';

import { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import {
  Upload,
  X,
  Image as ImageIcon,
  Video,
  Plus,
  AirVent,
  Thermometer,
  Bath,
  Trees,
  Square,
  Armchair,
  Monitor,
  Wifi,
  ChefHat,
  Microwave as MicrowaveIcon,
  Tv,
  Calendar,
  Home,
  Refrigerator,
  Crown,
  Loader2,
  Eye,
  Star,
  Play,
  GripVertical
} from 'lucide-react';
import Image from 'next/image';
import { toast } from 'react-toastify';
import Cookies from 'js-cookie';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import api from '@/lib/axios';  // Import the centralized API instance

const leaseDurations = [
  { value: '3_months', label: '3M' },
  { value: '6_months', label: '6M' },
  { value: '12_months', label: '12M' }
];

const furnishedOptions = [
  { value: 'fully_furnished', label: 'Fully' },
  { value: 'partly_furnished', label: 'Partly' },
  { value: 'not_furnished', label: 'No' }
];

const preferredTenantOptions = [
  { value: 'working', label: 'Working' },
  { value: 'student', label: 'Student' },
  { value: 'no_preference', label: 'No Preference' }
];

const genderOptions = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'no_preference', label: 'No Preference' }
];

const washroomOptions = [
  { value: 'attached_bath', label: 'Attached' },
  { value: 'shared_bath', label: 'Shared' }
];

const roomAmenities = [
  { name: 'Air Conditioning', icon: AirVent },
  { name: 'Central Heating', icon: Thermometer },
  { name: 'Private Bathroom', icon: Bath },
  { name: 'Balcony', icon: Trees },
  { name: 'Window', icon: Square },
  { name: 'Closet', icon: Home },
  { name: 'Desk', icon: Monitor },
  { name: 'Chair', icon: Armchair },
  { name: 'WiFi', icon: Wifi },
  { name: 'Refrigerator', icon: Refrigerator },
  { name: 'Microwave', icon: MicrowaveIcon },
  { name: 'TV/Cable', icon: Tv }
];

// Maximum file size: 6MB in bytes
const MAX_FILE_SIZE = 6 * 1024 * 1024;

export default function EditRoomConfiguration({ formData, updateFormData }) {
  const [rooms, setRooms] = useState(formData?.room_details || [{}]);
  const [currentRoom, setCurrentRoom] = useState(0);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [roomPhotos, setRoomPhotos] = useState([]);
  const [roomVideos, setRoomVideos] = useState([]);
  const [uploading, setUploading] = useState(false);

  // Add these state variables for main image/video tracking
  const [mainPhotoIndex, setMainPhotoIndex] = useState(0);
  const [mainVideoIndex, setMainVideoIndex] = useState(0);

  // Drag and drop state
  const [draggedImageIndex, setDraggedImageIndex] = useState(null);
  const [draggedVideoIndex, setDraggedVideoIndex] = useState(null);
  const [dragOverImageIndex, setDragOverImageIndex] = useState(null);
  const [dragOverVideoIndex, setDragOverVideoIndex] = useState(null);

  // Form state for current room
  const [roomData, setRoomData] = useState({
    room_number: '',
    room_size: '',
    available_from_date: '',
    rent_price: '',
    total_beds: '',
    available_beds: '',
    lease_duration: '3_months',
    furnished: 'fully_furnished',
    preferred_tenant: 'employee',
    preferred_gender: 'male',
    bath_type: 'attached',
    is_shared_room: false,
    sublease: false
  });

  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const token = Cookies.get("userToken");

  // Upload function for room media
  const uploadMedia = async (file) => {
    try {
      const data = new FormData();
      data.append('file', file);

      const response = await api.post('/api/v1/uploaded', data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        maxBodyLength: Infinity,
      });
      if (response.status === 200) {
        return response.data.data.url;
      }
    } catch (error) {
      console.log(error);
      toast.error(`File not uploaded: ${file.name}`);
      return null;
    }
  };

  // Load current room data when currentRoom changes
  useEffect(() => {
    if (rooms[currentRoom]) {
      const room = rooms[currentRoom];
      setRoomData({
        room_number: room.room_number || '',
        room_size: room.room_size?.toString() || '',
        available_from_date: room.available_from_date ? room.available_from_date.split('T')[0] : '',
        rent_price: room.rent_price?.toString() || '',
        total_beds: room.total_beds?.toString() || '',
        available_beds: room.available_beds?.toString() || '',
        rent_duration: room.rent_duration || '',
        furnished: room.furnished || '',
        preferred_tenant: room.preferred_tenant || '',
        preferred_gender: room.preferred_gender || '',
        bath_type: room.bath_type || '',
        is_shared_room: room.room_type === "shared_room" ? true : false,
        sublease: Boolean(room.sublease)
      });
      setSelectedAmenities(room.room_amenities || []);
      setRoomPhotos(room.room_photos || []);
      setRoomVideos(room.room_videos || []);
    } else {
      const newRooms = [...rooms, {}];
      setRoomData({
        room_number: '',
        room_size: '',
        available_from_date: '',
        rent_price: '',
        total_beds: '',
        available_beds: '',
        rent_duration: '',
        furnished: '',
        preferred_tenant: '',
        preferred_gender: '',
        bath_type: '',
        is_shared_room: false,
        sublease: false
      });
      setSelectedAmenities([]);
      setRoomPhotos([]);
      setRoomVideos([]);
      setRooms(newRooms);
      updateFormData({
        room_details: newRooms
      });
    }
  }, [currentRoom, rooms]);

  useEffect(() => {
    if (formData?.room_details && formData.room_details.length > 0) {
      const roomsChanged = JSON.stringify(rooms) !== JSON.stringify(formData.room_details);
      if (roomsChanged) {
        setRooms(formData.room_details);
      }
    }
  }, [formData?.room_details, rooms]);

  const handleAmenityToggle = (amenity) => {
    const updatedAmenities = selectedAmenities.includes(amenity.name)
      ? selectedAmenities.filter(a => a !== amenity.name)
      : [...selectedAmenities, amenity.name];

    setSelectedAmenities(updatedAmenities);

    // Auto-update the rooms array and parent state
    updateRoomAtIndex(currentRoom, { ...roomData, room_amenities: updatedAmenities });
  };

  // Handle media upload
  const handleMediaUpload = async (files, type) => {
    setUploading(true);
    const fileList = Array.from(files);

    // Validate file sizes first
    const validFiles = [];
    for (const file of fileList) {
      if (file.size > MAX_FILE_SIZE) {
        const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
        toast.error(`File "${file.name}" is too large (${fileSizeMB} MB). Maximum allowed size is 6 MB.`);
        continue; // Skip this file
      }
      validFiles.push(file);
    }

    if (validFiles.length === 0) {
      setUploading(false);
      return;
    }

    const uploadPromises = validFiles.map(file => uploadMedia(file));

    try {
      const uploadedUrls = await Promise.all(uploadPromises);
      const validUrls = uploadedUrls.filter(url => url !== null);

      let updatedPhotos = roomPhotos;
      let updatedVideos = roomVideos;

      if (type === 'image') {
        updatedPhotos = [...roomPhotos, ...validUrls];
        setRoomPhotos(updatedPhotos);
      } else if (type === 'video') {
        updatedVideos = [...roomVideos, ...validUrls];
        setRoomVideos(updatedVideos);
      }
      updateRoomAtIndex(currentRoom, {
        ...roomData,
        room_photos: updatedPhotos,
        room_videos: updatedVideos
      });
      if (validUrls.length > 0) {
        toast.success(`${validUrls.length} ${type}(s) uploaded successfully`);
      }
    } catch (error) {
      toast.error('Upload failed');
    } finally {
      setUploading(false);

      // Clear file input to allow re-selecting the same file
      if (type === 'image' && imageInputRef.current) {
        imageInputRef.current.value = '';
      } else if (type === 'video' && videoInputRef.current) {
        videoInputRef.current.value = '';
      }
    }
  };

  // Remove media
  const removeMedia = (index, type) => {
    let updatedPhotos = roomPhotos;
    let updatedVideos = roomVideos;
    if (type === 'image') {
      updatedPhotos = roomPhotos.filter((_, i) => i !== index);
      setRoomPhotos(updatedPhotos);
    } else if (type === 'video') {
      updatedVideos = roomVideos.filter((_, i) => i !== index);
      setRoomVideos(updatedVideos);
    }
    // Auto-update the rooms array and parent state
    updateRoomAtIndex(currentRoom, {
      ...roomData,
      room_photos: updatedPhotos,
      room_videos: updatedVideos
    });
  };

  // Auto-update room data when any field changes
  const updateRoomAtIndex = (roomIndex, updatedData) => {
    const updatedRooms = [...rooms];

    // Prepare the room data with proper API field names and types
    const roomData = {
      ...updatedRooms[roomIndex],
      ...updatedData,
      room_size: updatedData.room_size,
      rent_price: updatedData.rent_price,
      total_beds: updatedData.total_beds,
      available_beds: updatedData.available_beds,
      room_amenities: updatedData.room_amenities || selectedAmenities,
      room_photos: updatedData.room_photos || roomPhotos,
      room_videos: updatedData.room_videos || roomVideos,
      room_type: updatedData.is_shared_room ? "shared_room" : "single_room"
    };

    updatedRooms[roomIndex] = roomData;
    setRooms(updatedRooms);
    updateFormData({
      room_details: updatedRooms
    });
  };
  const addRoom = () => {
    if (formData?.rental_type === 'rooms') {
      const newRooms = [...rooms, {
        room_amenities
          : [
            "Air Conditioning",
            "Private Bathroom",
            "Desk",
            "WiFi",
            "Refrigerator"
          ]
      }];
      setRooms(newRooms);
      updateFormData({
        room_details: newRooms
      });
      setCurrentRoom(currentRoom + 1)
    }
  };

  const removeRoom = (index) => {
    if (rooms.length > 1) {
      const updatedRooms = rooms.filter((_, i) => i !== index);
      setRooms(updatedRooms);
      updateFormData({ room_details: updatedRooms });

      if (currentRoom >= updatedRooms.length) {
        setCurrentRoom(updatedRooms.length - 1);
      }
    }
  };

  const handleInputChange = (field, value) => {
    const updatedRoomData = {
      ...roomData,
      [field]: value
    };
    setRoomData(updatedRoomData);

    // Auto-update the rooms array and parent state
    updateRoomAtIndex(currentRoom, updatedRoomData);
  };

  const SelectionCard = ({ title, options, selectedValue, onChange, required = false }) => (
    <div className="bg-white flex flex-col" style={{ gap: '14px', }}>
      <div className="flex items-center" style={{ minHeight: '20px' }}>
        <span className="text-black text-base font-medium" style={{ fontSize: '16px', lineHeight: '24px' }}>
          {title}
        </span>
        {required && <span className="text-red-500 ml-1">*</span>}
      </div>
      <div className="flex" style={{ gap: '8px' }}>
        {options.map((option) => (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            className={cn(
              'flex-1 border rounded-lg text-center text-sm transition-all flex items-center justify-center',
              selectedValue === option.value
                ? 'bg-[#FFF5F7] border-[#FF6B85] text-black'
                : 'bg-white border-gray-300 text-black hover:border-gray-400'
            )}
            style={{
              padding: selectedValue === option.value ? '11.5px 4px 10.5px' : '13px 4px',
              minHeight: '42px',
              lineHeight: '20px',
              color: selectedValue === option.value ? '#FF6B85' : '#000'
            }}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );

  // Helper functions
  const getImageUrl = (image) => {
    if (typeof image === 'string') return image;
    return image?.url || image;
  };

  const getVideoUrl = (video) => {
    if (typeof video === 'string') return video;
    return video?.url || video;
  };

  // Image drag handlers
  const handleImageDragStart = (e, index) => {
    setDraggedImageIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleImageDragEnd = () => {
    setDraggedImageIndex(null);
    setDragOverImageIndex(null);
  };

  const handleImageDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverImageIndex(index);
  };

  const handleImageDrop = (e, dropIndex) => {
    e.preventDefault();
    if (draggedImageIndex !== null && draggedImageIndex !== dropIndex) {
      const newPhotos = [...roomPhotos];
      const draggedPhoto = newPhotos[draggedImageIndex];
      newPhotos.splice(draggedImageIndex, 1);
      newPhotos.splice(dropIndex, 0, draggedPhoto);

      setRoomPhotos(newPhotos);
      updateRoomAtIndex(currentRoom, {
        ...roomData,
        room_photos: newPhotos
      });
    }
    setDraggedImageIndex(null);
    setDragOverImageIndex(null);
  };

  // Video drag handlers
  const handleVideoDragStart = (e, index) => {
    setDraggedVideoIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleVideoDragEnd = () => {
    setDraggedVideoIndex(null);
    setDragOverVideoIndex(null);
  };

  const handleVideoDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverVideoIndex(index);
  };

  const handleVideoDrop = (e, dropIndex) => {
    e.preventDefault();
    if (draggedVideoIndex !== null && draggedVideoIndex !== dropIndex) {
      const newVideos = [...roomVideos];
      const draggedVideo = newVideos[draggedVideoIndex];
      newVideos.splice(draggedVideoIndex, 1);
      newVideos.splice(dropIndex, 0, draggedVideo);

      setRoomVideos(newVideos);
      updateRoomAtIndex(currentRoom, {
        ...roomData,
        room_videos: newVideos
      });
    }
    setDraggedVideoIndex(null);
    setDragOverVideoIndex(null);
  };



  return (
    <div className="w-full px-2">
      {/* Header */}
      <div className="flex items-start mb-4">
        <h2 className="text-black font-medium text-lg sm:text-xl lg:text-2xl">
          Configure Your Rooms
        </h2>
      </div>

      {/* Room Tabs */}
      <div className="flex items-stretch border-b border-gray-200 gap-1 sm:gap-2 pb-1 mb-6 overflow-x-auto">
        {rooms.map((room, index) => (
          <div key={index} className="flex items-stretch flex-shrink-0">
            <button
              onClick={() => {
                setCurrentRoom(index);
              }}
              className={cn(
                'flex items-center justify-center rounded-t-md transition-all px-2 sm:px-3 py-2 text-sm sm:text-base min-w-[70px] sm:min-w-[90px]',
                currentRoom === index
                  ? 'bg-[#FF6B85] text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
            >
              <span className="truncate mr-1 sm:mr-2">
                Room {index + 1}
              </span>
              {rooms.length > 1 && (
                <X
                  className="w-3 h-3 sm:w-4 sm:h-4 cursor-pointer hover:opacity-70 flex-shrink-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeRoom(index);
                  }}
                />
              )}
            </button>
          </div>
        ))}
        <button
          onClick={addRoom}
          className="flex items-center text-[#FF6B85] hover:text-[#FF6B85]/80 transition-all px-2 sm:px-3 py-2 text-sm sm:text-base flex-shrink-0"
        >
          <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
          <span>Add Room</span>
        </button>
      </div>

      {/* Room Form */}
      <div className="space-y-6">
        {/* Checkboxes Row */}
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
          <div className="flex items-center gap-2">
            <Checkbox
              id={"shared_room"}
              checked={roomData.is_shared_room}
              onCheckedChange={(check) => handleInputChange('is_shared_room', check)}
              className={cn(
                "w-5 h-5 rounded-md border-2 transition-all duration-200",
                roomData.is_shared_room
                  ? "border-[#FF6B85] bg-[#FF6B85] data-[state=checked]:bg-[#FF6B85] data-[state=checked]:border-[#FF6B85]"
                  : "border-gray-300 bg-white hover:border-[#FF6B85]/50"
              )}
            />
            <Label
              htmlFor={"shared_room"}
              className="cursor-pointer transition-colors duration-200 text-sm text-gray-700"
            >
              Shared room
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id={"sublease"}
              checked={roomData.sublease}
              onCheckedChange={(check) => handleInputChange('sublease', check)}
              className={cn(
                "w-5 h-5 rounded-md border-2 transition-all duration-200",
                roomData.sublease
                  ? "border-[#FF6B85] bg-[#FF6B85] data-[state=checked]:bg-[#FF6B85] data-[state=checked]:border-[#FF6B85]"
                  : "border-gray-300 bg-white hover:border-[#FF6B85]/50"
              )}
            />
            <Label
              htmlFor={"sublease"}
              className="cursor-pointer transition-colors duration-200 text-sm text-gray-700"
            >
              On Sublease
            </Label>
          </div>
        </div>

        {/* Room Number and Size Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <Label className="block text-black font-medium text-sm mb-2">
              Room Number <span className="text-red-500">*</span>
            </Label>
            <Input
              type="text"
              value={roomData.room_number}
              onChange={(e) => handleInputChange('room_number', e.target.value)}
              placeholder="Room number"
              className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-base placeholder-gray-400 focus:outline-none focus:border-[#FF6B85]"
            />
          </div>
          <div>
            <Label className="block text-black font-medium text-sm mb-2">
              Size (sq ft)
            </Label>
            <Input
              type="number"
              value={roomData.room_size === null ? '' : roomData.room_size}
              onChange={(e) => {
                const inputValue = e.target.value;
                  handleInputChange('room_size', inputValue);
              }}
              onWheel={(e) => e.target.blur()}
              min="0"
              placeholder="Room size in square feet"
              className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-base placeholder-gray-400 focus:outline-none focus:border-[#FF6B85]  focus:ring-[#FF6B85]"
            />
          </div>
        </div>

        {/* Available From Date and Rent Price Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <Label className="block text-black font-medium text-sm mb-2">
              Available From Date
            </Label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="date"
                value={roomData.available_from_date}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => handleInputChange('available_from_date', e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-md pl-10 pr-3 py-2 text-base focus:outline-none focus:border-[#FF6B85]"
              />
            </div>
          </div>
          <div>
            <Label className="block text-black font-medium text-sm mb-2">
              Rent Price
            </Label>
            <Input
              type="number"
              value={roomData.rent_price}
              onChange={(e) => {
                const value = Math.max(0, e.target.value);
                handleInputChange('rent_price', value);
              }}
              onWheel={(e) => e.target.blur()}
              min="0"
              placeholder="Monthly rent for this room"
              className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-base placeholder-gray-400 focus:outline-none focus:border-[#FF6B85]"
            />
          </div>
        </div>

        {/* Total Beds and Available Beds Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <Label className="block text-black font-medium text-sm mb-2">
              Total Beds
            </Label>
            <Input
              type="number"
              value={roomData.total_beds}
              onChange={(e) => {
                const value = Math.max(0, e.target.value);
                handleInputChange('total_beds', value);
              }}
              onWheel={(e) => e.target.blur()}
              min="0"
              placeholder="Number of beds"
              className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-base placeholder-gray-400 focus:outline-none focus:border-[#FF6B85]"
            />
          </div>
          {roomData.is_shared_room && <div>
            <Label className="block text-black font-medium text-sm mb-2">
              Available Beds
            </Label>
            <Input
              type="number"
              value={roomData.available_beds}
              onChange={(e) => {
                const value = Math.max(0, e.target.value);
                handleInputChange('available_beds', value);
              }}
              onWheel={(e) => e.target.blur()}
              min="0"
              placeholder="Number of available beds"
              className="w-full bg-white border border-gray-300 rounded-md px-3 py-2 text-base placeholder-gray-400 focus:outline-none focus:border-[#FF6B85]"
            />
          </div>}

        </div>

        {/* Selection Cards - First Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
          <SelectionCard
            title="Rent Duration"
            options={leaseDurations}
            selectedValue={roomData.rent_duration}
            onChange={(value) => handleInputChange('rent_duration', value)}
          />
          <SelectionCard
            title="Furnished Status"
            options={furnishedOptions}
            selectedValue={roomData.furnished}
            onChange={(value) => handleInputChange('furnished', value)}
            required
          />
        </div>

        {/* Selection Cards - Second Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
          <SelectionCard
            title="Preferred Tenant"
            options={preferredTenantOptions}
            selectedValue={roomData.preferred_tenant}
            onChange={(value) => handleInputChange('preferred_tenant', value)}
          />
          <SelectionCard
            title="Preferred gender"
            options={genderOptions}
            selectedValue={roomData.preferred_gender}
            onChange={(value) => handleInputChange('preferred_gender', value)}
          />
        </div>

        {/* Washroom Selection */}
        <div>
          <div className="text-black font-medium text-sm mb-2">
            Wash Room
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            {washroomOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => handleInputChange('bath_type', option.value)}
                className={cn(
                  'border rounded-lg text-center text-sm transition-all flex items-center justify-center py-3 px-4 min-w-[80px]',
                  roomData.bath_type === option.value
                    ? 'bg-[#FFF5F7] border-[#FF6B85] text-black'
                    : 'bg-white border-gray-300 text-black hover:border-gray-400'
                )}
                style={{ color: roomData.bath_type === option.value ? '#FF6B85' : '#000' }}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Amenities Section */}
        <div className="mt-8">
          <h3 className="text-black font-semibold text-lg mb-4">
            Amenities in room
          </h3>

          {/* Amenities Grid - Responsive */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-3">
            {roomAmenities.map((amenity) => {
              const IconComponent = amenity.icon;
              return (
                <button
                  key={amenity.name}
                  onClick={() => handleAmenityToggle(amenity)}
                  className={cn(
                    'bg-white border border-gray-200 rounded-md flex flex-col items-center justify-center transition-all p-3 h-20 sm:h-24',
                    selectedAmenities.includes(amenity.name)
                      ? 'bg-[#FFF5F7] border-[#FF6B85]'
                      : 'hover:border-gray-300'
                  )}
                >
                  <IconComponent
                    className={cn(
                      'w-4 h-4 sm:w-5 sm:h-5 mb-1',
                      selectedAmenities.includes(amenity.name) ? 'text-[#FF6B85]' : 'text-gray-500'
                    )}
                  />
                  <span
                    className={cn(
                      'text-xs text-center leading-tight',
                      selectedAmenities.includes(amenity.name) ? 'text-[#FF6B85]' : 'text-gray-600'
                    )}
                  >
                    {amenity.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Room Media Upload */}
        <div className="mt-8 space-y-6">
          {/* Room Photos */}
          <div>
            <h4 className="text-black font-medium text-base mb-4">
              Room Photos
            </h4>
            <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-6 sm:p-8 text-center">
              <ImageIcon className="mx-auto text-gray-400 w-12 h-12 mb-4" />
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                disabled={uploading}
                className="bg-white border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors px-4 py-2 text-sm sm:text-base"
              >
                {uploading ? 'Uploading...' : 'Upload Room Photos'}
              </button>
              <p className="text-gray-500 text-xs sm:text-sm mt-2">
                PNG, JPG, GIF up to 6MB each
              </p>
              <Input
                ref={imageInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => handleMediaUpload(e.target.files, 'image')}
                className="hidden"
              />
            </div>

            {/* Display uploaded room photos */}
            {roomPhotos.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4 mt-4">
                {roomPhotos.map((photo, index) => (
                  <Card
                    key={index}
                    className={`group overflow-hidden cursor-grab active:cursor-grabbing transition-all shadow-none ${dragOverImageIndex === index
                      ? 'bg-pink-50 border-[#FF6B85] border-2 border-dashed'
                      : 'bg-white border-gray-200'
                      }`}
                    style={{ touchAction: 'manipulation', userSelect: 'none', WebkitUserSelect: 'none' }}
                    draggable
                    onDragStart={(e) => handleImageDragStart(e, index)}
                    onDragEnd={handleImageDragEnd}
                    onDragOver={(e) => handleImageDragOver(e, index)}
                    onDrop={(e) => handleImageDrop(e, index)}
                  >
                    <div className="relative">
                      <div className="aspect-square relative overflow-hidden">
                        <Image
                          src={photo}
                          alt={`Room photo ${index + 1}`}
                          fill
                          className="object-cover"
                        />

                        {/* Top Action Buttons - Always visible on mobile, hover on desktop */}
                        <div className="absolute top-1 right-1 sm:top-2 sm:right-2 flex gap-1 z-10 lg:opacity-0 lg:group-hover:opacity-100 lg:transition-all lg:duration-200">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              window.open(photo, '_blank');
                            }}
                            className="h-7 w-7 sm:h-8 sm:w-8 p-0 bg-white/95 hover:bg-white backdrop-blur-sm rounded flex items-center justify-center touch-manipulation"
                          >
                            <Eye className="w-3 h-3 sm:w-4 sm:h-4 text-gray-700" />
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeMedia(index, 'image');
                            }}
                            className="h-7 w-7 sm:h-8 sm:w-8 p-0 bg-red-500/95 hover:bg-red-600 backdrop-blur-sm rounded flex items-center justify-center touch-manipulation"
                          >
                            <X className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                          </button>
                        </div>

                        {/* Drag Handle - Always visible on mobile, hover on desktop */}
                        <div className="absolute top-1 left-1 sm:top-2 sm:left-2 z-10 lg:opacity-0 lg:group-hover:opacity-100 lg:transition-opacity">
                          <div className="bg-black/60 rounded p-1 sm:p-1.5 backdrop-blur-sm touch-manipulation">
                            <GripVertical className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                          </div>
                        </div>


                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* VIDEO UPLOAD DISABLED */}
          {/* Room Videos */}
          {/* <div>
            <h4 className="text-black font-medium text-base mb-4">
              Room Videos
            </h4>
            <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-6 sm:p-8 text-center">
              <Video className="mx-auto text-gray-400 w-12 h-12 mb-4" />
              <button
                type="button"
                onClick={() => videoInputRef.current?.click()}
                disabled={uploading}
                className="bg-white border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors px-4 py-2 text-sm sm:text-base"
              >
                {uploading ? 'Uploading...' : 'Upload Room Videos'}
              </button>
              <p className="text-gray-500 text-xs sm:text-sm mt-2">
                MP4, WebM up to 1MB each
              </p>
              <Input
                ref={videoInputRef}
                type="file"
                multiple
                accept="video/*"
                onChange={(e) => handleMediaUpload(e.target.files, 'video')}
                className="hidden"
              />
            </div>

            {/* Display uploaded room videos */}
          {/* {roomVideos.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-4">
                {roomVideos.map((video, index) => (
                  <Card
                    key={index}
                    className={`group overflow-hidden cursor-grab active:cursor-grabbing transition-all ${dragOverVideoIndex === index
                        ? 'bg-pink-50 border-[#FF6B85] border-2 border-dashed'
                        : index === mainVideoIndex
                          ? 'bg-[#FFF5F7] border-[#FF6B85] border'
                          : 'bg-white border-gray-200'
                      }`}
                    draggable
                    onDragStart={(e) => handleVideoDragStart(e, index)}
                    onDragEnd={handleVideoDragEnd}
                    onDragOver={(e) => handleVideoDragOver(e, index)}
                    onDrop={(e) => handleVideoDrop(e, index)}
                  >
                    <div className="relative">
                      <div className="aspect-video relative overflow-hidden bg-gray-100">
                        {/* Video Thumbnail or Preview */}
          {/* <video
                          src={video}
                          className="w-full h-full object-cover"
                          preload="metadata"
                        />

                        {/* Play Button Overlay */}
          {/* <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-20">
                          <Play className="w-5 h-5 sm:w-6 sm:h-6 text-white fill-current" />
                        </div>

                        {/* Top Action Buttons - Shown on Hover */}
          {/* <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-all duration-200 flex gap-1 z-10">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              window.open(video, '_blank');
                            }}
                            className="h-8 w-8 p-0 bg-white/95 hover:bg-white  backdrop-blur-sm rounded flex items-center justify-center"
                          >
                            <Eye className="w-4 h-4 text-gray-700" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setMainVideoIndex(index);
                            }}
                            className={`h-8 w-8 p-0  backdrop-blur-sm rounded flex items-center justify-center ${index === mainVideoIndex
                                ? 'bg-[#FF6B85]/95 hover:bg-[#FF6B85]'
                                : 'bg-white/95 hover:bg-white'
                              }`}
                          >
                            <Star className={`w-4 h-4 ${index === mainVideoIndex ? 'text-white fill-current' : 'text-gray-700'}`} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeMedia(index, 'video');
                            }}
                            className="h-8 w-8 p-0 bg-red-500/95 hover:bg-red-600 backdrop-blur-sm rounded flex items-center justify-center"
                          >
                            <X className="w-4 h-4 text-white" />
                          </button>
                        </div>

                        {/* Drag Handle */}
          {/* <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                          <div className="bg-black/60 rounded p-1 backdrop-blur-sm">
                            <GripVertical className="w-3 h-3 text-white" />
                          </div>
                        </div>

                        {/* Main Video Badge - moved below drag handle for visibility */}
          {/* {index === mainVideoIndex && (
                          <div className="absolute bottom-2 left-2 bg-[#FF6B85] text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                            <Crown className="w-3 h-3" />
                            <span className="hidden sm:inline">Main</span>
                          </div>
                        )} */}
          {/* </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div> */}
        </div>
      </div>
    </div>
  );
}
