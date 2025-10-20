
import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import Cookies from 'js-cookie'
import api from '@/lib/axios'
import { toast } from 'react-toastify'
import { database } from '@/firebase'
import { ref, push, onValue, off, serverTimestamp, query, orderByChild, limitToLast, set, update, get, onDisconnect } from 'firebase/database'

import { NewChat } from './components/new-chat'
// Remove: import conversationsData from './data/convo.json'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@radix-ui/react-scroll-area'
import { Fragment } from 'react/jsx-runtime'
import { cn } from '@/lib/utils'
import { Separator } from '@radix-ui/react-dropdown-menu'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getAvatarColor } from '@/lib/utils'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, Filter, Home, Plane } from 'lucide-react'
import { ChatSidebar } from './components/ChatSidebar'
import { ChatMainArea } from './components/ChatMainArea'
import { ChatInfoPanel } from './components/ChatInfoPanel'
import { useChatContext } from '@/contexts/ChatContext'

export function Chat() {
    const [search, setSearch] = useState('')
    const [searchQuery, setSearchQuery] = useState('')
    const [filterType, setFilterType] = useState('all')
    const [firebaseConnected, setFirebaseConnected] = useState(false)
    const [selectedUser, setSelectedUser] = useState(null)
    const [mobileSelectedUser, setMobileSelectedUser] = useState(null)
    const [createConversationDialogOpened, setCreateConversationDialog] = useState(false)
    const [conversations, setConversations] = useState([])
    const [requests, setRequests] = useState([])
    const [activeTab, setActiveTab] = useState('chats')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [messageInput, setMessageInput] = useState('')
    const [sending, setSending] = useState(false)
    const [messages, setMessages] = useState([])
    const [currentUserId, setCurrentUserId] = useState(null)
    const [chatMetadata, setChatMetadata] = useState({})
    const token = Cookies.get('userToken')
    const { setIsMobileChatOpen } = useChatContext()


    // Update mobile chat open state when mobileSelectedUser changes
    useEffect(() => {
        setIsMobileChatOpen(mobileSelectedUser !== null)
    }, [mobileSelectedUser, setIsMobileChatOpen])

    // Cleanup: Reset mobile chat open state when component unmounts
    useEffect(() => {
        return () => {
            setIsMobileChatOpen(false)
        }
    }, [setIsMobileChatOpen])

    useEffect(() => {
        const getCurrentUserId = () => {
            // Get the user ID from the userToken cookie
            if (token) {
                try {
                    // JWT tokens have 3 parts separated by dots: header.payload.signature
                    const base64Url = token.split('.')[1];
                    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                    const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function (c) {
                        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
                    }).join(''));
                    const payload = JSON.parse(jsonPayload);
                    const userId = payload.userId || payload.user_id || payload.id || payload.sub;
                    setCurrentUserId(userId);
                    return userId;
                } catch (error) {
                    return null;
                }
            }
            return null;
        }

        if (token) {
            getCurrentUserId();
        }
    }, [token])

    // Set user online status in Firebase
    useEffect(() => {
        if (!currentUserId) return;

        const setUserOnline = async () => {
            try {
                const userStatusRef = ref(database, `users/${currentUserId}/status`);

                // Set user as online
                await set(userStatusRef, {
                    online: true,
                    lastSeen: serverTimestamp()
                });

                // Set user as offline when they disconnect
                onDisconnect(userStatusRef).set({
                    online: false,
                    lastSeen: serverTimestamp()
                });

                console.log(`✅ User ${currentUserId} status set to online`);
            } catch (error) {
                console.error('❌ Error setting user online status:', error);
            }
        };

        setUserOnline();

        // Update last seen every 30 seconds while online
        const interval = setInterval(async () => {
            try {
                const userStatusRef = ref(database, `users/${currentUserId}/status`);
                await update(userStatusRef, {
                    lastSeen: serverTimestamp()
                });
            } catch (error) {
                console.error('❌ Error updating last seen:', error);
            }
        }, 30000);

        return () => {
            clearInterval(interval);
            // Set user offline on component unmount
            if (currentUserId) {
                const userStatusRef = ref(database, `users/${currentUserId}/status`);
                set(userStatusRef, {
                    online: false,
                    lastSeen: serverTimestamp()
                }).catch(console.error);
            }
        };
    }, [currentUserId])
    // Test Firebase connection
    useEffect(() => {
        const testConnection = async () => {
            try {
                console.log("🔥 Testing Firebase connection...")

                // Test database reference
                const testRef = ref(database, '.info/connected')

                const unsubscribe = onValue(testRef, (snapshot) => {
                    const connected = snapshot.val()
                    console.log("🔥 Firebase connection status:", connected)
                    setFirebaseConnected(connected)

                    if (connected) {
                        console.log("✅ Firebase is connected successfully!")
                        // Test writing to database
                        const testWriteRef = ref(database, 'test/connection')
                        push(testWriteRef, {
                            message: "Connection test",
                            timestamp: serverTimestamp(),
                            time: new Date().toISOString()
                        }).then(() => {
                            console.log("✅ Firebase write test successful!")
                        }).catch((error) => {
                            console.error("❌ Firebase write test failed:", error)
                        })
                    } else {
                        console.log("❌ Firebase is disconnected")
                    }
                })

                return () => off(testRef, 'value', unsubscribe)
            } catch (error) {
                console.error("❌ Firebase connection test failed:", error)
                setFirebaseConnected(false)
            }
        }

        testConnection()
    }, [])

    // Helper function to format time like WhatsApp
    const formatMessageTime = (timestamp) => {
        const date = new Date(timestamp)
        return date.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        })
    }

    // Helper function to format time for chat list (shorter format)
    const formatChatListTime = (timestamp) => {
        if (!timestamp) return '';

        const date = new Date(timestamp);
        const now = new Date();
        const diffInHours = (now - date) / (1000 * 60 * 60);

        if (diffInHours < 24) {
            // Same day - show time only
            return date.toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
            });
        } else if (diffInHours < 168) {
            // Within a week - show day name
            return date.toLocaleDateString('en-US', { weekday: 'short' });
        } else {
            // Older - show date
            return date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric'
            });
        }
    }

    // Helper function to get date string for grouping
    const getDateString = (timestamp) => {
        const date = new Date(timestamp)
        const today = new Date()
        const yesterday = new Date(today)
        yesterday.setDate(yesterday.getDate() - 1)

        if (date.toDateString() === today.toDateString()) {
            return 'Today'
        } else if (date.toDateString() === yesterday.toDateString()) {
            return 'Yesterday'
        } else {
            return date.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            })
        }
    }

    // Group messages by date
    const groupMessagesByDate = (messages) => {
        const groups = {}
        messages.forEach(message => {
            const dateKey = getDateString(message.timestamp)
            if (!groups[dateKey]) {
                groups[dateKey] = []
            }
            groups[dateKey].push(message)
        })
        return groups
    }

    // Listen to real-time messages for selected chat
    useEffect(() => {
        if (!selectedUser?.chat_id || selectedUser.isRequest) {
            setMessages([])
            return
        }

        const chatRef = ref(database, `chats/${selectedUser.chat_id}/messages`)
        const messagesQuery = query(chatRef, orderByChild('timestamp'), limitToLast(50))

        const unsubscribe = onValue(messagesQuery, (snapshot) => {
            const data = snapshot.val()

            if (data) {
                // Sort messages by timestamp in ASCENDING order (oldest first)
                // This means newest messages will be at the bottom visually
                const messagesList = Object.keys(data).map(key => ({
                    id: key,
                    ...data[key]
                })).sort((a, b) => a.timestamp - b.timestamp) // Ascending order for normal chat flow
                setMessages(messagesList)
            } else {
                setMessages([])
            }
        })

        return () => off(chatRef, 'value', unsubscribe)
    }, [selectedUser])

    // Fetch chat list on mount
    useEffect(() => {
        const fetchChats = async () => {
            setLoading(true)
            setError('')
            try {
                const res = await api.get('/api/v1/chat/get')
                let chats = res.data.data.chats || []
                let requests = res.data.data.requests || []
                if (!Array.isArray(chats)) chats = []
                if (!Array.isArray(requests)) requests = []

                console.log(`💾 API Response - Chats:`, chats.map(chat => ({
                    _id: chat._id,
                    chat_id: chat.chat_id,
                    otherUser: chat.other_user_details?.name,
                    otherUserId: chat.other_user_details?.user_id
                })))

                setConversations(chats)
                setRequests(requests)
            } catch (err) {
                setError('Could not load chats')
                setConversations([])
                setRequests([])
            } finally {
                setLoading(false)
            }
        }
        fetchChats()
    }, [])

    // Listen to Firebase chat metadata for unread counts and last messages
    useEffect(() => {
        if (!currentUserId || conversations.length === 0) return

        const unsubscribers = []

        conversations.forEach(chat => {
            if (!chat.chat_id) return

            // Listen to chat metadata
            const metadataRef = ref(database, `chats/${chat.chat_id}/metadata`)
            const unsubscribe = onValue(metadataRef, (snapshot) => {
                const metadata = snapshot.val()
                console.log(`📊 Firebase listener - Metadata for chat ${chat.chat_id}:`, metadata)

                if (metadata && metadata.participants) {
                    const userUnreadCount = metadata.participants[currentUserId]?.unread_count || 0
                    console.log(`📱 Firebase listener - Unread count for user ${currentUserId} in chat ${chat.chat_id}: ${userUnreadCount}`)

                    setChatMetadata(prev => {
                        const updated = {
                            ...prev,
                            [chat.chat_id]: {
                                last_message: metadata.last_message || null,
                                unread_count: userUnreadCount,
                                last_message_timestamp: metadata.last_message_timestamp || 0,
                                participants: metadata.participants || {}
                            }
                        }
                        return updated
                    })
                } else {
                    console.log(`⚠️ No participants data in metadata for chat ${chat.chat_id}`)
                }
            })

            unsubscribers.push(() => off(metadataRef, 'value', unsubscribe))
        })

        return () => {
            unsubscribers.forEach(unsub => unsub())
        }
    }, [currentUserId, conversations])

    // Update conversations with Firebase metadata and merge new_requests
    const conversationsWithMetadata = conversations.map(chat => {
        const metadata = chatMetadata[chat.chat_id]
        const unreadCount = metadata?.unread_count || 0
        
        // Get the most recent new_request timestamp for this chat
        const latestRequestTime = chat.new_requests && chat.new_requests.length > 0 
            ? Math.max(...chat.new_requests.map(req => new Date(req.createdAt).getTime()))
            : 0
            
        // Determine the most recent activity timestamp
        const lastMessageTime = metadata?.last_message_timestamp || chat.last_message?.timestamp || 0
        const mostRecentActivity = Math.max(lastMessageTime, latestRequestTime)
        
        return {
            ...chat,
            last_message: metadata?.last_message || chat.last_message,
            unread_count: unreadCount,
            last_message_timestamp: mostRecentActivity,
            has_new_requests: chat.new_requests && chat.new_requests.length > 0
        }
    })

    // Filtered chat list
    const filteredChatList = Array.isArray(conversationsWithMetadata)
        ? conversationsWithMetadata.filter((chat) => {
            const user = chat.other_user_details || {};
            const searchText = (user.name || '' + user.email || '').toLowerCase();
            const matchesSearch = searchText.includes(search.trim().toLowerCase());

            // Filter by type if not 'all'
            if (filterType === 'all') {
                return matchesSearch;
            }

            // Map filter types to data types
            const filterTypeMap = {
                'rental-offer': 'rental',
                'rental-requirement': 'seeking', 
                'travel-companion': 'companion'
            };
            const mappedFilterType = filterTypeMap[filterType] || filterType;
            
            // Match against chat type or related property/companion type
            const chatType = chat.type || chat.post_type || '';
            
            // Check property_details and companion_details for type
            const hasPropertyType = chat.property_details && chat.property_details.length > 0 && 
                                   chat.property_details.some(prop => prop.post_type === mappedFilterType);
            const hasCompanionType = chat.companion_details && chat.companion_details.length > 0 && 
                                    chat.companion_details.some(comp => comp.post_type === mappedFilterType);
            
            // Check new_requests for type
            const hasRequestType = chat.new_requests && chat.new_requests.length > 0 && 
                                  chat.new_requests.some(req => req.type === mappedFilterType);
            
            // Include chat if it matches search AND has any matching type (including new_requests)
            return matchesSearch && (chatType === mappedFilterType || hasPropertyType || hasCompanionType || hasRequestType);
        })
        : []

    // Filtered requests list
    const filteredRequestsList = Array.isArray(requests)
        ? requests.filter((request) => {
            const user = request.sender_details || {};
            const postTitle = request.post_title || request.travelCompanion_name || '';
            const searchText = (user.name || '' + postTitle + request.type || '').toLowerCase();
            const matchesSearch = searchText.includes(search.trim().toLowerCase());

            // Filter by type if not 'all'
            if (filterType === 'all') {
                return matchesSearch;
            }

            // Match against request type
            const requestType = request.type || '';
            return matchesSearch && requestType === filterType;
        })
        : []

    // Get messages for selected chat
    const currentMessage = selectedUser?.messages?.reduce(
        (acc, obj) => {
            const key = format(new Date(obj.timestamp), 'd MMM, yyyy')
            if (!acc[key]) acc[key] = []
            acc[key].push(obj)
            return acc
        },
        {}
    )

    // Send message handler using Firebase
    const handleSendMessage = async (e) => {
        e.preventDefault()
        if (!messageInput.trim() || !selectedUser?.chat_id || !currentUserId) {
            console.log("❌ Send message blocked - missing required data")
            return
        }
        if (selectedUser.isRequest) {
            console.log("❌ Send message blocked - selected user is a request, not a chat")
            return
        }

        setSending(true)
        setError('')
        try {
            const chatId = selectedUser.chat_id
            const timestamp = Date.now()
            const messageContent = messageInput.trim()

            // Send message to Firebase
            const chatRef = ref(database, `chats/${chatId}/messages`)
            const messageData = {
                content: messageContent,
                sender_id: currentUserId,
                timestamp: timestamp
            }
            await push(chatRef, messageData)

            // Update chat metadata for last message and unread counts
            const otherUserId = selectedUser.other_user_details?.user_id
            // console.log(`👥 Message recipients:`, {
            //     senderId: currentUserId,
            //     receiverId: otherUserId,
            //     chatId: chatId,
            //     chatMetadata: chatMetadata[chatId]
            // })

            if (otherUserId) {
                const metadataRef = ref(database, `chats/${chatId}/metadata`)

                // Get current metadata to ensure we have the latest unread count
                let currentMetadata = null
                try {
                    const snapshot = await get(metadataRef)
                    currentMetadata = snapshot.val()
                    console.log(`📊 Current Firebase metadata:`, currentMetadata)
                } catch (error) {
                    console.error(`❌ Error getting current metadata:`, error)
                }

                // Calculate new unread count for receiver
                const currentReceiverUnreadCount = currentMetadata?.participants?.[otherUserId]?.unread_count || 0
                const newReceiverUnreadCount = currentReceiverUnreadCount + 1

                console.log(`📤 Sending message - incrementing unread count for ${otherUserId} from ${currentReceiverUnreadCount} to ${newReceiverUnreadCount}`)

                // If metadata doesn't exist, initialize it
                if (!currentMetadata) {
                    console.log(`🚀 Initializing metadata for chat ${chatId}`)
                    const initialMetadata = {
                        last_message: {
                            content: messageContent,
                            sender_id: currentUserId,
                            timestamp: timestamp
                        },
                        last_message_timestamp: timestamp,
                        participants: {
                            [currentUserId]: {
                                unread_count: 0,
                                last_read_timestamp: timestamp
                            },
                            [otherUserId]: {
                                unread_count: 1,
                                last_read_timestamp: 0
                            }
                        }
                    }
                    await set(metadataRef, initialMetadata)
                    console.log(`✅ Initialized metadata with unread count 1 for ${otherUserId}`)

                    // Verify the data was written correctly
                    const verifySnapshot = await get(metadataRef)
                    const verifyData = verifySnapshot.val()
                    console.log(`🔍 Verification - Data written to Firebase:`, verifyData)
                } else {
                    // Update existing metadata
                    const updateData = {
                        last_message: {
                            content: messageContent,
                            sender_id: currentUserId,
                            timestamp: timestamp
                        },
                        last_message_timestamp: timestamp,
                        [`participants/${currentUserId}/unread_count`]: 0,
                        [`participants/${currentUserId}/last_read_timestamp`]: timestamp,
                        [`participants/${otherUserId}/unread_count`]: newReceiverUnreadCount,
                        [`participants/${otherUserId}/last_read_timestamp`]: currentMetadata.participants?.[otherUserId]?.last_read_timestamp || 0
                    }

                    await update(metadataRef, updateData)

                    // Verify the update was successful
                    const verifySnapshot = await get(metadataRef)
                    const verifyData = verifySnapshot.val()
                    console.log(`📊 Receiver ${otherUserId} now has unread count:`, verifyData?.participants?.[otherUserId]?.unread_count)
                }

                console.log(`✅ Updated Firebase metadata for chat ${chatId}`)
            } else {
                console.log(`❌ No otherUserId found for chat ${chatId}`)
            }

            console.log("✅ Message sent successfully!")
            setMessageInput('')
        } catch (err) {
            console.error('❌ Error sending message:', err)
            setError('Could not send message')
        } finally {
            setSending(false)
        }
    }

    // Handle tab switching
    const handleTabSwitch = (tabName) => {
        setActiveTab(tabName)
        setSearch('') // Clear search when switching tabs
    }

    // Select chat handler
    const handleSelectChat = (chat) => {
        setSelectedUser(chat)
        setMobileSelectedUser(chat)


        // Mark messages as read when chat is selected
        if (chat.unread_count > 0) {
            markMessagesAsRead(chat.chat_id) // Use chat.chat_id for Firebase, not chat._id
        }
    }

    // Mark messages as read in Firebase
    const markMessagesAsRead = async (chatId) => {
        if (!currentUserId || !chatId) return

        try {
            const timestamp = Date.now()
            console.log(`📖 Marking messages as read for user ${currentUserId} in chat ${chatId}`)

            // Update Firebase metadata to mark messages as read
            const metadataRef = ref(database, `chats/${chatId}/metadata`)
            await update(metadataRef, {
                [`participants/${currentUserId}/unread_count`]: 0,
                [`participants/${currentUserId}/last_read_timestamp`]: timestamp
            })

            // Update local state immediately for UI responsiveness
            setChatMetadata(prev => ({
                ...prev,
                [chatId]: {
                    ...prev[chatId],
                    unread_count: 0
                }
            }))

            console.log(`✅ Marked messages as read for chat: ${chatId}`)
        } catch (error) {
            console.error('❌ Error marking messages as read:', error)
            // Don't show error to user as this is not critical
        }
    }

    // Select request handler
    const handleSelectRequest = (request) => {
        // Transform request into a format similar to chat for display
        const requestAsChat = {
            ...request,
            _id: request.request_id,
            isRequest: true,
            other_user_details: {
                user_id: request.sender_details.id,
                name: request.sender_details.name,
                email: request.sender_details.email || '',
                avatar: request.sender_details.avatar || ''
            }
        }
        setSelectedUser(requestAsChat)
        setMobileSelectedUser(requestAsChat)
    }

    // Accept chat request
    const handleAcceptRequest = async (requestId) => {
        setLoading(true)
        setError('')
        try {
            const data = {
                request_id: requestId,
                action: "accept"
            }
            await api.post('/api/v1/chat/accept-request', data)
            // Show success message
            toast.success('Request accepted! Starting conversation...')
            // Refresh chat list
            const fetchChats = async () => {
                const res = await api.get('/api/v1/chat/get')
                let chats = res.data.data.chats || []
                let requests = res.data.data.requests || []
                if (!Array.isArray(chats)) chats = []
                if (!Array.isArray(requests)) requests = []
                setConversations(chats)
                setRequests(requests)

                // Switch to chats tab and find the new chat
                setActiveTab('chats')

                // Find the newly created chat by matching the sender ID
                const currentRequest = selectedUser
                if (currentRequest && currentRequest.sender_details) {
                    const newChat = chats.find(chat =>
                        chat.other_user_details?.user_id === currentRequest.sender_details.id
                    )
                    if (newChat) {
                        // Select the new chat to start conversation
                        setSelectedUser(newChat)
                        setMobileSelectedUser(newChat)
                    } else {
                        // Clear selection if chat not found
                        setSelectedUser(null)
                        setMobileSelectedUser(null)
                    }
                } else {
                    // Clear selection
                    setSelectedUser(null)
                    setMobileSelectedUser(null)
                }
            }
            await fetchChats()
        } catch (err) {
            setError('Could not accept chat request')
        } finally {
            setLoading(false)
        }
    }

    // Reject chat request
    const handleRejectRequest = async (requestId) => {
        setLoading(true)
        setError('')
        try {
            const data = {
                request_id: requestId,
                action: "reject"
            }
            await api.post('/api/v1/chat/accept-request', data)
            // Show success message
            toast.success('Request rejected successfully')
            // Refresh requests list
            const fetchChats = async () => {
                const res = await api.get('/api/v1/chat/get')
                let chats = res.data.data.chats || []
                let requests = res.data.data.requests || []
                if (!Array.isArray(chats)) chats = []
                if (!Array.isArray(requests)) requests = []
                setConversations(chats)
                setRequests(requests)

                // Clear the selected request since it's been rejected
                setSelectedUser(null)
                setMobileSelectedUser(null)
            }
            await fetchChats()
        } catch (err) {
            setError('Could not reject chat request')
        } finally {
            setLoading(false)
        }
    }

    // For NewChat, pass a callback to refresh chat list after creation
    const handleNewChat = async (otherUserId, propertyId) => {
        setLoading(true)
        setError('')
        try {
            const data = { otherUser_id: otherUserId, property_id: propertyId }
            await api.post('/api/v1/chat/request', data)
            // Refresh chat list
            const chatsRes = await api.get('/api/v1/chat/get')
            let chats = chatsRes.data.data.chats || []
            let requests = chatsRes.data.data.requests || []
            if (!Array.isArray(chats)) chats = []
            if (!Array.isArray(requests)) requests = []
            setConversations(chats)
            setRequests(requests)
            setCreateConversationDialog(false)
        } catch (err) {
            setError('Could not start new chat')
        } finally {
            setLoading(false)
        }
    }

    const users = Array.isArray(conversations)
        ? conversations.map(({ messages, ...user }) => user)
        : []
    return (
        <>
            <div className="w-full h-full bg-white border  rounded-xl shadow-lg overflow-hidden">
                <section className='flex h-full w-full'>
                    <ChatSidebar
                        search={search}
                        setSearch={setSearch}
                        filterType={filterType}
                        setFilterType={setFilterType}
                        loading={loading}
                        error={error}
                        filteredRequestsList={filteredRequestsList}
                        filteredChatList={filteredChatList}
                        selectedUser={selectedUser}
                        currentUserId={currentUserId}
                        handleSelectChat={handleSelectChat}
                        handleSelectRequest={handleSelectRequest}
                        handleAcceptRequest={handleAcceptRequest}
                        handleRejectRequest={handleRejectRequest}
                        conversations={conversationsWithMetadata}
                        requests={requests}
                        firebaseConnected={firebaseConnected}
                        formatChatListTime={formatChatListTime}
                    />

                    <ChatMainArea
                        selectedUser={selectedUser}
                        mobileSelectedUser={mobileSelectedUser}
                        setMobileSelectedUser={setMobileSelectedUser}
                        messages={messages}
                        currentUserId={currentUserId}
                        messageInput={messageInput}
                        setMessageInput={setMessageInput}
                        sending={sending}
                        handleSendMessage={handleSendMessage}
                        loading={loading}
                        handleAcceptRequest={handleAcceptRequest}
                        handleRejectRequest={handleRejectRequest}
                        formatMessageTime={formatMessageTime}
                        getDateString={getDateString}
                        groupMessagesByDate={groupMessagesByDate}
                    />

                    <ChatInfoPanel selectedUser={selectedUser} />
                </section>

                {createConversationDialogOpened && (
                    <NewChat users={users} onOpenChange={setCreateConversationDialog} open={createConversationDialogOpened} onNewChat={handleNewChat} />
                )}
            </div>
        </>
    )
}

export default Chat;