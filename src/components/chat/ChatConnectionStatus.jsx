import React from "react";

/**
 * Connection status indicator for Firebase connection
 * @param {boolean} isConnected - Whether Firebase is connected
 */
export function ChatConnectionStatus({ isConnected }) {
  return (
    <div
      className={`w-2 h-2 rounded-full ${
        isConnected ? "bg-green-500" : "bg-red-500"
      }`}
      title={isConnected ? "Connected" : "Disconnected"}
    />
  );
}
