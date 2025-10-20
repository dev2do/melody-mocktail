"use client";
import React, { useEffect } from 'react';
import { AppSidebar } from "@/components/app-sidebar";
import {
  SidebarInset,
  SidebarProvider,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Menu, Search, Bell,} from "lucide-react";
import Link from 'next/link';

const MobileHeader = () => {
  const { toggleSidebar } = useSidebar();

  return (
    <div className='lg:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 shadow-sm'>
      <div className='flex items-center justify-between px-4 py-3'>
        <div className='flex items-center space-x-3'>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className='h-9 w-9 text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          >
            <Menu className='h-5 w-5' />
          </Button>
       <Link href="/">
          <img
            src="https://melodymocktail.blob.core.windows.net/website%2FmmAwsImagesBucket/9b7b449214b6ca4a2c6b0704618f6cf02d6ad670-1747302860018.jpg"
            alt="MelodyMocktail"
            className="h-8 w-auto"
          /></Link>
        </div>
        {/* <div className='flex items-center space-x-2'>
          <Button
            variant="ghost"
            size="icon"
            className='h-9 w-9 text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          >
            <Search className='h-4 w-4' />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className='h-9 w-9 text-gray-600 hover:text-gray-900 hover:bg-gray-100 relative'
          >
            <Bell className='h-4 w-4' />
            <span className='absolute -top-1 -right-1 h-2 w-2 bg-red-500 rounded-full'></span>
          </Button>
        </div> */}
      </div>
    </div>
  );
};

const SidebarWrapper = ({ children, className }) => {
  const { toggleSidebar, open, isMobile, openMobile, setOpenMobile } = useSidebar();

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        // Toggle sidebar on both mobile and desktop
        if (isMobile) {
          setOpenMobile(!openMobile);
        } else {
          toggleSidebar();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [toggleSidebar, open, isMobile, openMobile, setOpenMobile]);

  return (
    <SidebarInset className={className}>
      <MobileHeader />
      <main className="flex flex-1 flex-col bg-white min-h-screen lg:pt-0 pt-16 pb-20 md:pb-0">
        {children}
      </main>
    </SidebarInset>
  );
};

const UserDashboardLayout = ({ 
  children, 
  className = ""
}) => {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarWrapper className={className}>
        {children}
      </SidebarWrapper>
    </SidebarProvider>
  );
};

export default UserDashboardLayout;