import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { EyeOff, Archive, BellOff, ChevronDown, ChevronUp } from "lucide-react";  // Removed Eye icon from imports
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import api from "@/lib/axios";

const MobileNotificationDrawer = ({ open, onOpenChange }) => {
  const [activeTab, setActiveTab] = useState("all");
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchNotifications = async () => {
      setIsLoading(true);
      try {
        const response = await api.get('/api/v1/notifications');
        setNotifications(response.data.data.notifications || []);
      } catch (error) {
        console.error("Error fetching notifications:", error);
      } finally {
        setIsLoading(false);
      }
    };
    if (open) {
      fetchNotifications();
    }
  }, [open, activeTab]);

  const filteredNotifications = notifications.filter((notification) => {
    switch (activeTab) {
      case "all":
        return true;
      case "unread":
        return notification.status === "unread";
      case "archive":
        return notification.status === "archive";
      default:
        return true;
    }
  });

  const updateNotificationStatus = async (id, newStatus) => {
    const currentStatus = notifications.find((n) => n._id === id)?.status;
    if (newStatus === currentStatus) return;

    try {
      await api.patch(`/api/v1/notifications/${id}/status`, { status: newStatus });
      setNotifications((prev) =>
        prev.map((notif) => (notif._id === id ? { ...notif, status: newStatus } : notif))
      );
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const handleNotificationButtonClick = async (notification) => {
    if (notification.status === "unread") {
      await updateNotificationStatus(notification._id, "read");
    }
    window.location.href = notification.redirect_url;
  };

  const getCountBadgeClass = (tabId) => {
    const badgeColors = {
      all: "bg-[#EE436B] text-white",
      unread: "bg-[#00B8D929] text-[#006C9C]",
      read: "bg-[#00B8D929] text-[#006C9C]",
      archive: "bg-[#22C55E29] text-[#118D57]",
    };
    return badgeColors[tabId] || "bg-[#EE436B] text-white";
  };

  const RenderNotificationItem = ({ notification }) => {
    const [isExpanded, setIsExpanded] = useState(false);  // Local state for each item

    return (
      <motion.li 
        key={notification._id} 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative flex items-start gap-3 group mb-4"
      >
        <img
          src="/svg/account.svg"
          width={40}
          height={40}
          className="rounded-full flex-shrink-0"
          alt={notification.user_id || "User"}
        />
        <div className="flex-1 min-w-0">
          <p className={`text-sm leading-relaxed break-words w-[80%] ${!isExpanded ? 'line-clamp-1' : ''}`}>
            {notification.message}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            {new Date(notification.createdAt).toLocaleString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </p>
          {notification.button_name && (
            <button
              onClick={() => handleNotificationButtonClick(notification)}
              className="text-xs px-4 py-1 rounded-md bg-[#EE436B] hover:bg-[#EE436B]/90 cursor-pointer text-white transition-colors mt-2"
            >
              {notification.button_name}
            </button>
          )}
        </div>

        {notification.status === "unread" && (
          <span className="absolute top-1 right-0 w-2 h-2 bg-[#EE436B] rounded-full"></span>
        )}

        <div className="absolute top-0 right-0 flex gap-1">  {/* Icons are always visible */}
          <TooltipProvider delayDuration={200}>
            <button  
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1 hover:bg-accent rounded transition-colors cursor-pointer"
            >
              {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground hover:text-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground hover:text-foreground" />}
            </button>
            {notification.status !== "unread" && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button 
                    onClick={() => updateNotificationStatus(notification._id, "unread")}
                    className="p-1 hover:bg-accent rounded transition-colors cursor-pointer"
                  >
                    <EyeOff className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top">
                  <p className="text-xs">Mark as unread</p>
                </TooltipContent>
              </Tooltip>
            )}
            
            {notification.status !== "archive" && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button 
                    onClick={() => updateNotificationStatus(notification._id, "archive")}
                    className="p-1 hover:bg-accent rounded transition-colors cursor-pointer"
                  >
                    <Archive className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top">
                  <p className="text-xs">Archive</p>
                </TooltipContent>
              </Tooltip>
            )}
          </TooltipProvider>
        </div>
      </motion.li>
    );
  };

  const EmptyState = () => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-12 px-6 text-center"
    >
      <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
        <BellOff className="h-8 w-8 text-gray-400" />
      </div>
      <h3 className="text-sm font-medium mb-1">No notifications</h3>
      <p className="text-xs text-gray-500">
        {activeTab === "all" 
          ? "You're all caught up! No new notifications." 
          : `No ${activeTab} notifications at the moment.`}
      </p>
    </motion.div>
  );

  const unreadCount = notifications.filter(n => n.status === "unread").length;
  const readCount = notifications.filter(n => n.status === "read").length;
  const archiveCount = notifications.filter(n => n.status === "archive").length;
  const allCount = notifications.length;

  const tabs = [
    { id: "all", label: "All", count: allCount },
    { id: "unread", label: "Unread", count: unreadCount },
    { id: "archive", label: "Archive", count: archiveCount },
  ];

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="h-[65vh] max-h-[65vh]">
        <div className="flex flex-col h-full">
          <DrawerHeader className="flex-shrink-0 border-b">
            <DrawerTitle className="text-lg font-semibold">Notifications</DrawerTitle>
          </DrawerHeader>

          <div className="flex-shrink-0">
            <div className="flex gap-1 p-2 py-3 bg-gray-50 border-b">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                  }}
                  className={`flex-1 px-3 py-3 text-sm font-medium rounded-md transition-all cursor-pointer ${
                    activeTab === tab.id 
                      ? "bg-white shadow-sm text-gray-900" 
                      : "text-gray-600 hover:text-gray-900 hover:bg-white/50"
                  }`}
                >
                  {tab.label}
                  {tab.count > 0 && (
                    <span className={`ml-2 text-xs px-2 py-1 rounded-[5px] ${getCountBadgeClass(tab.id)}`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto bg-white p-5 space-y-6">
            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#EE436B]"></div>
              </div>
            ) : filteredNotifications.length === 0 ? (
              <EmptyState />
            ) : (
              filteredNotifications.map((notification) => (
                <RenderNotificationItem key={notification._id} notification={notification} />
              ))
            )}
          </div>
{/* 
          {filteredNotifications.length > 0 && (
            <div className="flex-shrink-0 border-t border-dashed bg-gray-100">
              <button 
                className="w-full text-center text-sm font-bold text-[#EE436B] py-4 hover:bg-gray-200 transition-colors cursor-pointer"
                onClick={() => {
                  console.log("View all notifications");
                }}
              >
                View all 
              </button>
            </div>
          )} */}
        </div>
      </DrawerContent>
    </Drawer>
  );
};

export default MobileNotificationDrawer;
