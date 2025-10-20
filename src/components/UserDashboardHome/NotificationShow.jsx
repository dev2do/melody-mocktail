import React from 'react'
import { FaAngleLeft } from "react-icons/fa6";
import { FaAngleRight } from "react-icons/fa6";


export default function NotificationShow(){
    return(
        <>


<div className="relative w-[100%] xl:w-[35%] h-[264px] xl:h-[100%] rounded-[20px] overflow-hidden">
  {/* Image */}
  <img
    className="w-full h-full object-cover"
    src="../images/notifi.png"
    alt=""
  />

  {/* Gradient Overlay */}
  <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-[#00000000] to-[#000000] z-0 rounded-[10px]" />

  {/* Content */}
  <div className="absolute top-0 left-0 w-full h-full z-10 text-white flex flex-col justify-between p-4">
    
    {/* Top Controls */}
    <div className="flex justify-between items-center">
      {/* Dots */}
      <div className="flex gap-3 p-3 " >
        <span className="w-[8px] h-[8px] rounded-full bg-white opacity-50"></span>
        <span className="w-[8px] h-[8px] rounded-full bg-white"></span>
         <span className="w-[8px] h-[8px] rounded-full bg-white opacity-50"></span>
        <span className="w-[8px] h-[8px] rounded-full bg-white opacity-40"></span>
      </div>
      {/* Arrows */}
      <div className="flex p-3 gap-4">
        <button className="text-white"><FaAngleLeft/></button>
        <button className="text-white"><FaAngleRight/></button>
      </div>
    </div>

    {/* Bottom Content */}
    <div className="mt-auto px-3 flex flex-col gap-3">
      <p className="text-base text-green-400 font-semibold mb-1">1 MINUTES AGO</p>
      <p className="font-semibold text-2xl mb-1">Jane Doe</p>
      <p className="text-base text-white/80 truncate">Hi, I want to make enquiries about your prop...</p>
    </div>
  </div>
</div>

        </>
    )
}
