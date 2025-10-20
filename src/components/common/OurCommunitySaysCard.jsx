import Image from 'next/image';
import React from 'react';
import { FaStar } from "react-icons/fa6";

const OurCommunitySaysCard = () => {
  return (
    <div className="w-[95%] min-w-[250px] md:min-w-auto mr-5 lg:mr-0 max-w-[300px] lg:mt-2  bg-white shadow-xl rounded-xl border border-gray-300 p-5 font-sans text-black overflow-hidden">
      {/* Title */}
      <h2 className="text-lg font-bold mb-2">Fast Support</h2>

      {/* Description */}
      <p className="text-sm text-gray-700 leading-relaxed mb-4 overflow-hidden text-ellipsis">
        Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco sed do eiusmod tempor incididunt sed do eiusmod tempor.
      </p>

      {/* Divider */}
      <div className="border-t border-gray-300 mb-3"></div>

      {/* Footer Section */}
      <div className="flex items-center justify-between">
        {/* Stars */}
        <div className="text-black text-sm flex"><FaStar/><FaStar/><FaStar/><FaStar/><FaStar/></div>

        <div className="w-8 h-8 bg-gray-200 rounded-full" />
      </div>
    </div>
  );
};

export default OurCommunitySaysCard;
