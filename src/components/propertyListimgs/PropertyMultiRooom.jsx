'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Plus, Minus, Pencil, ChevronLeft } from "lucide-react";
import { FaCirclePlus } from "react-icons/fa6";
import { useRentalStore } from '@/store/useRentalStore';
import RoomModal from './RoomModal';


export default function PropertyMultiRooom({ }) {
  const [roomCount, setRoomCount] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoomIndex, setEditingRoomIndex] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const {
    postType,
    setPostType,
    propertypostType,
    propertyAssociateType,
    propertyType,
    propertyrentalType,
    propertyDetails,
    propertyAddress,
    setPropertyPostType,
    setPropertyAssociateType,
    setPropertyType,
    setPropertyRentalType,
    setPropertyDetails,
    setPropertyAddress,
    propertyMultiRooms,
    setPropertyMultiRooms,
  } = useRentalStore()

  const handleAddRoom = () => {
    if (roomCount < 5) {
      const newRooms = [...propertyMultiRooms, {}];
      setPropertyMultiRooms(newRooms);
      setRoomCount(roomCount + 1);
    }
  };

  const handleRemoveRoom = () => {
    if (roomCount > 1) {
      const newRooms = propertyMultiRooms.slice(0, -1);
      setPropertyMultiRooms(newRooms);
      setRoomCount(roomCount - 1);
    }
  };
  const handleEditRoom = (index) => {
    setEditingRoomIndex(index);
    setIsEditMode(true);
    setIsModalOpen(true);
  };
  const handleAddNewRoom = () => {
    // Find first empty room slot or add new one
    const emptyRoomIndex = propertyMultiRooms.findIndex(room => !room.room_number);
    if (emptyRoomIndex !== -1) {
      setEditingRoomIndex(emptyRoomIndex);
    } else {
      // Add new room
      const newRooms = [...propertyMultiRooms, {}];
      setPropertyMultiRooms(newRooms);
      setEditingRoomIndex(newRooms.length - 1);
      setRoomCount(roomCount + 1);
    }
    setIsEditMode(false);
    setIsModalOpen(true);
  };
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingRoomIndex(null);
    setIsEditMode(false);
  };
  return (
    <div className="max-w-[96%] mx-auto p-6 space-y-6 flex flex-col items-center min-h-[250px]">

      {propertyrentalType == "multiple_rooms" && <> <h1 className="text-2xl font-bold text-center">How many rooms are you renting out?</h1><div className="flex items-center justify-center w-[94%] max-w-[700px]">
        <Button variant="outline" className={"rounded-none rounded-l-md w-[10%] h-12"} onClick={handleRemoveRoom}><Minus /></Button>
        <Input readOnly value={roomCount} className=" text-center w-[80%] rounded-none h-12" />
        <Button variant="outline" className={"rounded-none rounded-r-md w-[10%] h-12"} onClick={handleAddRoom}><Plus /></Button>
      </div></>}

      <div className="space-y-4 w-full flex items-center flex-col">
        {Array.from({ length: roomCount }).map((_, idx) => {
          const roomDetail = propertyMultiRooms[idx] || {};
          return (
            <div key={idx}>
              {
                roomDetail.room_number
                  ?
                  <Card className=" px-0 border-[1px] border-dashed border-[#919EAB] max-w-[700px] ">
                    <CardContent className="flex flex-col ">
                      <div className='flex flex-row gap-4 w-full'>
                        {roomDetail.room_photos?.length > 0 && (
                          <img src={roomDetail.room_photos[0] || "/images/image6.png"} alt="Room" className="w-28 md:w-28 h-28  object-cover rounded-2xl" />
                        )}
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h2 className="font-semibold">Room {roomDetail.room_number || idx + 1} - {roomDetail.room_type || 'Not specified'}</h2>
                            <Pencil size={16} className="cursor-pointer" onClick={() => handleEditRoom(idx)} />
                          </div>
                          <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                            {roomDetail.room_amenities?.slice(0, 3).map((a, i) => (
                              <span key={i}>{a}</span>
                            ))}
                            {roomDetail.room_amenities?.length > 3 && <span>+{roomDetail.room_amenities.length - 3} more</span>}
                          </div>
                          <div className="flex items-center gap-2 mt-2 text-sm">
                            <span className="font-medium">{roomDetail.room_type}</span>
                            {roomDetail.room_type === 'Shared Room' && roomDetail.total_beds && (
                              <span className="text-muted-foreground">• {roomDetail.available_beds || 0}/{roomDetail.total_beds} beds available</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className='flex flex-row gap-4 w-full'>
                        <div className="grid grid-cols-3 gap-2 mt-4 text-center text-sm">
                          <div className='border-[1px] border-[#919EAB1F] rounded-lg p-1'>
                            <Label className="block font-medium">{roomDetail.lease_duration}</Label>
                            <span className="text-muted-foreground">Duration</span>
                          </div>
                          <div className='border-[1px] border-[#919EAB1F] rounded-lg p-1'>
                            <Label className="block font-medium">{roomDetail.bath_type}</Label>
                            <span className="text-muted-foreground">Bath</span>
                          </div>
                          <div className='border-[1px] border-[#919EAB1F] rounded-lg p-1'>
                            <Label className="block font-medium">${roomDetail.rent_price}</Label>
                            <span className="text-muted-foreground">{roomDetail.payment_frequency || 'per month'}</span>
                          </div>
                        </div>
                        {/* Additional details for shared rooms */}
                        {roomDetail.room_type === 'Shared Room' && (
                          <div className="mt-2 text-sm text-muted-foreground">
                            <div className="flex justify-between items-center">
                              <span>Preferred Tenant: {roomDetail.preferred_tenant || 'No preference'}</span>
                              <span>Gender: {roomDetail.preferred_gender || 'No preference'}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                  :
                  <div onClick={() => handleAddNewRoom()} className="flex flex-col items-center justify-center w-full border-[1px] border-dashed border-[#919EAB] max-w-[700px] rounded-2xl py-4 hover:opacity-70 duration-300 transition-all cursor-pointer">
                    <FaCirclePlus color={"#EE436B"} className="text-3xl my-1" />
                    <a className='text-[#000]'>Add room {idx + 1} details</a>
                  </div>
              }
            </div>
          );
        })}
      </div>
      <RoomModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        roomIndex={editingRoomIndex}
        isEdit={isEditMode}
      />
    </div>
  );
}
