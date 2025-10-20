'use client';

import React from 'react';
import { FaRegClock } from 'react-icons/fa';

export default function ComingSoonPage() {
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#fff5e1] via-[#ffe0f0] to-[#dbeafe] flex items-center justify-center px-4">
      <div className="text-center max-w-xl w-full">
        {/* Icon */}
        <div className="flex justify-center text-[#EE436B] text-6xl mb-6">
          <FaRegClock />
        </div>

        {/* Heading */}
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
          Coming Soon
        </h1>

        {/* Subtext */}
        <p className="text-gray-600 text-base md:text-lg mb-8">
          We’re working hard to launch something amazing. Stay tuned!
        </p>

   
      </div>
    </div>
  );
}
