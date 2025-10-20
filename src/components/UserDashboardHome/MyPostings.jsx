
import React from 'react';
import useDashboardStore from "@/store/useDashboardStore";

export default function ExpiredPostings() {
   const { dashboardData } = useDashboardStore();
  return (
    <div className="relative w-full xl:w-1/2 h-[126px] xl:h-full bg-white rounded-[16px] shadow-md flex items-center px-5 overflow-hidden justify-between">
      
      {/* Left Content */}
      <div>
        <p className="text-4xl font-bold text-[#1E1E1E]">{dashboardData?.total_postings ?? 0}</p>
      <p className="text-gray-500 text-sm">My Postings</p>
      </div>

      {/* Icon with z-index */}
      <div className="relative z-10 w-[40px] h-[40px]  rounded-full flex items-center justify-center">
         <img src="../images/post.png" alt=""  className=" w-[30px] h-[30px] text-[#EE436B] object-cover " />
      </div>

      {/* Rotated Box behind icon */}
      <div className="absolute z-0 right-[-80px] top-1/2 -translate-y-1/2 w-[160px] h-[160px] bg-gradient-to-br from-[#FFAB00] to-[#FFAB0000]  rotate-[60deg] rounded-[30px]" />
    </div>
  );
}
