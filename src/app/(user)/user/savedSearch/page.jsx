
"use client";
import BoostPostUI from '@/components/boostingUi/AllBoostPopUps';
import React from 'react';
const page = () => {
 return (
    <div className='w-full h-full bg-gray-50 p-4'>
      <div className='w-full flex flex-col items-center cursor-pointer justify-center rounded-[20px]'>
        <BoostPostUI />
      </div>
    </div>
  );
}

export default page