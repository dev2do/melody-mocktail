"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import Cookies from "js-cookie";
import { VariableSizeList as List } from "react-window";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { NotificationRow, EmptyState, getCountBadgeClass } from "./NotificationSlider";
import api from "@/lib/axios";
const READ_DELAY_MS = 2000;
const DEFAULT_ITEM_HEIGHT = 132;
const FALLBACK_LIST_DIMENSIONS = { width: 360, height: 360 };
const MIN_LIST_HEIGHT = 320;

const MobileNotificationDrawer = ({ open, onOpenChange, title = "Notifications" }) => {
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

  const handleClose = useCallback(
    (nextOpen) => {
      onOpenChange?.(nextOpen);
    },
    [onOpenChange]
  );

  return (
    <Sheet open={open} onOpenChange={handleClose}>
      <SheetContent
        side="bottom"
        className="z-[60] h-[85vh] max-h-[90vh] w-full rounded-t-[24px] border-none p-0 shadow-2xl"
      >
        <div className="flex h-full flex-col overflow-hidden">
          <div className="flex flex-col border-b border-gray-200 px-5 pb-4 pt-3">
            <span className="mx-auto mb-3 h-1.5 w-14 rounded-full bg-gray-300" />
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
                <p className="text-xs text-muted-foreground">Stay up to date with your activity</p>
              </div>
            </div>
          </div>

          <div className="flex gap-1 border-b border-dashed bg-[#F4F6F8] px-4 py-3">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setExpandedIds([]);
                }}
                className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? "bg-white text-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-white/60 hover:text-foreground"
                }`}
              >
                {tab.label}
                {tab.count > 0 && (
                  <span className={`ml-2 rounded-[5px] px-2 py-0.5 text-xs ${getCountBadgeClass(tab.id)}`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div ref={listContainerRef} className="flex-1 overflow-hidden bg-white">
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

          {/* {filteredNotifications.length > 0 && (
            <div className="border-t border-dashed bg-[#919EAB33] px-5 py-4">
              <button
                type="button"
                className="w-full rounded-lg bg-white py-3 text-sm font-semibold text-[#EE436B] shadow-sm transition-colors hover:bg-[#ffffff]/90"
                onClick={() => {
                  console.log("Navigate to full notifications");
                }}
              >
                View all activity
              </button>
            </div>
          )} */}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default MobileNotificationDrawer;
