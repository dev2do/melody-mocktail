"use client"

import * as React from "react"
import Image from "next/image"
import {
  LayoutDashboard,
  Home,
  User,
  MessageSquare,
  CreditCard,
  LogOut,
  BadgeCheck,
  ChevronsUpDown,
  Plane,
  Calendar,
  FileText,
  Wallet
} from "lucide-react"
import Cookies from "js-cookie"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import {
  TooltipProvider,
} from "@/components/ui/tooltip"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { useAuth } from "@/store/useAuth2Store"
import Logo from "@/components/landing/logo2"
import { NavMain } from "@/components/nav-main"
import { useRouter } from "next/navigation"

const myListingsNav = [
  {
    title: "Housing",
    icon: Home,
    url: "#",
    items: [
      {
        title: "Rentals",
        url: "/user/listings/rentals?status=all",
      },
      {
        title: "Seeking",
        url: "/user/listings/seeking?status=all",
      },
    ],
  },
  {
    title: "Travel Companion",
    icon: Plane,
    url: "/user/listings/travel-companion?status=all",
  },
  {
    title: "Events", 
    icon: Calendar,
    url: "/user/listings/events",
  },
  {
    title: "Legal",
    icon: FileText,
    url: "/user/listings/legal",
  },
]

const mainNav = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    url: "/user/dashboard",
  },
]

const wishlistNav = [
  {
    title: "Housing",
    icon: Home,
    url: "#",
    items: [
      {
        title: "Rentals",
        url: "/user/wishlist/rentals",
      },
      {
        title: "Seeking", 
        url: "/user/wishlist/seeking",
      },
    ],
  },
  {
    title: "Travel Companion",
    icon: Plane,
    url: "/user/wishlist/travel-companion",
  },
  {
    title: "Events",
    icon: Calendar,
    url: "/user/wishlist/events", 
  },
  {
    title: "Legal",
    icon: FileText,
    url: "/user/wishlist/legal",
  },
]

const accountNav = [
  // {
  //   title: "Profile",
  //   icon: User,
  //   url: "/user/profile",
  // },
  {
    title: "Chat",
    icon: MessageSquare,
    url: "/user/chat",
  },
   {
    title: "Wallet",
    icon: Wallet,
    url: "/user/wallet",
  },
  {
    title: "Payment History",
    icon: CreditCard,
    url: "/user/payment-history",
  },
]

export function AppSidebar({ ...props }) {  
  const authData = useAuth();
  const { name = '', email = '', avatar = '' } = authData?.user || {};
  const { isMobile, setOpenMobile } = useSidebar()
  const router = useRouter()

  const handleNavigation = (url) => {
    if (url) {
      router.push(url)
      // Close sidebar on mobile after navigation
      if (isMobile) {
        setOpenMobile(false)
      }
    }
  }

  const handleLogout = () => {
    Cookies.remove('userToken');
    window.location.replace("/")
  }

  const user = {
    name,
    email,
    avatar
  }

  return (
    <TooltipProvider>
      <Sidebar collapsible="icon" className="border-r-0 bg-white" {...props}>
        <SidebarHeader className="p-3 border-b border-gray-100">
          <div className="flex items-center justify-between w-full transition-all duration-200 group-data-[collapsible=icon]:justify-center">
            
            {/* Full logo in expanded state */}
            <div className="group-data-[collapsible=icon]:hidden flex items-center gap-3 flex-1">
              <Logo />
            </div>

            {/* Trigger button in expanded state */}
            <div className="group-data-[collapsible=icon]:hidden">
              <SidebarTrigger className="h-8 w-8 text-gray-600 hover:text-[#F91C5D] hover:bg-[#F91C5D]/10 rounded-md transition-colors" />
            </div>

            {/* Collapsed state - logo with hover trigger */}
            <div className="group-data-[collapsible=open]:hidden group-data-[collapsible=icon]:flex hidden items-center justify-center w-full relative group/collapsed">
              
              {/* Collapsed logo */}
              <div className="flex items-center justify-center w-10 h-10 rounded-lg transition-transform hover:scale-105">
                <div className="relative h-8 w-8">
                  <Image
                    src="https://melodymocktail.blob.core.windows.net/website%2FmmAwsImagesBucket/9b7b449214b6ca4a2c6b0704618f6cf02d6ad670-1747302860018.jpg"
                    fill
                    className="object-cover rounded-lg"
                    alt="Melody Mocktail Logo"
                  />
                </div>
              </div>

              {/* Trigger appears on hover in collapsed state */}
              <div className="absolute right-0 opacity-0 group-hover/collapsed:opacity-100 transition-all duration-200 transform translate-x-2 group-hover/collapsed:translate-x-0">
                <SidebarTrigger className="h-8 w-8 text-gray-600 hover:text-[#F91C5D] hover:bg-white/20 backdrop-blur-sm rounded-md transition-colors shadow-sm" />
              </div>
            </div>
          </div>
        </SidebarHeader>
        
        <SidebarContent className="space-y-0 py-3">
          <NavMain items={mainNav} groupLabel="" />
          <NavMain items={myListingsNav} groupLabel="My Listings" />
          <NavMain items={wishlistNav} groupLabel="Wishlist" />
          <NavMain items={accountNav} groupLabel="Account" />
        </SidebarContent>
        
        <SidebarFooter className="p-2 border-t border-gray-100">
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <SidebarMenuButton
                      size="lg"
                      className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground min-h-[64px] h-auto py-3 transition-all duration-200"
                    >
                      <Avatar className="h-8 w-8 rounded-lg shrink-0">
                        <AvatarImage src={user.avatar} alt={user.name} />
                        <AvatarFallback className="rounded-lg bg-[#F91C5D]/10 text-[#F91C5D] font-semibold text-sm">
                          {user.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'UN'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate font-medium">{user.name || 'User '}</span>
                        <span className="truncate text-xs text-gray-500">{user.email || 'No email'}</span>
                      </div>
                      <ChevronsUpDown className="ml-auto size-4 shrink-0" />
                    </SidebarMenuButton>
                  {/* )} */}
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                  side={isMobile ? "bottom" : "right"}
                  align="end"
                  sideOffset={4}
                >
                  <DropdownMenuLabel className="p-0 font-normal">
                    <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                      <Avatar className="h-8 w-8 rounded-lg">
                        <AvatarImage src={user.avatar} alt={user.name} />
                        <AvatarFallback className="rounded-lg bg-[#F91C5D]/10 text-[#F91C5D] font-semibold text-sm">
                          {user.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'UN'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate font-medium">{user.name || 'User '}</span>
                        <span className="truncate text-xs text-gray-500">{user.email || 'No email'}</span>
                      </div>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem onClick={() => handleNavigation('/user/profile')}>
                      <BadgeCheck className="mr-2 h-4 w-4" />
                     Profile
                    </DropdownMenuItem>
                     {/* <NotificationSlider title="Notifications" /> */}
                  </DropdownMenuGroup>
                  <DropdownMenuItem onClick={handleLogout} className="text-red-600 focus:text-red-600 focus:bg-red-50">
                    <LogOut className="mr-2 h-4 w-4" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        
        <SidebarRail />
      </Sidebar>
    </TooltipProvider>
  )
}
