"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import Cookies from "js-cookie";
import { motion } from "framer-motion";
import { VariableSizeList as List } from "react-window";
import { RxCross2 } from "react-icons/rx";
import { Bell, BellOff, MoreHorizontal } from "lucide-react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import api from "@/lib/axios";
const READ_DELAY_MS = 2000;
const DEFAULT_ITEM_HEIGHT = 132;
const FALLBACK_LIST_DIMENSIONS = { width: 360, height: 360 };
const MIN_LIST_HEIGHT = 280;

const getCountBadgeClass = (tabId) => {
  const badgeColors = {
    all: "bg-[#EE436B] text-white",
    unread: "bg-[#00B8D929] text-[#006C9C]",
    archive: "bg-[#22C55E29] text-[#118D57]",
  };
  return badgeColors[tabId] || "bg-[#EE436B] text-white";
};

const NotificationSlider = ({ title = "" }) => {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [notifications, setNotifications] = useState([]);
  const [expandedIds, setExpandedIds] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [itemHeightsVersion, setItemHeightsVersion] = useState(0);

  const listRef = useRef(null);
  const listContainerRef = useRef(null);
  const itemHeightsRef = useRef({});
  const timersRef = useRef(new Map());
  const pendingStatusRef = useRef(new Set());

  const [listSize, setListSize] = useState({ width: 0, height: 0 });

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((timeoutId) => clearTimeout(timeoutId));
    timersRef.current.clear();
  }, []);

  const fetchNotifications = useCallback(async () => {
    const token = Cookies.get("userToken");
    if (!token) {
      console.error("No user token found; user may not be authenticated.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.get("/api/v1/notifications", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setNotifications(response.data?.data?.notifications ?? []);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      fetchNotifications();
    } else {
      clearAllTimers();
      setExpandedIds([]);
    }
  }, [open, fetchNotifications, clearAllTimers]);

  useEffect(() => clearAllTimers, [clearAllTimers]);

  useEffect(() => {
    clearAllTimers();
    if (!open) return;

    let cleanup = () => {};
    let rafId = 0;

    const attach = () => {
      const container = listContainerRef.current;
      if (!container) {
        rafId = requestAnimationFrame(attach);
        return;
      }

      const updateSize = () => {
        const rect = container.getBoundingClientRect();
        const nextWidth = rect.width || FALLBACK_LIST_DIMENSIONS.width;
        const nextHeight = Math.max(rect.height || FALLBACK_LIST_DIMENSIONS.height, MIN_LIST_HEIGHT);
        setListSize((prev) => {
          if (prev.width === nextWidth && prev.height === nextHeight) return prev;
          return { width: nextWidth, height: nextHeight };
        });
      };

      const scheduleUpdate = () => requestAnimationFrame(updateSize);

      updateSize();
      scheduleUpdate();

      let observer;
      if (typeof ResizeObserver !== "undefined") {
        observer = new ResizeObserver(scheduleUpdate);
        observer.observe(container);
      }

      const resizeHandler = scheduleUpdate;
      window.addEventListener("resize", resizeHandler);

      cleanup = () => {
        window.removeEventListener("resize", resizeHandler);
        if (observer) observer.disconnect();
      };
    };

    rafId = requestAnimationFrame(attach);

    return () => {
      cancelAnimationFrame(rafId);
      cleanup();
    };
  }, [open, clearAllTimers]);

  const updateNotificationStatus = useCallback(
    async (id, newStatus) => {
      if (!id || !newStatus) return;

      const token = Cookies.get("userToken");
      if (!token) {
        console.error("No user token found; cannot update status.");
        return;
      }

      const currentStatus = notifications.find((n) => n._id === id)?.status;
      if (!currentStatus || currentStatus === newStatus) return;
      if (pendingStatusRef.current.has(id)) return;

      const existingTimer = timersRef.current.get(id);
      if (existingTimer) {
        clearTimeout(existingTimer);
        timersRef.current.delete(id);
      }

      pendingStatusRef.current.add(id);

      try {
        await api.patch(`/api/v1/notifications/${id}/status`,
          { status: newStatus },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setNotifications((prev) =>
          prev.map((notif) => (notif._id === id ? { ...notif, status: newStatus } : notif))
        );

        if (newStatus === "archive") {
          setExpandedIds((prev) => prev.filter((expandedId) => expandedId !== id));
        }
      } catch (error) {
        console.error("Error updating status:", error);
      } finally {
        pendingStatusRef.current.delete(id);
      }
    },
    [notifications]
  );

  const handleNotificationButtonClick = useCallback(
    async (notification) => {
      if (!notification) return;
      if (notification.status === "unread") {
        await updateNotificationStatus(notification._id, "read");
      }
      if (notification.redirect_url) {
        window.location.href = notification.redirect_url;
      }
    },
    [updateNotificationStatus]
  );

  const toggleExpanded = useCallback((id) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((expandedId) => expandedId !== id) : [...prev, id]
    );
  }, []);

  const filteredNotifications = useMemo(() => {
    switch (activeTab) {
      case "unread":
        return notifications.filter((notification) => notification.status === "unread");
      case "archive":
        return notifications.filter((notification) => notification.status === "archive");
      default:
        return notifications;
    }
  }, [notifications, activeTab]);

  const unreadCount = useMemo(
    () => notifications.filter((notification) => notification.status === "unread").length,
    [notifications]
  );
  const archiveCount = useMemo(
    () => notifications.filter((notification) => notification.status === "archive").length,
    [notifications]
  );
  const allCount = notifications.length;

  const tabs = useMemo(
    () => [
      { id: "all", label: "All", count: allCount },
      { id: "unread", label: "Unread", count: unreadCount },
      { id: "archive", label: "Archive", count: archiveCount },
    ],
    [allCount, unreadCount, archiveCount]
  );

  const setItemHeight = useCallback((index, size) => {
    if (!Number.isFinite(size)) return;
    if (itemHeightsRef.current[index] === size) return;
    itemHeightsRef.current[index] = size;
    listRef.current?.resetAfterIndex(index, true);
    setItemHeightsVersion((prev) => prev + 1);
  }, []);

  const getItemSize = useCallback(
    (index) => itemHeightsRef.current[index] ?? DEFAULT_ITEM_HEIGHT,
    []
  );

  useEffect(() => {
    itemHeightsRef.current = {};
    listRef.current?.resetAfterIndex(0, true);
    setItemHeightsVersion((prev) => prev + 1);
  }, [filteredNotifications, activeTab]);

  const handleItemsRendered = useCallback(
    ({ visibleStartIndex, visibleStopIndex }) => {
      if (filteredNotifications.length === 0) return;

      const visibleIds = new Set();
      for (let index = visibleStartIndex; index <= visibleStopIndex; index += 1) {
        const notification = filteredNotifications[index];
        if (!notification) continue;
        const { _id: id, status } = notification;
        visibleIds.add(id);

        if (status === "unread" && !timersRef.current.has(id) && !pendingStatusRef.current.has(id)) {
          const timeoutId = setTimeout(() => {
            updateNotificationStatus(id, "read");
            timersRef.current.delete(id);
          }, READ_DELAY_MS);
          timersRef.current.set(id, timeoutId);
        }
      }

      Array.from(timersRef.current.keys()).forEach((id) => {
        if (!visibleIds.has(id)) {
          const timeoutId = timersRef.current.get(id);
          if (timeoutId) clearTimeout(timeoutId);
          timersRef.current.delete(id);
        }
      });
    },
    [filteredNotifications, updateNotificationStatus]
  );

  useEffect(() => {
    clearAllTimers();
  }, [activeTab, clearAllTimers]);

  const listData = useMemo(
    () => ({
      notifications: filteredNotifications,
      expandedIds,
      toggleExpanded,
      handleNotificationButtonClick,
      handleUpdateStatus: updateNotificationStatus,
      setItemHeight,
    }),
    [
      filteredNotifications,
      expandedIds,
      toggleExpanded,
      handleNotificationButtonClick,
      updateNotificationStatus,
      setItemHeight,
    ]
  );

  const estimatedContentHeight = useMemo(() => {
    return filteredNotifications.reduce((total, _, index) => {
      const stored = itemHeightsRef.current[index];
      return total + (stored ?? DEFAULT_ITEM_HEIGHT);
    }, 0);
  }, [filteredNotifications, itemHeightsVersion]);

  const computedListHeight = useMemo(() => {
    const baseHeight = listSize.height || FALLBACK_LIST_DIMENSIONS.height;
    const desiredHeight = Math.max(estimatedContentHeight, MIN_LIST_HEIGHT);
    return Math.min(baseHeight, desiredHeight);
  }, [listSize.height, estimatedContentHeight]);

  const computedListWidth = listSize.width || FALLBACK_LIST_DIMENSIONS.width;

  const headerTitle = title || "Notifications";

  return (
   <Popover open={open} onOpenChange={(newOpen) => {
        setOpen(newOpen);
        if (!newOpen && onClose) onClose();
      }}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-8 w-8" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#EE436B] text-xs font-medium text-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent
        className="w-[90vw] max-w-[440px] rounded-lg border p-0 shadow-xl"
        align="end"
        sideOffset={8}
      >
        <div className="relative flex h-[80vh] flex-col overflow-hidden bg-background">
          <div className="flex-shrink-0">
            <div className="flex items-center justify-between border-b p-4">
              <h2 className="text-lg font-semibold">{headerTitle}</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-1 transition-colors hover:bg-accent"
              >
                <RxCross2 className="h-5 w-5" />
              </button>
            </div>

            <div className="flex gap-1 border-b bg-[#F4F6F8] py-3">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setExpandedIds([]);
                  }}
                  className={`flex-1 rounded-md px-3 py-3 text-sm font-medium transition-all ${
                    activeTab === tab.id
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-background/50 hover:text-foreground"
                  }`}
                >
                  {tab.label}
                  {tab.count > 0 && (
                    <span className={`ml-2 rounded-[5px] px-2 py-1 text-xs ${getCountBadgeClass(tab.id)}`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div ref={listContainerRef} className="flex-1 overflow-hidden bg-white min-h-[240px]">
            {isLoading ? (
              <div className="flex h-full items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-[#EE436B]" />
              </div>
            ) : filteredNotifications.length === 0 ? (
              <EmptyState activeTab={activeTab} />
            ) : (
              <List
                ref={listRef}
                height={computedListHeight}
                width={computedListWidth}
                itemCount={filteredNotifications.length}
                itemSize={getItemSize}
                itemData={listData}
                overscanCount={4}
                onItemsRendered={handleItemsRendered}
                itemKey={(index) => filteredNotifications[index]?._id ?? index}
              >
                {NotificationRow}
              </List>
            )}
          </div>

          {filteredNotifications.length > 0 && (
            <div className="flex-shrink-0 border-t border-dashed bg-[#919EAB33]">
              <button
                type="button"
                className="w-full cursor-pointer py-4 text-center text-sm font-bold text-[#EE436B] transition-colors hover:bg-accent"
                onClick={() => {
                  console.log("View all notifications");
                }}
              >
                View all
              </button>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

const EmptyState = ({ activeTab }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex flex-col items-center justify-center px-6 py-12 text-center"
  >
    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
      <BellOff className="h-8 w-8 text-muted-foreground" />
    </div>
    <h3 className="mb-1 text-sm font-medium">No notifications</h3>
    <p className="text-xs text-muted-foreground">
      {activeTab === "all"
        ? "You're all caught up! No new notifications."
        : activeTab === "unread"
          ? "No unread notifications at the moment."
          : "No archived notifications yet."}
    </p>
  </motion.div>
);

const NotificationRow = ({ index, style, data }) => {
  const {
    notifications,
    expandedIds,
    toggleExpanded,
    handleNotificationButtonClick,
    handleUpdateStatus,
    setItemHeight,
  } = data;

  const notification = notifications[index];
  const rowRef = useRef(null);

  useEffect(() => {
    const element = rowRef.current;
    if (!element) return;

    const measure = () => {
      const height = element.getBoundingClientRect().height;
      setItemHeight(index, height);
    };

    measure();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(measure);
      observer.observe(element);
      return () => observer.disconnect();
    }

    const resizeHandler = () => measure();
    window.addEventListener("resize", resizeHandler);
    return () => window.removeEventListener("resize", resizeHandler);
  }, [index, notification?.message, notification?.button_name, expandedIds, setItemHeight]);

  if (!notification) return null;

  const isExpanded = expandedIds.includes(notification._id);
  const timestamp = new Date(notification.createdAt).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div style={style} className="px-5">
      <motion.div
        ref={rowRef}
        layout
        className="relative flex flex-col gap-2 border-b border-dashed pb-4 last:border-b-0"
      >
        {notification.status === "unread" && (
          <span className="absolute right-0 top-1 h-2 w-2 rounded-full bg-[#EE436B]" />
        )}

        <div className="flex items-start gap-2">
          <motion.button
            type="button"
            layout
            onClick={() => toggleExpanded(notification._id)}
            className={`flex-1 cursor-pointer bg-transparent p-0 text-left text-sm leading-relaxed text-foreground transition-[color] duration-200 hover:text-foreground/80 focus:outline-none ${
              isExpanded ? "" : "line-clamp-2"
            }`}
          >
            {notification.message}
          </motion.button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="rounded-full p-1.5 transition-colors hover:bg-accent focus:outline-none"
              >
                <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {notification.status === "archive" ? (
                <DropdownMenuItem
                  onSelect={() => {
                    handleUpdateStatus(notification._id, "unread");
                  }}
                >
                  Restore from archive
                </DropdownMenuItem>
              ) : (
                <>
                  {notification.status !== "read" && (
                    <DropdownMenuItem
                      onSelect={() => {
                        handleUpdateStatus(notification._id, "read");
                      }}
                    >
                      Mark as read
                    </DropdownMenuItem>
                  )}
                  {notification.status !== "unread" && (
                    <DropdownMenuItem
                      onSelect={() => {
                        handleUpdateStatus(notification._id, "unread");
                      }}
                    >
                      Mark as unread
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    onSelect={() => {
                      handleUpdateStatus(notification._id, "archive");
                    }}
                  >
                    Move to archive
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <motion.p layout className="text-xs text-muted-foreground">
          {timestamp}
        </motion.p>

        {notification.button_name && (
          <Button
            onClick={() => handleNotificationButtonClick(notification)}
            size="sm"
            className="w-fit bg-[#EE436B] px-4 py-1 text-xs hover:bg-[#EE436B]/90"
          >
            {notification.button_name}
          </Button>
        )}
      </motion.div>
    </div>
  );
};

export { NotificationRow, EmptyState, getCountBadgeClass };
export default NotificationSlider;
