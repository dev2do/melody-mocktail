"use client";
import React, { createContext, useContext, useState } from 'react';

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [isMobileChatOpen, setIsMobileChatOpen] = useState(false);

  return (
    <ChatContext.Provider value={{ isMobileChatOpen, setIsMobileChatOpen }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChatContext = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChatContext must be used within a ChatProvider');
  }
  return context;
};
