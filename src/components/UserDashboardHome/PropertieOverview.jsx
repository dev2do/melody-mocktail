import React from 'react';
import Image from 'next/image';

export default function PropertieOverview() {
  return (
    <div className="w-full h-full">
      <div className="relative w-full h-[400px] rounded-2xl overflow-hidden">
        {/* Background Image */}
        <img src="../images/towers.png" alt="" className=' h-[100%] w-[100%] object-cover '/>

        {/* Overlay content */}
        <div className="absolute bottom-0 w-full bg-[#141A21E0] text-white px-6 py-4 gap-5 flex xl:flex-row flex-col justify-between xl:items-center rounded-b-2xl">
        
            <h2 className="text-2xl font-semibold">Ramkey Towers</h2>
            <p className="text-sm opacity-80">Type: 2 & 3 BHK</p>
            <p className="text-sm opacity-80">Price: ₹2.3 Cr+</p>
        
          <button className="bg-[#EE436B] w-[30%] xl:w-auto text-white text-sm font-semibold px-4 py-2 rounded-[10px] cursor-pointer">
            Overview
          </button>
        </div>
      </div>
    </div>
  );
}
