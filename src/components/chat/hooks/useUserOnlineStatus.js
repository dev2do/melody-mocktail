import { useState, useEffect } from "react";
import { database } from "@/firebase";
import { ref, onValue, off } from "firebase/database";

/**
 * Custom hook to track online status of users in chat list
 * Subscribes to Firebase realtime database for user status updates
 *
 * @param {Array} chatList - Array of chat objects with user information
 * @returns {Object} userOnlineStatus - Map of userId to {online: boolean, lastSeen: timestamp}
 */
export const useUserOnlineStatus = (chatList) => {
  const [userOnlineStatus, setUserOnlineStatus] = useState({});

  useEffect(() => {
    if (!chatList || chatList.length === 0) return;

    const unsubscribers = [];

    chatList.forEach((chat) => {
      const userId = chat.other_user_details?.user_id;
      if (!userId) return;

      // Listen to user's online status in Firebase
      const statusRef = ref(database, `users/${userId}/status`);
      const unsubscribe = onValue(statusRef, (snapshot) => {
        const status = snapshot.val();
        setUserOnlineStatus((prev) => ({
          ...prev,
          [userId]: {
            online: status?.online || false,
            lastSeen: status?.lastSeen || null,
          },
        }));
      });

      unsubscribers.push(() => off(statusRef, "value", unsubscribe));
    });

    // Cleanup: unsubscribe from all listeners when component unmounts or chatList changes
    return () => {
      unsubscribers.forEach((unsub) => unsub());
    };
  }, [chatList]);

  return userOnlineStatus;
};
