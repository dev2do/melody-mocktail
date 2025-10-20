
"use client";
import DashBoardProfile from '@/components/modules/DashBoardProfile';
import React, { Suspense } from 'react';

const page = () => {
  return (
    <div className='w-full h-full bg-white p-4'>
      <Suspense fallback={<div>Loading...</div>}>
        <DashBoardProfile />
      </Suspense>
    </div>
  );
}

export default page