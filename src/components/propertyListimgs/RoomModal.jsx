'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useRentalStore } from '@/store/useRentalStore';
import RoomDetail1 from './RoomDetail1';
import RoomDetail2 from './RoomDetail2';

export default function RoomModal({ isOpen, onClose, roomIndex = null, isEdit = false }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [roomData, setRoomData] = useState({});
  
  const { propertyMultiRooms, setPropertyMultiRooms, setRoomDetails, propertyrentalType } = useRentalStore();

  useEffect(() => {
    if (isEdit && roomIndex !== null && propertyMultiRooms[roomIndex]) {
      setRoomData(propertyMultiRooms[roomIndex]);
    } else {
      setRoomData({});
    }
    setCurrentStep(1);
  }, [isOpen, isEdit, roomIndex, propertyMultiRooms]);

  const handleNext = (stepData) => {
    const updatedRoomData = { ...roomData, ...stepData };
    setRoomData(updatedRoomData);
    if (currentStep < 2) {
      setCurrentStep(currentStep + 1);
    } else {
      saveRoomData(updatedRoomData);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const saveRoomData = (finalRoomData) => {
    const currentRentalType = propertyrentalType;
    if (currentRentalType === 'multiple_rooms') {
      const updatedRooms = [...propertyMultiRooms];
      if (isEdit && roomIndex !== null) {
        updatedRooms[roomIndex] = finalRoomData;
      } else {
        const emptyIndex = updatedRooms.findIndex(room => !room.room_number);
        if (emptyIndex !== -1) {
          updatedRooms[emptyIndex] = finalRoomData;
        } else {
          updatedRooms.push(finalRoomData);
        }
      }
      setPropertyMultiRooms(updatedRooms);
    } else if (currentRentalType === 'single_room' || currentRentalType === 'shared_room') {
      setRoomDetails(finalRoomData);
      setPropertyMultiRooms([finalRoomData]);
    }
    
    onClose();
  };

  const handleClose = () => {
    setCurrentStep(1);
    setRoomData({});
    onClose();
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <RoomDetail1
            initialData={roomData}
            onNext={handleNext}
            onBack={handleClose}
            isModal={true}
          />
        );
      case 2:
        return (
          <RoomDetail2
            initialData={roomData}
            onNext={handleNext}
            onBack={handleBack}
            isModal={true}
          />
        );
      default:
        return null;
    }
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 1:
        return 'Room Details - Step 1';
      case 2:
        return 'Room Details - Step 2';
      default:
        return 'Room Details';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-7xl max-h-[90vh] overflow-y-auto p-6">
        <DialogHeader>
          <DialogTitle className="text-center">
            {isEdit ? `Edit Room ${roomIndex + 1}` : 'Add New Room'} - {getStepTitle()}
          </DialogTitle>
          <div className="flex justify-center mt-4">
            <div className="flex space-x-2">
              {[1, 2].map((step) => (
                <div
                  key={step}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    step === currentStep
                      ? 'bg-[#EE436B] text-white'
                      : step < currentStep
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {step}
                </div>
              ))}
            </div>
          </div>
        </DialogHeader>
        
        <div className="mt-6">
          {renderStep()}
        </div>
      </DialogContent>
    </Dialog>
  );
}