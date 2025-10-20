"use client"

import { ChevronRight, CreditCard } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { useAuth } from "@/store/useAuth2Store"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export function NavMain({ items, groupLabel }) {
  const pathname = usePathname()
  const router = useRouter()
  const { state, isMobile, setOpenMobile } = useSidebar()
  const { dashboardStats } = useAuth()
  
  const isCollapsed = state === "collapsed" && !isMobile

  const handleNavigation = (url) => {
    if (url && url !== "#") {
      router.push(url)
      // Close sidebar on mobile after navigation
      if (isMobile) {
        setOpenMobile(false)
      }
    }
  }

  const isItemActive = (item) => {
    if (item.url && item.url !== "#") {
      const itemBasePath = item.url.split('?')[0]
      return pathname === itemBasePath || 
             (pathname.startsWith(itemBasePath) && itemBasePath !== "/user/dashboard")
    }
    
    // Check if any child item is active (including nested children)
    if (item.items) {
      return item.items.some(subItem => {
        if (subItem.url && subItem.url !== "#") {
          const subItemBasePath = subItem.url.split('?')[0]
          const isSubActive = pathname === subItemBasePath || 
                 (pathname.startsWith(subItemBasePath) && subItemBasePath !== "/user/dashboard")
          if (isSubActive) return true
        }
        
        // Check nested children
        if (subItem.items) {
          return subItem.items.some(nestedItem => {
            const nestedBasePath = nestedItem.url.split('?')[0]
            return pathname === nestedBasePath || 
                   (pathname.startsWith(nestedBasePath) && nestedBasePath !== "/user/dashboard")
          })
        }
        
        return false
      })
    }
    
    return false
  }

  const isSubItemActive = (subItem) => {
    if (subItem.url && subItem.url !== "#") {
      const subItemBasePath = subItem.url.split('?')[0]
      const isActive = pathname === subItemBasePath || 
             (pathname.startsWith(subItemBasePath) && subItemBasePath !== "/user/dashboard")
      if (isActive) return true
    }
    
    // Check nested children
    if (subItem.items) {
      return subItem.items.some(nestedItem => {
        const nestedBasePath = nestedItem.url.split('?')[0]
        return pathname === nestedBasePath || 
               (pathname.startsWith(nestedBasePath) && nestedBasePath !== "/user/dashboard")
      })
    }
    
    return false
  }

  const isNestedItemActive = (nestedItem) => {
    const nestedBasePath = nestedItem.url.split('?')[0]
    return pathname === nestedBasePath || 
           (pathname.startsWith(nestedBasePath) && nestedBasePath !== "/user/dashboard")
  }

  return (
    <SidebarGroup className="py-0">
      <SidebarGroupLabel className={groupLabel ? "px-2 py-1 text-xs font-medium text-gray-500 group-data-[collapsible=icon]:hidden" : "hidden"}>{groupLabel}</SidebarGroupLabel>
      <SidebarMenu className="space-y-1">
        {items.map((item) => {
          const IconComponent = item.icon
          const isActive = isItemActive(item)
          
          // If item has no children, render as simple menu button
          if (!item.items) {
            const menuButton = (
              <SidebarMenuButton
                onClick={() => handleNavigation(item.url)}
                className={cn(
                  "group relative flex items-center rounded-md cursor-pointer transition-all duration-200 hover:shadow-sm",
                  "group-data-[collapsible=icon]:w-10 group-data-[collapsible=icon]:h-10 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0",
                  "group-data-[collapsible=open]:gap-3 group-data-[collapsible=open]:px-3 group-data-[collapsible=open]:py-3 group-data-[collapsible=open]:h-12",
                  isActive
                    ? "bg-gradient-to-r from-[#F91C5D]/10 via-[#F91C5D]/5 to-transparent text-[#F91C5D] shadow-sm border border-[#F91C5D]/20"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                )}
              >
                
                {IconComponent && (
                  <div
                    className={cn(
                      "relative flex items-center justify-center rounded-md transition-all duration-200",
                      "group-data-[collapsible=icon]:w-full group-data-[collapsible=icon]:h-full",
                      "group-data-[collapsible=open]:w-10 group-data-[collapsible=open]:h-10 group-data-[collapsible=open]:shrink-0",
                      isActive
                        ? "bg-[#F91C5D]/10 text-[#F91C5D] shadow-sm"
                        : "bg-gray-100 text-gray-400",
                      "group-data-[collapsible=icon]:bg-transparent"
                    )}
                  >
                    <IconComponent className="w-5 h-5" />
                    {isActive && (
                      <div className="absolute inset-0 rounded-md bg-[#F91C5D]/20 animate-pulse group-data-[collapsible=icon]:hidden"></div>
                    )}
                  </div>
                )}

                <div className="flex-1 min-w-0 group-data-[collapsible=icon]:hidden">
                  <div className="flex items-center justify-between">
                    <p
                      className={cn(
                        "text-sm font-medium truncate transition-colors duration-200",
                        isActive ? "text-[#F91C5D]" : "text-gray-900"
                      )}
                    >
                      {item.title}
                    </p>
                    {item.title === "Dashboard" && (
                      <div className="flex items-center gap-1 ml-2 px-2 py-1 rounded-md bg-gray-50 border border-gray-200">
                        <div className="w-3 h-3 bg-yellow-500 text-white rounded-full flex items-center justify-center flex-shrink-0">
                          <CreditCard className="h-2 w-2" />
                        </div>
                        <span className="text-xs font-bold text-yellow-600">
                          {dashboardStats?.walletSummary?.credits || 0}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </SidebarMenuButton>
            )

            return (
              <SidebarMenuItem key={item.title}>
                {isCollapsed ? (
                  <Tooltip delayDuration={300}>
                    <TooltipTrigger asChild>
                      <div className="w-full">
                        {menuButton}
                      </div>
                    </TooltipTrigger>
                    <TooltipContent 
                      side="right" 
                      className="bg-gray-900 text-white text-xs px-2 py-1 rounded font-medium shadow-lg border-0 pointer-events-none z-50"
                      sideOffset={8}
                      align="center"
                      avoidCollisions={false}
                    >
                      {item.title}
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  menuButton
                )}
              </SidebarMenuItem>
            )
          }
          
          // Render collapsible item with children
          const collapsibleButton = (
            <SidebarMenuButton
              onClick={() => handleNavigation(item.url)}
              className={cn(
                "group relative flex items-center rounded-md cursor-pointer transition-all duration-200 hover:shadow-sm",
                "group-data-[collapsible=icon]:w-10 group-data-[collapsible=icon]:h-10 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0",
                "group-data-[collapsible=open]:gap-3 group-data-[collapsible=open]:px-3 group-data-[collapsible=open]:py-3 group-data-[collapsible=open]:h-12",
                isActive
                  ? "bg-gradient-to-r from-[#F91C5D]/10 via-[#F91C5D]/5 to-transparent text-[#F91C5D] shadow-sm border border-[#F91C5D]/20"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              )}
            >
              
              {IconComponent && (
                <div
                  className={cn(
                    "relative flex items-center justify-center rounded-md transition-all duration-200",
                    "group-data-[collapsible=icon]:w-full group-data-[collapsible=icon]:h-full",
                    "group-data-[collapsible=open]:w-10 group-data-[collapsible=open]:h-10 group-data-[collapsible=open]:shrink-0",
                    isActive
                      ? "bg-[#F91C5D]/10 text-[#F91C5D] shadow-sm"
                      : "bg-gray-100 text-gray-500",
                    "group-data-[collapsible=icon]:bg-transparent"
                  )}
                >
                  <IconComponent className="w-5 h-5" />
                  {isActive && (
                    <div className="absolute inset-0 rounded-md bg-[#F91C5D]/20 animate-pulse group-data-[collapsible=icon]:hidden"></div>
                  )}
                </div>
              )}

              <div className="flex-1 min-w-0 group-data-[collapsible=icon]:hidden">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <p
                      className={cn(
                        "text-sm font-medium truncate transition-colors duration-200",
                        isActive ? "text-[#F91C5D]" : "text-gray-900"
                      )}
                    >
                      {item.title}
                    </p>
                    {item.title === "Dashboard" && (
                      <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-gray-50 border border-gray-200">
                        <div className="w-3 h-3 bg-yellow-500 text-white rounded-full flex items-center justify-center flex-shrink-0">
                          <CreditCard className="h-2 w-2" />
                        </div>
                        <span className="text-xs font-bold text-yellow-600">
                          {dashboardStats?.walletSummary?.credits || 0}
                        </span>
                      </div>
                    )}
                  </div>
                  <ChevronRight
                    className={cn(
                      "ml-auto transition-transform duration-200 h-4 w-4 shrink-0",
                      "group-data-[state=open]/collapsible:rotate-90",
                      isActive ? "text-[#F91C5D]/70" : "text-gray-400"
                    )}
                  />
                </div>
              </div>
            </SidebarMenuButton>
          )

          return (
            <Collapsible
              key={item.title}
              asChild
              defaultOpen={isActive}
              className="group/collapsible"
            >
              <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                  {isCollapsed ? (
                    <Tooltip delayDuration={300}>
                      <TooltipTrigger asChild>
                        <div className="w-full">
                          {collapsibleButton}
                        </div>
                      </TooltipTrigger>
                      <TooltipContent 
                        side="right" 
                        className="bg-gray-900 border-0 shadow-lg rounded-md p-0 text-white max-w-xs z-50"
                        sideOffset={8}
                        align="center"
                        avoidCollisions={false}
                      >
                        <div className="min-w-48 py-2">
                          <div className="px-3 py-2 font-medium text-xs text-white border-b border-gray-700">
                            {item.title}
                          </div>
                          <div className="p-1">
                            {item.items.map((subItem) => (
                              <div key={subItem.title}>
                                <button
                                  onClick={() => handleNavigation(subItem.url)}
                                  className="w-full text-left px-3 py-2 text-xs text-white hover:bg-gray-800 rounded transition-colors font-medium"
                                >
                                  {subItem.title}
                                </button>
                                {subItem.items && (
                                  <div className="ml-3 border-l border-gray-700 pl-3 mt-1 mb-2">
                                    {subItem.items.map((nestedItem) => (
                                      <button
                                        key={nestedItem.title}
                                        onClick={(e) => {
                                          e.stopPropagation()
                                          handleNavigation(nestedItem.url)
                                        }}
                                        className="block w-full text-left px-2 py-1 text-xs text-white hover:bg-gray-800 rounded transition-colors"
                                      >
                                        {nestedItem.title}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  ) : (
                    collapsibleButton
                  )}
                </CollapsibleTrigger>
                {item.items && (
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {item.items.map((subItem) => {
                        const isSubActive = isSubItemActive(subItem)
                        
                        // If subItem has children, render as collapsible
                        if (subItem.items) {
                          return (
                            <SidebarMenuSubItem key={subItem.title}>
                              <Collapsible defaultOpen={isSubActive} className="group/nested-collapsible">
                                <CollapsibleTrigger asChild>
                                  <SidebarMenuSubButton
                                    onClick={() => handleNavigation(subItem.url)}
                                    className={cn(
                                      "cursor-pointer transition-colors duration-200 flex items-center justify-between w-full",
                                      isSubActive
                                        ? "bg-[#F91C5D]/10 text-[#F91C5D] font-medium"
                                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                                    )}
                                  >
                                    <span>{subItem.title}</span>
                                    <ChevronRight
                                      className={cn(
                                        "h-3 w-3 transition-transform duration-200",
                                        "group-data-[state=open]/nested-collapsible:rotate-90",
                                        isSubActive ? "text-[#F91C5D]/70" : "text-gray-400"
                                      )}
                                    />
                                  </SidebarMenuSubButton>
                                </CollapsibleTrigger>
                                <CollapsibleContent>
                                  <div className="ml-4 mt-1 space-y-1">
                                    {subItem.items.map((nestedItem) => {
                                      const isNestedActive = isNestedItemActive(nestedItem)
                                      return (
                                        <button
                                          key={nestedItem.title}
                                          onClick={() => handleNavigation(nestedItem.url)}
                                          className={cn(
                                            "w-full text-left text-sm px-2 py-1 rounded transition-colors duration-200",
                                            isNestedActive
                                              ? "bg-[#F91C5D]/10 text-[#F91C5D] font-medium"
                                              : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                                          )}
                                        >
                                          {nestedItem.title}
                                        </button>
                                      )
                                    })}
                                  </div>
                                </CollapsibleContent>
                              </Collapsible>
                            </SidebarMenuSubItem>
                          )
                        }
                        
                        // Regular sub-item without children
                        return (
                          <SidebarMenuSubItem key={subItem.title}>
                            <SidebarMenuSubButton
                              onClick={() => handleNavigation(subItem.url)}
                              className={cn(
                                "cursor-pointer transition-colors duration-200",
                                isSubActive
                                  ? "bg-[#F91C5D]/10 text-[#F91C5D] font-medium"
                                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                              )}
                            >
                              <span>{subItem.title}</span>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        )
                      })}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                )}
              </SidebarMenuItem>
            </Collapsible>
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}
