import React from "react";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { ChatSearchInput } from "@/components/chat/ChatSearchInput";
import { ChatConnectionStatus } from "@/components/chat/ChatConnectionStatus";
import { ChatSectionHeader } from "@/components/chat/ChatSectionHeader";
import { ChatRequestItem } from "@/components/chat/ChatRequestItem";
import { ChatConversationItem } from "@/components/chat/ChatConversationItem";
import { ChatEmptyState } from "@/components/chat/ChatEmptyState";
import { LoadingErrorState } from "@/components/chat/LoadingErrorState";
import { useUserOnlineStatus } from "@/components/chat/hooks/useUserOnlineStatus";

export function ChatSidebar({
  search,
  setSearch,
  loading,
  error,
  filteredRequestsList,
  filteredChatList,
  selectedUser,
  currentUserId,
  handleSelectChat,
  handleSelectRequest,
  requests,
  firebaseConnected,
  formatChatListTime,
}) {
  // Track online status for all users in chat list
  const userOnlineStatus = useUserOnlineStatus(filteredChatList);

  // Check if there are no conversations (for empty state)
  const hasNoConversations = filteredChatList.length === 0;

  return (
    <div className="flex w-full flex-col sm:w-96 lg:w-[300px] border-r border-gray-200 bg-gray-50/30">
      {/* Header Section */}
      <div className="p-1 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 pl-2">
            <h1 className="text-2xl font-bold text-gray-900">Chat</h1>
          </div>
          <div className="flex items-center gap-3">
            <ChatConnectionStatus isConnected={firebaseConnected} />
          </div>
        </div>

        <ChatSearchInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search conversations..."
        />
      </div>

      {/* Main Content Section */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <LoadingErrorState loading={loading} error={error} />

        {!loading && !error && (
          <Accordion
            type="multiple"
            defaultValue={["requests", "conversations"]}
            className="flex-1 flex flex-col"
          >
            {/* Chat Requests Section */}
            <AccordionItem
              value="requests"
              className="border-b border-gray-200"
            >
              <AccordionTrigger className="px-1 py-1 cursor-pointer">
                <ChatSectionHeader
                  title="New Requests"
                  count={requests.length}
                  badgeColor="bg-orange-500"
                />
              </AccordionTrigger>

              <AccordionContent className="h-[50vh] overflow-hidden px-1 pb-1">
                <div className="h-full overflow-y-auto overflow-x-hidden">
                  <div className="space-y-2 pr-2">
                    {filteredRequestsList.map((request) => (
                      <ChatRequestItem
                        key={request.request_id}
                        request={request}
                        isSelected={
                          selectedUser?.request_id === request.request_id
                        }
                        onClick={() => handleSelectRequest(request)}
                        formatTime={formatChatListTime}
                      />
                    ))}
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Active Conversations Section */}
            <AccordionItem value="conversations" className="flex-1">
              <AccordionTrigger className="px-1 py-1 cursor-pointer">
                <ChatSectionHeader
                  title="Active Conversations"
                  count={filteredChatList.length}
                  badgeColor="bg-green-500"
                />
              </AccordionTrigger>

              <AccordionContent className="h-[50vh] overflow-hidden px-1 pb-1">
                <div className="h-full overflow-y-auto overflow-x-hidden">
                  <div className="py-2">
                    {hasNoConversations ? (
                      <ChatEmptyState
                        type={search.trim() ? "search" : "empty"}
                        searchQuery={search.trim()}
                      />
                    ) : (
                      filteredChatList
                        // Sort chats: most recent activity first (like WhatsApp)
                        .sort((a, b) => {
                          const aTime =
                            a.last_message_timestamp ||
                            a.last_message?.timestamp ||
                            0;
                          const bTime =
                            b.last_message_timestamp ||
                            b.last_message?.timestamp ||
                            0;
                          return bTime - aTime;
                        })
                        .map((chat) => {
                          const userId = chat.other_user_details?.user_id;
                          const userStatus = userOnlineStatus[userId];

                          return (
                            <ChatConversationItem
                              key={chat._id}
                              chat={chat}
                              isSelected={selectedUser?._id === chat._id}
                              onClick={() => handleSelectChat(chat)}
                              currentUserId={currentUserId}
                              userStatus={userStatus}
                              formatTime={formatChatListTime}
                            />
                          );
                        })
                    )}
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        )}
      </div>
    </div>
  );
}
