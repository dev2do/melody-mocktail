'use client';

import { usePathname } from 'next/navigation';
import { Home, List, Plus, Bell, MessageSquareText, AlignLeft } from 'lucide-react';
import Link from 'next/link';
import { cn } from "@/lib/utils";
import Cookies from 'js-cookie';
import { useAuthStore } from '@/store/useAuthStore';
import { useEffect, useState } from 'react';
export default function BottomNavPhone() {
  const pathname = usePathname();
  const [token, setToken] = useState(null);
  const {
    setLoginPopupState,
    isUserLoggedIn,
    setIsUserLoogedIn,
    showProfileSlider,
    setShowProfileSlider,
} = useAuthStore();
useEffect(() => {
  if (typeof window !== 'undefined') {
    setToken(Cookies.get("userToken"));
  }
}, []);
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t flex justify-around items-center h-16 shadow-md md:hidden">
      <Link
        href="/"
        className={cn(
          "flex flex-col items-center",
          pathname === "/" ? "text-[#EE436B]" : "text-gray-800"
        )}
      >
        <Home size={24} />
        <span className="text-xs">Home</span>
      </Link>
      

      {
        token
        ?
        <Link
          href="/user/listings"
          className={cn(
            "flex flex-col items-center",
            pathname.startsWith("/user/listings") ? "text-[#EE436B]" : "text-gray-800"
          )}
        >
          <AlignLeft size={24} />
          <span className="text-xs">My Listings</span>
        </Link>
        :
        <div
        // href="/user/listings"
        onClick={()=>{setLoginPopupState(true);}}
        className={cn(
          "flex flex-col items-center",
          pathname.startsWith("/user/listings") ? "text-[#EE436B]" : "text-gray-800"
        )}
      >
        <AlignLeft size={24} />
        <span className="text-xs">My Listings</span>
      </div>
      }
        
      {
        token
        ?
        <Link href="//user/propertyListing" className="bg-[#EE436B] rounded-full p-3 shadow-md text-white">
          <Plus size={20} />
        </Link>
        :
        <div onClick={()=>{
          setLoginPopupState(true);
        }} className="bg-[#EE436B] rounded-full p-3 shadow-md text-white">
        <Plus size={20} />
        </div>
      }
      


      {
        token
        ?
        <>
        <Link
          href="/user/dashboard"
          className={cn(
            "flex flex-col items-center",
            pathname.startsWith("/user/dashboard") ? "text-[#EE436B]" : "text-gray-800"
          )}
        >
          <Bell size={24} />
          <span className="text-xs">Notifications</span>
        </Link>
        <Link
          href="/user/dashboard"
          className={cn(
            "flex flex-col items-center",
            pathname.startsWith("/chat") ? "text-[#EE436B]" : "text-gray-800"
          )}
        >
          <MessageSquareText size={24} />
          <span className="text-xs">Chat</span>
        </Link>
        </>
        :
        <>
        <div
          // href="/notifications"
          onClick={()=>{
            setLoginPopupState(true);
          }}
          className={cn(
            "flex flex-col items-center",
            pathname.startsWith("/user/dashboard") ? "text-[#EE436B]" : "text-gray-800"
          )}
        >
          <Bell size={24} />
          <span className="text-xs">Notifications</span>
        </div>
        <div
          // href="/chat"
          onClick={()=>{
            setLoginPopupState(true);
          }}
          className={cn(
            "flex flex-col items-center",
            pathname.startsWith("/chat") ? "text-[#EE436B]" : "text-gray-800"
          )}
        >
          <MessageSquareText size={24} />
          <span className="text-xs">Chat</span>
        </div>
        </>
      }
      

      {/* <Link
        href="/chat"
        className={cn(
          "flex flex-col items-center",
          pathname.startsWith("/chat") ? "text-[#EE436B]" : "text-gray-800"
        )}
      >
        <MessageSquareText size={24} />
        <span className="text-xs">Chat</span>
      </Link> */}
    </nav>
  );
}
