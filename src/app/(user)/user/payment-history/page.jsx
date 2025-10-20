
"use client";
import PaymentHistoryTable from '@/components/PaymentHistoryTable';
import React from 'react';
const page = () => {
  return (
    <div className='w-full h-full bg-white p-4'>
      <div className='w-full flex h-[90vh] items-center justify-center rounded-[20px]'>
        <PaymentHistoryTable />
      </div>
    </div>
  );
}

export default page