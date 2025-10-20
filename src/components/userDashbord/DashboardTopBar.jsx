// "use client";

import { useAuthStore } from "@/store/useAuthStore";
import { AlignLeft, MessageSquareText } from "lucide-react";
import NotificationSlider from "./NotificationSlider/NotificationSlider";
import UserProfilePopover from "../UserDashboardHome/UserProfilePopover";

export default function DashboardTopBar() {

  const {
    setLoginPopupState,
    isUserLoggedIn,
    setIsUserLoogedIn,
    showProfileSlider,
    setShowProfileSlider,
} = useAuthStore();
  return (
    <div className="flex items-center justify-between px-6 py-4 bg-white w-full min-h-[70px]">
      {/* Left: Plan & Posts Left */}
      <div className="flex items-center space-x-3">
        <AlignLeft className="text-[#000] "/>
        <span className="font-semibold text-black text-sm">Basic</span>
        <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-md font-medium hidden lg:flex">
          3 Posts Left
        </span>
      </div>

      {/* Center: Search Bar */}
      {/* <div className="flex-1 mx-6 max-w-lg hidden lg:flex lg:min-w-[400px] w-[25%] lg:ml-[5%]">
        <div className="flex items-center bg-gray-100 px-3 py-2 rounded-xl w-full">
          <Search className="h-4 w-4 text-[#F91C5D]" />
          <input
            type="text"
            placeholder="Search..."
            className="ml-2 bg-transparent outline-none text-sm w-full"
          />
        </div>
      </div> */}

      {/* Right: Wallet, Alerts, Chat, Avatar */}
      <div className="flex items-center space-x-4 ">
        <div className=" items-center space-x-1 hidden lg:flex">
          <span className="text-yellow-500 font-bold">$</span>
          <span className="text-gray-700 text-sm">10.00</span>
        </div>
        {/* <Search className="h-5 w-5 text-[#F91C5D] cursor-pointer"/> */}
         <NotificationSlider />
        <MessageSquareText className="h-5 w-5 text-[#F91C5D] cursor-pointer" />

             <UserProfilePopover/>
      </div>
    </div>
  );
}
