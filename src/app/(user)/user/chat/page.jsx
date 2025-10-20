
"use client";
import React from 'react';
import Chat from './index';

const page = () => {
  return (
      <div className='w-full flex h-[calc(100vh-64px-80px)] md:h-[100vh] items-center justify-center rounded-[20px] overflow-hidden'>
        <Chat />
      </div>
  );
}

export default page