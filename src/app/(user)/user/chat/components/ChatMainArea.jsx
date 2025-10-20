import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getAvatarColor } from "@/lib/utils";
import { cn } from "@/lib/utils";
import {
  IconArrowLeft,
  IconDotsVertical,
  IconMessages,
} from "@tabler/icons-react";
import { database } from "@/firebase";
import { ref, onValue, off, push, set, get, update } from "firebase/database";
import { ShareListingsDialog } from "./ShareListingsDialog";

export function ChatMainArea({
  selectedUser,
  mobileSelectedUser,
  setMobileSelectedUser,
  messages,
  currentUserId,
  messageInput,
  setMessageInput,
  sending,
  handleSendMessage,
  loading,
  handleAcceptRequest,
  handleRejectRequest,
  formatMessageTime,
  getDateString,
  groupMessagesByDate,
}) {
  const [userOnlineStatus, setUserOnlineStatus] = useState({
    online: false,
    lastSeen: null,
  });
  const chatContainerRef = useRef(null);
  const [displayedMessages, setDisplayedMessages] = useState([]);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const [hasMoreMessages, setHasMoreMessages] = useState(true);
  const MESSAGES_PER_PAGE = 20;
  const [showShareDialog, setShowShareDialog] = useState(false);

  // Handle scroll to load older messages
  const handleScroll = (e) => {
    const { scrollTop } = e.target;

    // If user scrolls to top and there are more messages
    if (
      scrollTop === 0 &&
      hasMoreMessages &&
      !isLoadingOlder &&
      messages.length > displayedMessages.length
    ) {
      setIsLoadingOlder(true);

      // Load more messages with a slight delay for UX
      setTimeout(() => {
        const currentDisplayCount = displayedMessages.length;
        const newDisplayCount = Math.min(
          currentDisplayCount + MESSAGES_PER_PAGE,
          messages.length
        );
        const newDisplayedMessages = messages.slice(-newDisplayCount);

        setDisplayedMessages(newDisplayedMessages);
        setHasMoreMessages(newDisplayCount < messages.length);
        setIsLoadingOlder(false);

        // Maintain scroll position after loading older messages
        setTimeout(() => {
          if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = 50; // Keep some scroll from top
          }
        }, 50);
      }, 300);
    }
  };

  // Initialize displayed messages when messages or selectedUser changes
  useEffect(() => {
    if (messages.length > 0) {
      // Show only the latest messages initially
      const latestMessages = messages.slice(-MESSAGES_PER_PAGE);
      setDisplayedMessages(latestMessages);
      setHasMoreMessages(messages.length > MESSAGES_PER_PAGE);

      // Position at bottom for new messages only, not when switching chats
      setTimeout(() => {
        if (chatContainerRef.current) {
          chatContainerRef.current.scrollTop =
            chatContainerRef.current.scrollHeight;
        }
      }, 100);
    } else {
      setDisplayedMessages([]);
      setHasMoreMessages(false);
    }
  }, [
    messages.length > 0 ? messages[messages.length - 1]?.id : null,
    selectedUser,
  ]);

  // Update displayed messages when new messages arrive (auto-scroll only for new messages)
  useEffect(() => {
    if (messages.length > 0) {
      const latestDisplayCount = Math.max(
        displayedMessages.length,
        MESSAGES_PER_PAGE
      );
      const newDisplayedMessages = messages.slice(-latestDisplayCount);

      // Check if this is a new message (last message changed)
      const isNewMessage =
        displayedMessages.length > 0 &&
        messages[messages.length - 1]?.id !==
          displayedMessages[displayedMessages.length - 1]?.id;

      setDisplayedMessages(newDisplayedMessages);
      setHasMoreMessages(newDisplayedMessages.length < messages.length);

      // Auto-scroll only for new messages, not when loading chat
      if (isNewMessage && chatContainerRef.current) {
        const { scrollTop, scrollHeight, clientHeight } =
          chatContainerRef.current;
        const isNearBottom = scrollTop + clientHeight >= scrollHeight - 100;

        // Only auto-scroll if user is near bottom
        if (isNearBottom) {
          setTimeout(() => {
            if (chatContainerRef.current) {
              chatContainerRef.current.scrollTop =
                chatContainerRef.current.scrollHeight;
            }
          }, 50);
        }
      }
    }
  }, [messages]);

  // Helper function to format last seen time
  const formatLastSeen = (timestamp, isOnline) => {
    if (isOnline) return "Online";
    if (!timestamp) return "Never seen";

    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInMinutes < 5) {
      return "Just now";
    } else if (diffInMinutes < 60) {
      return `Last seen ${diffInMinutes}m ago`;
    } else if (diffInHours < 24) {
      return `Last seen ${diffInHours}h ago`;
    } else if (diffInDays < 7) {
      return `Last seen ${diffInDays}d ago`;
    } else {
      return `Last seen ${date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })}`;
    }
  };

  // Listen to selected user's online status
  useEffect(() => {
    if (!selectedUser?.other_user_details?.user_id) {
      setUserOnlineStatus({ online: false, lastSeen: null });
      return;
    }

    const userId = selectedUser.other_user_details.user_id;
    const statusRef = ref(database, `users/${userId}/status`);

    const unsubscribe = onValue(statusRef, (snapshot) => {
      const status = snapshot.val();
      setUserOnlineStatus({
        online: status?.online || false,
        lastSeen: status?.lastSeen || null,
      });
    });

    return () => off(statusRef, "value", unsubscribe);
  }, [selectedUser?.other_user_details?.user_id]);

  // Handle sharing posts (multiple)
  const handleSharePost = async (postsArray) => {
    if (!selectedUser?.chat_id || !currentUserId) {
      console.error("❌ Missing chat_id or currentUserId");
      return;
    }

    try {
      const chatId = selectedUser.chat_id;
      const otherUserId = selectedUser.other_user_details?.user_id;
      const timestamp = Date.now();

      // Send one message per selected post
      for (const postData of postsArray) {
        const chatRef = ref(database, `chats/${chatId}/messages`);

        const messageData = {
          content: {
            type: "shared_post",
            post_type: postData.type,
            post_id: postData.id,
            post_title: postData.title,
            post_url: postData.url,
            post_data: {
              title: postData.title,
              subtitle: postData.data.rent_price
                ? `₹${postData.data.rent_price.toLocaleString()}/month`
                : postData.data.budget
                ? `Budget: ₹${postData.data.budget.toLocaleString()}/month`
                : postData.data.from?.city && postData.data.to?.city
                ? `${postData.data.from.city} → ${postData.data.to.city}`
                : "",
            },
          },
          sender_id: currentUserId,
          timestamp: timestamp,
        };

        await push(chatRef, messageData);
      }

      // Update chat metadata for last message and unread counts
      if (otherUserId) {
        const metadataRef = ref(database, `chats/${chatId}/metadata`);

        // Get current metadata
        let currentMetadata = null;
        try {
          const snapshot = await get(metadataRef);
          currentMetadata = snapshot.val();
        } catch (error) {
          console.error("❌ Error getting current metadata:", error);
        }

        // Calculate new unread count for receiver
        const currentReceiverUnreadCount =
          currentMetadata?.participants?.[otherUserId]?.unread_count || 0;
        const newReceiverUnreadCount =
          currentReceiverUnreadCount + postsArray.length;

        const lastPost = postsArray[postsArray.length - 1];
        const lastMessageContent =
          postsArray.length === 1
            ? `Shared: ${lastPost.title}`
            : `Shared ${postsArray.length} posts`;

        // Update or initialize metadata
        if (!currentMetadata) {
          const initialMetadata = {
            last_message: {
              content: lastMessageContent,
              sender_id: currentUserId,
              timestamp: timestamp,
            },
            last_message_timestamp: timestamp,
            participants: {
              [currentUserId]: {
                unread_count: 0,
                last_read_timestamp: timestamp,
              },
              [otherUserId]: {
                unread_count: postsArray.length,
                last_read_timestamp: 0,
              },
            },
          };
          await set(metadataRef, initialMetadata);
        } else {
          await update(metadataRef, {
            last_message: {
              content: lastMessageContent,
              sender_id: currentUserId,
              timestamp: timestamp,
            },
            last_message_timestamp: timestamp,
            [`participants/${otherUserId}/unread_count`]:
              newReceiverUnreadCount,
            [`participants/${currentUserId}/last_read_timestamp`]: timestamp,
          });
        }
      }

      console.log(`✅ Successfully shared ${postsArray.length} post(s)`);
    } catch (error) {
      console.error("Error sharing posts:", error);
    }
  };

  if (!selectedUser) {
    return (
      <div
        className={cn(
          "bg-white absolute inset-0 left-full z-50 hidden w-full flex-1 flex-col justify-center items-center transition-all duration-200 sm:static sm:z-auto sm:flex"
        )}
      >
        <div className="flex flex-col items-center space-y-6 text-center max-w-md mx-auto">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
            <IconMessages className="h-10 w-10 text-gray-400" />
          </div>
          <div className="space-y-3">
            <h2 className="text-2xl font-bold text-gray-900">
              No conversation selected
            </h2>
            <p className="text-gray-500 text-base leading-relaxed">
              Choose an existing conversation or start a new one to begin
              messaging with potential roommates and property owners.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "bg-white absolute inset-0 left-full z-50 hidden w-full h-screen flex-col transition-all duration-200 sm:static sm:z-auto sm:flex sm:h-auto sm:flex-1 overflow-hidden",
        mobileSelectedUser && "left-0 flex"
      )}
    >
      {/* Chat Header */}
      <div className="border-b border-gray-200 bg-white flex-shrink-0">
        <div className="p-6 flex items-center justify-between h-[88px]">
          <div className="flex items-center gap-4">
            <Button
              size="icon"
              variant="ghost"
              className="sm:hidden h-10 w-10 rounded-full hover:bg-gray-100"
              onClick={() => setMobileSelectedUser(null)}
            >
              <IconArrowLeft size={20} className="text-gray-600" />
            </Button>
            <div className="relative">
              <Avatar className="h-12 w-12 ring-2 ring-white shadow-lg">
                <AvatarImage
                  src={selectedUser.other_user_details?.avatar || undefined}
                  alt={selectedUser.other_user_details?.name || "User"}
                />
                <AvatarFallback
                  style={{
                    backgroundColor: getAvatarColor(
                      selectedUser.other_user_details?.email
                    ),
                    color: "#fff",
                    fontSize: "16px",
                    fontWeight: "600",
                  }}
                >
                  {selectedUser.other_user_details?.name
                    ? selectedUser.other_user_details.name[0]
                    : "?"}
                </AvatarFallback>
              </Avatar>
              {userOnlineStatus.online && (
                <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
              )}
            </div>
            <div className="flex-1">
              <h2 className="font-bold text-lg text-gray-900">
                {selectedUser.other_user_details?.name || "Michael Chen"}
              </h2>
              <p className="text-sm text-gray-500 font-medium">
                {formatLastSeen(
                  userOnlineStatus.lastSeen,
                  userOnlineStatus.online
                )}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="icon"
              variant="ghost"
              className="h-10 w-10 rounded-full hover:bg-gray-100"
            >
              <IconDotsVertical size={20} className="text-gray-600" />
            </Button>
          </div>
        </div>
      </div>

      {/* Conversation */}
      <div className="flex flex-1 flex-col overflow-hidden bg-gray-50/30">
        <div className="flex flex-1 flex-col overflow-hidden">
          <div
            ref={chatContainerRef}
            className="chat-text-container flex-1 flex flex-col overflow-y-auto px-6"
            onScroll={handleScroll}
            style={{
              height: "calc(100vh - 88px - 92px)", // viewport - header - input area
            }}
          >
            <div className="chat-flex flex flex-1 w-full flex-col justify-start gap-4 pt-6 pb-6">
              {/* Loading indicator for older messages */}
              {isLoadingOlder && (
                <div className="flex justify-center py-4">
                  <div className="flex items-center gap-2 text-gray-500 text-sm">
                    <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                    Loading older messages...
                  </div>
                </div>
              )}

              {selectedUser.isRequest ? (
                // Enhanced request display with comprehensive post details
                <div className="flex flex-col gap-6 max-w-full">
                  {/* Main Request Card */}
                  <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-lg">
                    {/* Header Section */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                          <svg
                            className="w-6 h-6 text-blue-600"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                            />
                          </svg>
                        </div>
                        <div>
                          <h4 className="font-bold text-lg text-gray-900">
                            {selectedUser.type?.charAt(0).toUpperCase() +
                              selectedUser.type?.slice(1) || "Chat"}{" "}
                            Request
                          </h4>
                          <p className="text-sm text-gray-600">
                            From {selectedUser.sender_details?.name || "User"}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-medium mb-1">
                          {selectedUser.type || "Request"}
                        </div>
                        <p className="text-xs text-gray-500">
                          {selectedUser.createdAt
                            ? new Date(
                                selectedUser.createdAt
                              ).toLocaleDateString()
                            : ""}
                        </p>
                      </div>
                    </div>

                    {/* Property/Post Title */}
                    <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                      <h5 className="font-semibold text-gray-900 mb-1">
                        For Post:
                      </h5>
                      <p className="text-sm text-gray-700">
                        {selectedUser.post_title ||
                          selectedUser.travelCompanion_name ||
                          "Property Request"}
                      </p>
                    </div>

                    {/* User Responses */}
                    {selectedUser.response &&
                      selectedUser.response.length > 0 && (
                        <div className="mb-4">
                          <h5 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                            <svg
                              className="w-4 h-4 text-green-600"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                            Application Details
                          </h5>
                          <div className="space-y-3">
                            {selectedUser.response.map((item, index) => (
                              <div
                                key={index}
                                className="bg-green-50 border border-green-200 rounded-lg p-3"
                              >
                                <p className="font-medium text-green-800 text-sm mb-1">
                                  {item.question}
                                </p>
                                <p className="text-green-700 text-sm pl-4 border-l-2 border-green-300">
                                  {item.answer}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                    {/* Property Suggestions */}
                    {selectedUser.property_suggestions &&
                      selectedUser.property_suggestions.length > 0 && (
                        <div className="mb-4">
                          <h5 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                            <svg
                              className="w-4 h-4 text-purple-600"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                              />
                            </svg>
                            Property Suggestions (
                            {selectedUser.property_suggestions.length})
                          </h5>
                          <div className="space-y-2">
                            {selectedUser.property_suggestions.map(
                              (suggestion, index) => (
                                <div
                                  key={index}
                                  className="bg-purple-50 border border-purple-200 rounded-lg p-3"
                                >
                                  <p className="font-medium text-purple-800 text-sm mb-2">
                                    {suggestion.title}
                                  </p>
                                  {/* {suggestion.property_id && (
                                                                <p className='text-purple-600 text-xs mt-1'>
                                                                    Property ID: {suggestion.property_id}
                                                                </p>
                                                            )} */}
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="w-full h-7 text-xs border-purple-300 text-purple-700 hover:bg-purple-100"
                                    onClick={() =>
                                      window.open(
                                        `/rentals/posting/${suggestion.property_id}`,
                                        "_blank"
                                      )
                                    }
                                  >
                                    <svg
                                      className="w-3 h-3 mr-1"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                      />
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                      />
                                    </svg>
                                    View Details
                                  </Button>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      )}

                    {/* Requester Details */}
                    {(selectedUser.companion_sender_details ||
                      selectedUser.sender_details) && (
                      <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                        <h5 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                          <svg
                            className="w-4 h-4 text-gray-600"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                            />
                          </svg>
                          Requester Information
                        </h5>

                        {/* Show companion_sender_details for companion requests */}
                        {selectedUser.companion_sender_details ? (
                          <div className="grid grid-cols-1 gap-3 text-sm">
                            <div className="flex items-center gap-2">
                              <svg
                                className="w-4 h-4 text-gray-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="2"
                                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                />
                              </svg>
                              <span className="text-gray-600">Name:</span>
                              <p className="font-medium text-gray-900">
                                {selectedUser.companion_sender_details.name}
                              </p>
                              {selectedUser.companion_sender_details
                                .verified && (
                                <span className="inline-block px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                                  ✓ Verified
                                </span>
                              )}
                            </div>
                            {selectedUser.companion_sender_details.age && (
                              <div className="flex items-center gap-2">
                                <svg
                                  className="w-4 h-4 text-gray-400"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                  />
                                </svg>
                                <span className="text-gray-600">Age:</span>
                                <span className="font-medium text-gray-900">
                                  {selectedUser.companion_sender_details.age}{" "}
                                  years
                                </span>
                              </div>
                            )}
                            {selectedUser.companion_sender_details.gender && (
                              <div className="flex items-center gap-2">
                                <svg
                                  className="w-4 h-4 text-gray-400"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                  />
                                </svg>
                                <span className="text-gray-600">Gender:</span>
                                <span className="font-medium text-gray-900 capitalize">
                                  {selectedUser.companion_sender_details.gender}
                                </span>
                              </div>
                            )}
                            {selectedUser.companion_sender_details
                              .user_type && (
                              <div className="flex items-center gap-2">
                                <svg
                                  className="w-4 h-4 text-gray-400"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                                  />
                                </svg>
                                <span className="text-gray-600">
                                  User Type:
                                </span>
                                <span className="font-medium text-gray-900 capitalize">
                                  {selectedUser.companion_sender_details
                                    .user_type === "working_professional"
                                    ? "Working Professional"
                                    : selectedUser.companion_sender_details
                                        .user_type}
                                </span>
                              </div>
                            )}
                            {selectedUser.companion_sender_details.city && (
                              <div className="flex items-center gap-2">
                                <svg
                                  className="w-4 h-4 text-gray-400"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                                  />
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                                  />
                                </svg>
                                <span className="text-gray-600">City:</span>
                                <span className="font-medium text-gray-900">
                                  {selectedUser.companion_sender_details.city}
                                </span>
                              </div>
                            )}
                            {selectedUser.companion_sender_details
                              .languages_known &&
                              selectedUser.companion_sender_details
                                .languages_known.length > 0 && (
                                <div className="flex items-start gap-2">
                                  <svg
                                    className="w-4 h-4 text-gray-400 mt-0.5"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth="2"
                                      d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129"
                                    />
                                  </svg>
                                  <span className="text-gray-600">
                                    Languages:
                                  </span>
                                  <div className="flex flex-wrap gap-1 flex-1">
                                    {selectedUser.companion_sender_details.languages_known.map(
                                      (lang, idx) => (
                                        <span
                                          key={idx}
                                          className="inline-block px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 capitalize"
                                        >
                                          {lang === "no_preference"
                                            ? "No Preference"
                                            : lang}
                                        </span>
                                      )
                                    )}
                                  </div>
                                </div>
                              )}
                          </div>
                        ) : (
                          /* Show regular sender_details for non-companion requests */
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-gray-600">Name:</span>
                              <p className="font-medium text-gray-900">
                                {selectedUser.sender_details.name}
                              </p>
                            </div>
                            {selectedUser.sender_details.email && (
                              <div>
                                <span className="text-gray-600">Email:</span>
                                <p className="font-medium text-gray-900">
                                  {selectedUser.sender_details.email}
                                </p>
                              </div>
                            )}
                            {selectedUser.sender_details.status && (
                              <div>
                                <span className="text-gray-600">Status:</span>
                                <span
                                  className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                                    selectedUser.sender_details.status ===
                                    "verified"
                                      ? "bg-green-100 text-green-700"
                                      : "bg-yellow-100 text-yellow-700"
                                  }`}
                                >
                                  {selectedUser.sender_details.status}
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-4 border-t border-gray-200">
                      <Button
                        variant="outline"
                        onClick={() =>
                          handleRejectRequest(selectedUser.request_id)
                        }
                        className="flex-1 border-red-300 text-red-600 hover:bg-red-50 py-3 font-semibold"
                        disabled={loading}
                      >
                        <svg
                          className="w-5 h-5 mr-2"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                        {loading ? "Processing..." : "Reject"}
                      </Button>
                      <Button
                        onClick={() =>
                          handleAcceptRequest(selectedUser.request_id)
                        }
                        className="flex-1 bg-green-500 hover:bg-green-600 text-white py-3 font-semibold"
                        disabled={loading}
                      >
                        <svg
                          className="w-5 h-5 mr-2"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        {loading ? "Processing..." : "Accept"}
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                // Show real-time Firebase messages with new_requests integrated chronologically
                <>
                  {displayedMessages.length > 0 ||
                  (selectedUser.new_requests &&
                    selectedUser.new_requests.length > 0) ? (
                    (() => {
                      // Combine messages and new_requests into a single timeline
                      let combinedItems = [];

                      // Add regular messages
                      displayedMessages.forEach((message) => {
                        combinedItems.push({
                          type: "message",
                          data: message,
                          timestamp: message.timestamp,
                        });
                      });

                      // Add new_requests as special message items
                      if (
                        selectedUser.new_requests &&
                        selectedUser.new_requests.length > 0
                      ) {
                        selectedUser.new_requests.forEach((request) => {
                          combinedItems.push({
                            type: "new_request",
                            data: request,
                            timestamp: new Date(request.createdAt).getTime(),
                          });
                        });
                      }

                      // Sort all items by timestamp (oldest first)
                      combinedItems.sort((a, b) => a.timestamp - b.timestamp);

                      // Group by date for date separators
                      const itemsByDate = {};
                      combinedItems.forEach((item) => {
                        const dateKey = getDateString(item.timestamp);
                        if (!itemsByDate[dateKey]) {
                          itemsByDate[dateKey] = [];
                        }
                        itemsByDate[dateKey].push(item);
                      });

                      const sortedDates = Object.keys(itemsByDate).sort(
                        (a, b) => {
                          // Sort dates in ascending order (oldest first) for normal chat flow
                          const dateA = itemsByDate[a][0].timestamp;
                          const dateB = itemsByDate[b][0].timestamp;
                          return dateA - dateB;
                        }
                      );

                      return sortedDates.map((dateString) => (
                        <div key={dateString} className="w-full flex flex-col">
                          {/* Date separator */}
                          <div className="flex justify-center my-3">
                            <div className="bg-gray-200 text-gray-600 text-xs px-3 py-1 rounded-full">
                              {dateString}
                            </div>
                          </div>

                          {/* Items for this date (messages and new_requests) */}
                          {itemsByDate[dateString].map((item, index) => {
                            if (item.type === "new_request") {
                              // Render new_request card
                              const request = item.data;
                              const requestType =
                                request.type === "rental"
                                  ? "Property Request"
                                  : request.type === "companion"
                                  ? "Travel Companion Request"
                                  : "Request";

                              return (
                                <div
                                  key={`request-${request.id || index}`}
                                  className="w-full mb-6 flex justify-center"
                                >
                                  {/* Full detailed request card - same as Chat Requests section */}
                                  <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-lg max-w-2xl w-full">
                                    {/* Header Section */}
                                    <div className="flex items-start justify-between mb-4">
                                      <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                                          <svg
                                            className="w-6 h-6 text-blue-600"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                          >
                                            <path
                                              strokeLinecap="round"
                                              strokeLinejoin="round"
                                              strokeWidth="2"
                                              d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                                            />
                                          </svg>
                                        </div>
                                        <div>
                                          <h4 className="font-bold text-lg text-gray-900">
                                            {request.type
                                              ?.charAt(0)
                                              .toUpperCase() +
                                              request.type?.slice(1) ||
                                              "Chat"}{" "}
                                            Request
                                          </h4>
                                          <p className="text-sm text-gray-600">
                                            From{" "}
                                            {selectedUser.other_user_details
                                              ?.name || "User"}
                                          </p>
                                        </div>
                                      </div>
                                      <div className="text-right">
                                        <div className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-medium mb-1">
                                          {request.type || "Request"}
                                        </div>
                                        <p className="text-xs text-gray-500">
                                          {request.createdAt
                                            ? new Date(
                                                request.createdAt
                                              ).toLocaleDateString()
                                            : ""}
                                        </p>
                                      </div>
                                    </div>

                                    {/* Property/Post Title */}
                                    <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                                      <h5 className="font-semibold text-gray-900 mb-1">
                                        For Post:
                                      </h5>

                                      <p className="text-sm text-gray-700">
                                        {request.post_title ||
                                          request.travelCompanion_name ||
                                          "Property Request"}
                                      </p>
                                    </div>

                                    {/* User Responses */}
                                    {request.response &&
                                      request.response.length > 0 && (
                                        <div className="mb-4">
                                          <h5 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                                            <svg
                                              className="w-4 h-4 text-green-600"
                                              fill="none"
                                              stroke="currentColor"
                                              viewBox="0 0 24 24"
                                            >
                                              <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                              />
                                            </svg>
                                            Application Details
                                          </h5>
                                          <div className="space-y-3">
                                            {request.response.map(
                                              (item, respIndex) => (
                                                <div
                                                  key={respIndex}
                                                  className="bg-green-50 border border-green-200 rounded-lg p-3"
                                                >
                                                  <p className="font-medium text-green-800 text-sm mb-1">
                                                    {item.question}
                                                  </p>
                                                  <p className="text-green-700 text-sm pl-4 border-l-2 border-green-300">
                                                    {item.answer}
                                                  </p>
                                                </div>
                                              )
                                            )}
                                          </div>
                                        </div>
                                      )}

                                    {/* Property Suggestions */}
                                    {request.property_suggestions &&
                                      request.property_suggestions.length >
                                        0 && (
                                        <div className="mb-4">
                                          <h5 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                                            <svg
                                              className="w-4 h-4 text-purple-600"
                                              fill="none"
                                              stroke="currentColor"
                                              viewBox="0 0 24 24"
                                            >
                                              <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                                              />
                                            </svg>
                                            Property Suggestions (
                                            {
                                              request.property_suggestions
                                                .length
                                            }
                                            )
                                          </h5>
                                          <div className="space-y-2">
                                            {request.property_suggestions.map(
                                              (suggestion, sugIndex) => (
                                                <div
                                                  key={sugIndex}
                                                  className="bg-purple-50 border border-purple-200 rounded-lg p-3"
                                                >
                                                  <p className="font-medium text-purple-800 text-sm mb-2">
                                                    {suggestion.title}
                                                  </p>
                                                  {/* {suggestion.property_id && (
                                                                                                <p className='text-purple-600 text-xs mt-1'>
                                                                                                    Property ID: {suggestion.property_id}
                                                                                                </p>
                                                                                            )} */}
                                                  <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="w-full h-7 text-xs border-purple-300 text-purple-700 hover:bg-purple-100"
                                                    onClick={() =>
                                                      window.open(
                                                        `/rentals/posting/${suggestion.property_id}`,
                                                        "_blank"
                                                      )
                                                    }
                                                  >
                                                    <svg
                                                      className="w-3 h-3 mr-1"
                                                      fill="none"
                                                      stroke="currentColor"
                                                      viewBox="0 0 24 24"
                                                    >
                                                      <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth="2"
                                                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                                      />
                                                      <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth="2"
                                                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                                      />
                                                    </svg>
                                                    View Details
                                                  </Button>
                                                </div>
                                              )
                                            )}
                                          </div>
                                        </div>
                                      )}

                                    {/* Requester Details */}
                                    <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                                      <h5 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                                        <svg
                                          className="w-4 h-4 text-gray-600"
                                          fill="none"
                                          stroke="currentColor"
                                          viewBox="0 0 24 24"
                                        >
                                          <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                          />
                                        </svg>
                                        Requester Information
                                      </h5>

                                      {/* Show companion_sender_details for companion requests */}
                                      {request.companion_sender_details ? (
                                        <div className="grid grid-cols-1 gap-3 text-sm">
                                          <div className="flex items-center gap-2">
                                            <svg
                                              className="w-4 h-4 text-gray-400"
                                              fill="none"
                                              stroke="currentColor"
                                              viewBox="0 0 24 24"
                                            >
                                              <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                              />
                                            </svg>
                                            <span className="text-gray-600">
                                              Name:
                                            </span>
                                            <p className="font-medium text-gray-900">
                                              {
                                                request.companion_sender_details
                                                  .name
                                              }
                                            </p>
                                            {request.companion_sender_details
                                              .verified && (
                                              <span className="inline-block px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                                                ✓ Verified
                                              </span>
                                            )}
                                          </div>
                                          {request.companion_sender_details
                                            .age && (
                                            <div className="flex items-center gap-2">
                                              <svg
                                                className="w-4 h-4 text-gray-400"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                              >
                                                <path
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                  strokeWidth="2"
                                                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                                />
                                              </svg>
                                              <span className="text-gray-600">
                                                Age:
                                              </span>
                                              <span className="font-medium text-gray-900">
                                                {
                                                  request
                                                    .companion_sender_details
                                                    .age
                                                }{" "}
                                                years
                                              </span>
                                            </div>
                                          )}
                                          {request.companion_sender_details
                                            .gender && (
                                            <div className="flex items-center gap-2">
                                              <svg
                                                className="w-4 h-4 text-gray-400"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                              >
                                                <path
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                  strokeWidth="2"
                                                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                                />
                                              </svg>
                                              <span className="text-gray-600">
                                                Gender:
                                              </span>
                                              <span className="font-medium text-gray-900 capitalize">
                                                {request
                                                  .companion_sender_details
                                                  .gender === "no_preference"
                                                  ? "No Preference"
                                                  : request
                                                      .companion_sender_details
                                                      .gender}
                                              </span>
                                            </div>
                                          )}
                                          {request.companion_sender_details
                                            .user_type && (
                                            <div className="flex items-center gap-2">
                                              <svg
                                                className="w-4 h-4 text-gray-400"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                              >
                                                <path
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                  strokeWidth="2"
                                                  d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                                                />
                                              </svg>
                                              <span className="text-gray-600">
                                                User Type:
                                              </span>
                                              <span className="font-medium text-gray-900 capitalize">
                                                {request
                                                  .companion_sender_details
                                                  .user_type ===
                                                "working_professional"
                                                  ? "Working Professional"
                                                  : request
                                                      .companion_sender_details
                                                      .user_type}
                                              </span>
                                            </div>
                                          )}
                                          {request.companion_sender_details
                                            .city && (
                                            <div className="flex items-center gap-2">
                                              <svg
                                                className="w-4 h-4 text-gray-400"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                              >
                                                <path
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                  strokeWidth="2"
                                                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                                                />
                                                <path
                                                  strokeLinecap="round"
                                                  strokeLinejoin="round"
                                                  strokeWidth="2"
                                                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                                                />
                                              </svg>
                                              <span className="text-gray-600">
                                                City:
                                              </span>
                                              <span className="font-medium text-gray-900">
                                                {
                                                  request
                                                    .companion_sender_details
                                                    .city
                                                }
                                              </span>
                                            </div>
                                          )}
                                          {request.companion_sender_details
                                            .languages_known &&
                                            request.companion_sender_details
                                              .languages_known.length > 0 && (
                                              <div className="flex items-start gap-2">
                                                <svg
                                                  className="w-4 h-4 text-gray-400 mt-0.5"
                                                  fill="none"
                                                  stroke="currentColor"
                                                  viewBox="0 0 24 24"
                                                >
                                                  <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="2"
                                                    d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129"
                                                  />
                                                </svg>
                                                <span className="text-gray-600">
                                                  Languages:
                                                </span>
                                                <div className="flex flex-wrap gap-1 flex-1">
                                                  {request.companion_sender_details.languages_known.map(
                                                    (lang, langIdx) => (
                                                      <span
                                                        key={langIdx}
                                                        className="inline-block px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 capitalize"
                                                      >
                                                        {lang ===
                                                        "no_preference"
                                                          ? "No Preference"
                                                          : lang}
                                                      </span>
                                                    )
                                                  )}
                                                </div>
                                              </div>
                                            )}
                                        </div>
                                      ) : (
                                        /* Show regular other_user_details for non-companion requests */
                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                          <div>
                                            <span className="text-gray-600">
                                              Name:
                                            </span>
                                            <p className="font-medium text-gray-900">
                                              {
                                                selectedUser.other_user_details
                                                  ?.name
                                              }
                                            </p>
                                          </div>
                                          {selectedUser.other_user_details
                                            ?.email && (
                                            <div>
                                              <span className="text-gray-600">
                                                Email:
                                              </span>
                                              <p className="font-medium text-gray-900">
                                                {
                                                  selectedUser
                                                    .other_user_details.email
                                                }
                                              </p>
                                            </div>
                                          )}
                                          <div>
                                            <span className="text-gray-600">
                                              Status:
                                            </span>
                                            <span className="inline-block px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                                              Active User
                                            </span>
                                          </div>
                                        </div>
                                      )}
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex gap-3 pt-4 border-t border-gray-200">
                                      <Button
                                        variant="outline"
                                        onClick={() =>
                                          handleRejectRequest(
                                            request.request_id || request.id
                                          )
                                        }
                                        className="flex-1 border-red-300 text-red-600 hover:bg-red-50 py-3 font-semibold"
                                        disabled={loading}
                                      >
                                        <svg
                                          className="w-5 h-5 mr-2"
                                          fill="none"
                                          stroke="currentColor"
                                          viewBox="0 0 24 24"
                                        >
                                          <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M6 18L18 6M6 6l12 12"
                                          />
                                        </svg>
                                        {loading ? "Processing..." : "Reject"}
                                      </Button>
                                      <Button
                                        onClick={() =>
                                          handleAcceptRequest(
                                            request.request_id || request.id
                                          )
                                        }
                                        className="flex-1 bg-green-500 hover:bg-green-600 text-white py-3 font-semibold"
                                        disabled={loading}
                                      >
                                        <svg
                                          className="w-5 h-5 mr-2"
                                          fill="none"
                                          stroke="currentColor"
                                          viewBox="0 0 24 24"
                                        >
                                          <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M5 13l4 4L19 7"
                                          />
                                        </svg>
                                        {loading ? "Processing..." : "Accept"}
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              );
                            } else {
                              // Render regular message
                              const message = item.data;
                              const isMyMessage =
                                message.sender_id === currentUserId;

                              return (
                                <div
                                  key={message.id}
                                  className={cn(
                                    "flex w-full mb-6",
                                    isMyMessage
                                      ? "justify-end"
                                      : "justify-start"
                                  )}
                                >
                                  {!isMyMessage && (
                                    <div className="mr-3 flex-shrink-0">
                                      <Avatar className="h-8 w-8">
                                        <AvatarImage
                                          src={
                                            selectedUser.other_user_details
                                              ?.avatar || undefined
                                          }
                                          alt={
                                            selectedUser.other_user_details
                                              ?.name || "User"
                                          }
                                        />
                                        <AvatarFallback
                                          style={{
                                            backgroundColor: getAvatarColor(
                                              selectedUser.other_user_details
                                                ?.email
                                            ),
                                            color: "#fff",
                                            fontSize: "12px",
                                          }}
                                        >
                                          {selectedUser.other_user_details?.name
                                            ? selectedUser.other_user_details
                                                .name[0]
                                            : "?"}
                                        </AvatarFallback>
                                      </Avatar>
                                    </div>
                                  )}
                                  <div className="flex flex-col gap-2 max-w-sm">
                                    {message.content?.type === "shared_post" ? (
                                      // Render shared post card
                                      <div
                                        className={cn(
                                          "overflow-hidden shadow-sm rounded-xl border",
                                          isMyMessage
                                            ? "bg-teal-50 border-teal-200"
                                            : "bg-white border-gray-200"
                                        )}
                                      >
                                        <div className="p-3">
                                          <div className="flex items-center gap-2 mb-2">
                                            <svg
                                              className="w-4 h-4 text-gray-600"
                                              fill="none"
                                              stroke="currentColor"
                                              viewBox="0 0 24 24"
                                            >
                                              <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                                              />
                                            </svg>
                                            <span className="text-xs font-medium text-gray-600">
                                              {isMyMessage
                                                ? "You shared a listing"
                                                : "Shared a listing"}
                                            </span>
                                          </div>
                                          <h4 className="font-semibold text-sm text-gray-900 mb-1">
                                            {message.content.post_data?.title ||
                                              message.content.post_title}
                                          </h4>
                                          {message.content.post_data
                                            ?.subtitle && (
                                            <p className="text-xs text-gray-600 mb-3">
                                              {
                                                message.content.post_data
                                                  .subtitle
                                              }
                                            </p>
                                          )}
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            className="w-full h-8 text-xs border-gray-300 text-gray-700 hover:bg-gray-50"
                                            onClick={() => {
                                              window.open(
                                                message.content.post_url,
                                                "_blank"
                                              );
                                            }}
                                          >
                                            <svg
                                              className="w-3 h-3 mr-1"
                                              fill="none"
                                              stroke="currentColor"
                                              viewBox="0 0 24 24"
                                            >
                                              <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                              />
                                              <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                              />
                                            </svg>
                                            View Details
                                          </Button>
                                        </div>
                                        <div
                                          className={cn(
                                            "px-3 py-2 border-t text-xs flex items-end justify-end",
                                            isMyMessage
                                              ? "bg-teal-100/50 border-teal-200 text-teal-700"
                                              : "bg-gray-50 border-gray-200 text-gray-500"
                                          )}
                                        >
                                          {formatMessageTime(message.timestamp)}
                                          {isMyMessage && (
                                            <span className="ml-1 text-teal-600">
                                              ✓
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    ) : (
                                      // Regular text message
                                      <div
                                        className={cn(
                                          "chat-box px-4 py-3 break-words shadow-sm min-w-[80px] relative",
                                          isMyMessage
                                            ? "bg-teal-700 text-white rounded-2xl rounded-br-md"
                                            : "bg-white text-gray-900 rounded-2xl rounded-bl-md border border-gray-200"
                                        )}
                                      >
                                        <div className="leading-relaxed text-sm">
                                          {typeof message.content === "string"
                                            ? message.content
                                            : message.content?.properties
                                            ? `Shared ${
                                                message.content.properties
                                                  .length
                                              } property listing${
                                                message.content.properties
                                                  .length > 1
                                                  ? "s"
                                                  : ""
                                              }`
                                            : "Shared content"}
                                        </div>
                                        <div
                                          className={cn(
                                            "text-xs mt-2 flex items-end justify-end",
                                            isMyMessage
                                              ? "text-teal-100"
                                              : "text-gray-500"
                                          )}
                                        >
                                          {formatMessageTime(message.timestamp)}
                                          {isMyMessage && (
                                            <span className="ml-1 text-teal-200">
                                              ✓
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    )}

                                    {/* Display property cards for property messages */}
                                    {message.content?.properties &&
                                      message.content.properties.length > 0 && (
                                        <div className="space-y-2">
                                          {message.content.properties.map(
                                            (property, propIndex) => (
                                              <div
                                                key={propIndex}
                                                className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm"
                                              >
                                                <div className="flex items-center gap-2 mb-3">
                                                  <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-medium">
                                                    Property Available
                                                  </span>
                                                  {property.rent_price && (
                                                    <span className="text-sm font-semibold text-gray-900">
                                                      ₹
                                                      {property.rent_price.toLocaleString()}{" "}
                                                      /month
                                                    </span>
                                                  )}
                                                </div>
                                                <div className="flex gap-3">
                                                  {property.image && (
                                                    <img
                                                      src={property.image}
                                                      alt={
                                                        property.title ||
                                                        "Property"
                                                      }
                                                      className="w-20 h-15 object-cover rounded-lg flex-shrink-0"
                                                    />
                                                  )}
                                                  <div className="flex-1 min-w-0">
                                                    <h4 className="font-semibold text-sm text-gray-900 mb-1">
                                                      {property.title ||
                                                        "Property Listing"}
                                                    </h4>
                                                    {property.overview && (
                                                      <p className="text-xs text-gray-600 mb-1">
                                                        {property.overview
                                                          .length > 50
                                                          ? `${property.overview.substring(
                                                              0,
                                                              50
                                                            )}...`
                                                          : property.overview}
                                                      </p>
                                                    )}
                                                    <p className="text-xs text-gray-600">
                                                      Posted:{" "}
                                                      {new Date(
                                                        property.time
                                                      ).toLocaleDateString()}
                                                    </p>
                                                  </div>
                                                </div>
                                                <Button
                                                  size="sm"
                                                  variant="outline"
                                                  className="w-full mt-3 h-8 text-xs border-gray-300 text-gray-700"
                                                  onClick={() => {
                                                    // Navigate to property details
                                                    window.open(
                                                      `/property/${property.property_id}`,
                                                      "_blank"
                                                    );
                                                  }}
                                                >
                                                  <svg
                                                    className="w-3 h-3 mr-1"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                  >
                                                    <path
                                                      strokeLinecap="round"
                                                      strokeLinejoin="round"
                                                      strokeWidth="2"
                                                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                                    />
                                                    <path
                                                      strokeLinecap="round"
                                                      strokeLinejoin="round"
                                                      strokeWidth="2"
                                                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                                    />
                                                  </svg>
                                                  View Listing
                                                </Button>
                                              </div>
                                            )
                                          )}
                                        </div>
                                      )}
                                  </div>
                                </div>
                              );
                            }
                          })}
                        </div>
                      ));
                    })()
                  ) : (
                    <div className="flex-1 flex items-center justify-center">
                      <div className="text-center">
                        <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                          <IconMessages className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          No messages yet
                        </h3>
                        <p className="text-gray-500 text-sm">
                          Start the conversation!
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Message Input */}
        {!selectedUser.isRequest && (
          <div className="border-t border-gray-200 bg-white flex-shrink-0 pb-4 md:pb-0">
            {/* Warning Banner for Inactive Chats */}
            {selectedUser.active === false && (
              <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
                <div className="flex items-center gap-2 text-amber-800">
                  <svg
                    className="w-5 h-5 flex-shrink-0"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <div className="flex-1">
                    <p className="text-sm font-medium">
                      This Post is disabled chat is no longer active
                    </p>
                    <p className="text-xs text-amber-700 mt-0.5">
                      You can view previous messages but cannot send new ones.
                    </p>
                  </div>
                </div>
              </div>
            )}
            <div className="p-4 h-[72px] flex items-center bg-white">
              <form
                className="flex items-center gap-3 w-full"
                onSubmit={handleSendMessage}
              >
                <Button
                  size="icon"
                  type="button"
                  variant="ghost"
                  className="h-10 w-10 rounded-full hover:bg-gray-100 flex-shrink-0"
                  onClick={() => setShowShareDialog(true)}
                  disabled={selectedUser.active === false}
                  title="Share my listings"
                >
                  <svg
                    className="w-5 h-5 text-gray-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                    />
                  </svg>
                </Button>
                <div className="flex-1 relative">
                  <input
                    type="text"
                    placeholder={
                      selectedUser.active === false
                        ? "This chat is inactive..."
                        : "Type a message..."
                    }
                    className="w-full h-10 px-4 pr-12 bg-gray-50 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all duration-200 text-sm resize-none placeholder-gray-500 disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-100"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage(e);
                      }
                    }}
                    disabled={selectedUser.active === false}
                  />
                  <Button
                    type="submit"
                    size="icon"
                    className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 w-8 rounded-full bg-teal-600 hover:bg-teal-700 transition-colors duration-200"
                    disabled={
                      sending ||
                      !messageInput.trim() ||
                      selectedUser.active === false
                    }
                  >
                    <svg
                      className="w-4 h-4 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                      />
                    </svg>
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Share Listings Dialog */}
      <ShareListingsDialog
        open={showShareDialog}
        onOpenChange={setShowShareDialog}
        onShare={handleSharePost}
      />
    </div>
  );
}
