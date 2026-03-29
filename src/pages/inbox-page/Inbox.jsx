import { useContext, useEffect, useState, useRef } from "react";
import {
    collection,
    doc,
    onSnapshot,
    query,
    where,
    orderBy,
    updateDoc,
    serverTimestamp,
    addDoc
} from "firebase/firestore";
import Swal from "sweetalert2";
import { authContext } from "../../all-contextApi/auth-context/AuthProviderFirebase";
import { db } from "../../../firebase.config";
import { useLocation } from "react-router-dom";
import PageHead from "../PageHead";

const Inbox = () => {
    const { user } = useContext(authContext);
    const location = useLocation();
    const messagesEndRef = useRef(null);

    const [chats, setChats] = useState([]);
    const [selectedChat, setSelectedChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [autoOpenChatId, setAutoOpenChatId] = useState(null);
    const [isMobileView, setIsMobileView] = useState(false);
    const [showChatList, setShowChatList] = useState(true);
    const [showChatArea, setShowChatArea] = useState(false);

    // Check screen size for responsive behavior
    useEffect(() => {
        const checkScreenSize = () => {
            const mobile = window.innerWidth < 768;
            setIsMobileView(mobile);

            if (mobile) {
                setShowChatList(!showChatArea);
            } else {
                setShowChatList(true);
                setShowChatArea(true);
            }
        };

        checkScreenSize();
        window.addEventListener('resize', checkScreenSize);

        return () => window.removeEventListener('resize', checkScreenSize);
    }, [showChatArea]);

    // Handle mobile navigation
    const handleSelectChat = (chat) => {
        setSelectedChat(chat);
        if (isMobileView) {
            setShowChatList(false);
            setShowChatArea(true);
        }
    };

    const handleBackToChatList = () => {
        if (isMobileView) {
            setShowChatList(true);
            setShowChatArea(false);
        }
    };

    // Check URL parameters for auto-opening chat
    useEffect(() => {
        const urlParams = new URLSearchParams(location.search);
        const openChatId = urlParams.get('openChat');

        if (openChatId) {
            setAutoOpenChatId(openChatId);
            // Clean URL without reload
            const newUrl = `${window.location.pathname}`;
            window.history.replaceState({}, document.title, newUrl);
        }
    }, [location]);

    // Fetch user's chats
    useEffect(() => {
        if (!user) return;

        const fetchChats = async () => {
            try {

                const chatsQuery = query(
                    collection(db, "chats"),
                    where("participants", "array-contains", user.uid)
                );

                const unsubscribe = onSnapshot(chatsQuery, (snapshot) => {
                    const chatsData = snapshot.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data()
                    }));

                    // Client-side sorting by last message time or creation time
                    const sortedChats = chatsData.sort((a, b) => {
                        const timeA = a.lastMessageTime?.toDate()?.getTime() || a.createdAt?.toDate()?.getTime() || 0;
                        const timeB = b.lastMessageTime?.toDate()?.getTime() || b.createdAt?.toDate()?.getTime() || 0;
                        return timeB - timeA;
                    });

                    setChats(sortedChats);
                    setLoading(false);

                    // Enhanced auto-open logic
                    autoOpenChat(sortedChats);
                });

                return () => unsubscribe();
            } catch (error) {
                console.error("Error fetching chats:", error);
                setLoading(false);
            }
        };

        const autoOpenChat = (chatsList) => {

            // Priority 1: Open chat from URL parameter
            if (autoOpenChatId) {
                const chatToOpen = chatsList.find(chat => chat.id === autoOpenChatId);
                if (chatToOpen) {
                    handleSelectChat(chatToOpen);
                    setAutoOpenChatId(null); // Reset after successful opening
                    return;
                } else {
                    // If target chat not found, show error
                    Swal.fire({
                        icon: "error",
                        title: "Chat Not Found",
                        text: "The requested chat could not be found. It may have been deleted.",
                        confirmButtonText: "OK",
                        confirmButtonColor: "#EF4444",
                    });
                }
            }

            // Priority 2: If no chat is selected and we have chats, select the first one
            if (!selectedChat && chatsList.length > 0) {
                handleSelectChat(chatsList[0]);
            }

            // Priority 3: If selected chat is no longer in list, select first available
            if (selectedChat && !chatsList.find(chat => chat.id === selectedChat.id)) {
                handleSelectChat(chatsList[0] || null);
            }
        };

        fetchChats();
    }, [user, autoOpenChatId, selectedChat]);

    // Auto-open newest chat when chats array changes and no specific chat is targeted
    useEffect(() => {
        if (chats.length > 0 && !selectedChat && !autoOpenChatId) {
            handleSelectChat(chats[0]);
        }
    }, [chats, selectedChat, autoOpenChatId]);

    // Fetch messages for selected chat
    useEffect(() => {
        if (!selectedChat) return;

        const messagesRef = collection(db, "chats", selectedChat.id, "messages");
        const messagesQuery = query(messagesRef, orderBy("timestamp", "asc"));

        const unsubscribe = onSnapshot(messagesQuery, (snapshot) => {
            const messagesData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setMessages(messagesData);

            // Mark messages as read
            markMessagesAsRead(messagesData);
        });

        return () => unsubscribe();
    }, [selectedChat]);

    // Auto-scroll to bottom when messages update
    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    // Mark messages as read
    const markMessagesAsRead = async (messagesData = messages) => {
        if (!selectedChat || !user) return;

        try {
            const unreadMessages = messagesData.filter(
                msg => msg.senderId !== user.uid && !msg.isRead
            );

            for (const message of unreadMessages) {
                const messageRef = doc(db, "chats", selectedChat.id, "messages", message.id);
                await updateDoc(messageRef, {
                    isRead: true,
                    readAt: serverTimestamp()
                });
            }
        } catch (error) {
            console.error("Error marking messages as read:", error);
        }
    };

    // Send message
    const sendMessage = async () => {
        if (!newMessage.trim() || !selectedChat || !user) return;

        try {
            const messagesRef = collection(db, "chats", selectedChat.id, "messages");
            await addDoc(messagesRef, {
                senderId: user.uid,
                senderName: user.displayName || user.email,
                text: newMessage.trim(),
                timestamp: serverTimestamp(),
                type: "text",
                isRead: false
            });

            // Update last message in chat
            const chatRef = doc(db, "chats", selectedChat.id);
            await updateDoc(chatRef, {
                lastMessage: newMessage.trim(),
                lastMessageTime: serverTimestamp(),
                updatedAt: serverTimestamp()
            });

            setNewMessage("");
            scrollToBottom();
        } catch (error) {
            console.error("Error sending message:", error);
            Swal.fire({
                icon: "error",
                title: "Send Failed",
                text: "Failed to send message. Please try again.",
                confirmButtonText: "OK",
            });
        }
    };

    // Format timestamp
    const formatTime = (timestamp) => {
        if (!timestamp) return "";
        try {
            const date = timestamp.toDate();
            const now = new Date();
            const diff = now.getTime() - date.getTime();
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));

            if (days === 0) {
                return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            } else if (days === 1) {
                return 'Yesterday';
            } else if (days < 7) {
                return date.toLocaleDateString([], { weekday: 'short' });
            } else {
                return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
            }
        } catch (error) {
            console.log(error);
            return "";
        }
    };

    // Get other participant info
    const getOtherParticipant = (chat) => {
        if (!user || !chat.participantInfo) return { name: 'Unknown User' };

        const otherParticipantId = chat.participants.find(pid => pid !== user.uid);
        return chat.participantInfo[otherParticipantId] || { name: 'Unknown User' };
    };

    // Get unread message count for a chat
    const getUnreadCount = (chat) => {
        if (!selectedChat || selectedChat.id !== chat.id) {
            return 0;
        }
        return messages.filter(msg => msg.senderId !== user.uid && !msg.isRead).length;
    };

    // Handle key press for sending message
    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    // View property/product details
    const viewPropertyDetails = (chat) => {
        if (chat.postId) {
            if (chat.postType === "sell") {
                window.open(`/sell-product/${chat.postId}`, '_blank');
            } else {
                // Default to rent route
                window.open(`/rent/${chat.postId}`, '_blank');
            }
        }
    };

    // Get post type label for display
    const getPostTypeLabel = (chat) => {
        return chat.postType === "sell" ? "Product" : "Property";
    };

    // Get participant role label
    const getParticipantRole = (chat) => {
        return chat.postType === "sell" ? "Product Owner" : "Property Owner";
    };

    // Filter chats based on search term
    const filteredChats = chats.filter(chat => {
        const otherParticipant = getOtherParticipant(chat);
        const searchLower = searchTerm.toLowerCase();

        return (
            otherParticipant.name.toLowerCase().includes(searchLower) ||
            chat.postTitle.toLowerCase().includes(searchLower) ||
            (chat.lastMessage && chat.lastMessage.toLowerCase().includes(searchLower))
        );
    });

    if (!user) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Please Login</h2>
                    <p className="text-gray-600">You need to be logged in to view your inbox.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <PageHead
                title="zylowhub | Inbox"
            />

            {/* Mobile Header */}
            {isMobileView && showChatArea && selectedChat && (
                <div className="sticky top-0 z-10 bg-white border-b border-gray-200 p-4 flex items-center md:hidden">
                    <button
                        onClick={handleBackToChatList}
                        className="mr-3 text-gray-600 hover:text-gray-900"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                            <span className="text-white font-semibold text-sm">
                                {getOtherParticipant(selectedChat)?.name?.charAt(0) || 'U'}
                            </span>
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900 text-sm truncate max-w-[150px]">
                                {getOtherParticipant(selectedChat)?.name || 'Unknown User'}
                            </h3>
                            <p className="text-xs text-gray-500 truncate max-w-[150px]">
                                {getParticipantRole(selectedChat)}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            <div className="max-w-7xl mx-auto py-4 md:py-8 px-3 sm:px-4 lg:px-8">
                <div className="bg-white rounded-xl md:rounded-2xl shadow-lg overflow-hidden">
                    <div className="flex h-[calc(100vh-140px)] md:h-[700px]">
                        {/* Chat List Sidebar - Mobile/Desktop */}
                        {(showChatList || !isMobileView) && (
                            <div className={`${isMobileView ? 'w-full' : 'w-full md:w-1/3 lg:w-1/3'} border-r border-gray-200 flex flex-col`}>
                                {/* Search Bar */}
                                <div className="p-3 md:p-4 border-b border-gray-200">
                                    <div className="relative">
                                        <input
                                            type="text"
                                            placeholder="Search conversations..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="w-full px-4 py-3 md:py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm md:text-base"
                                        />
                                        <svg
                                            className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                            />
                                        </svg>
                                    </div>
                                </div>

                                {/* Chat List */}
                                <div className="flex-1 overflow-y-auto">
                                    {loading ? (
                                        <div className="flex justify-center items-center h-32">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                                        </div>
                                    ) : filteredChats.length === 0 ? (
                                        <div className="text-center py-8 px-4">
                                            <svg
                                                className="w-16 h-16 mx-auto text-gray-400 mb-4"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={1}
                                                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                                                />
                                            </svg>
                                            {searchTerm ? (
                                                <p className="text-gray-500 text-sm md:text-base">No conversations found</p>
                                            ) : (
                                                <>
                                                    <p className="text-gray-500 text-sm md:text-base">No conversations yet</p>
                                                    <p className="text-xs md:text-sm text-gray-400 mt-1">
                                                        Start a chat from a listing
                                                    </p>
                                                </>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="divide-y divide-gray-100">
                                            {filteredChats.map((chat) => {
                                                const otherParticipant = getOtherParticipant(chat);
                                                const unreadCount = getUnreadCount(chat);
                                                const isActive = selectedChat?.id === chat.id;
                                                const postTypeLabel = getPostTypeLabel(chat);

                                                return (
                                                    <div
                                                        key={chat.id}
                                                        onClick={() => handleSelectChat(chat)}
                                                        className={`p-3 md:p-4 cursor-pointer transition-all duration-200 ${isActive
                                                            ? 'bg-blue-50 border-r-2 border-blue-600'
                                                            : 'hover:bg-gray-50'
                                                            }`}
                                                    >
                                                        <div className="flex items-start space-x-3">
                                                            {/* Property/Product Image */}
                                                            <div className="shrink-0">
                                                                {chat.postImage ? (
                                                                    <img
                                                                        src={chat.postImage}
                                                                        alt={chat.postTitle}
                                                                        className="w-10 h-10 md:w-12 md:h-12 object-cover rounded-lg"
                                                                    />
                                                                ) : (
                                                                    <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                                                                        <span className="text-white font-semibold text-xs md:text-sm">
                                                                            {otherParticipant?.name?.charAt(0) || 'U'}
                                                                        </span>
                                                                    </div>
                                                                )}
                                                            </div>

                                                            {/* Chat Info */}
                                                            <div className="flex-1 min-w-0">
                                                                <div className="flex items-start justify-between">
                                                                    <div className="flex-1">
                                                                        <h3 className="font-semibold text-gray-900 text-xs md:text-sm truncate">
                                                                            {otherParticipant?.name || 'Unknown User'}
                                                                        </h3>
                                                                        <div className="flex items-center space-x-1 md:space-x-2 mt-1">
                                                                            <p className="text-xs text-blue-600 font-medium truncate max-w-[120px] md:max-w-none">
                                                                                {chat.postTitle}
                                                                            </p>
                                                                            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 md:py-1 rounded-full whitespace-nowrap">
                                                                                {postTypeLabel}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                    <div className="flex flex-col items-end space-y-0.5 md:space-y-1 ml-2">
                                                                        <span className="text-xs text-gray-500 whitespace-nowrap">
                                                                            {formatTime(chat.lastMessageTime)}
                                                                        </span>
                                                                        {unreadCount > 0 && (
                                                                            <span className="bg-red-500 text-white text-xs rounded-full px-1.5 md:px-2 py-0.5 md:py-1 min-w-4 md:min-w-5 h-4 md:h-5 flex items-center justify-center">
                                                                                {unreadCount}
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                </div>

                                                                <p className="text-xs md:text-sm text-gray-600 truncate mt-1 md:mt-2">
                                                                    {chat.lastMessage || 'No messages yet'}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Chat Area - Mobile/Desktop */}
                        {(showChatArea || !isMobileView) && selectedChat && (
                            <div className={`${isMobileView ? 'w-full' : 'flex-1'} flex flex-col`}>
                                {/* Chat Header - Desktop only (mobile header is separate) */}
                                {!isMobileView && (
                                    <div className="p-4 border-b border-gray-200">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-600 rounded-full flex items-center justify-center">
                                                    <span className="text-white font-semibold text-sm">
                                                        {getOtherParticipant(selectedChat)?.name?.charAt(0) || 'U'}
                                                    </span>
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold text-gray-900 text-sm md:text-base">
                                                        {getOtherParticipant(selectedChat)?.name || 'Unknown User'}
                                                    </h3>
                                                    <p className="text-xs md:text-sm text-gray-500">
                                                        {getParticipantRole(selectedChat)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Property/Product Card */}
                                        <div
                                            className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200 cursor-pointer hover:bg-blue-100 transition-colors"
                                            onClick={() => viewPropertyDetails(selectedChat)}
                                        >
                                            <div className="flex items-center space-x-3">
                                                {selectedChat.postImage && (
                                                    <img
                                                        src={selectedChat.postImage}
                                                        alt={selectedChat.postTitle}
                                                        className="w-10 h-10 md:w-12 md:h-12 object-cover rounded-lg"
                                                    />
                                                )}
                                                <div className="flex-1">
                                                    <div className="flex items-center space-x-2">
                                                        <h4 className="font-semibold text-gray-900 text-xs md:text-sm">
                                                            {selectedChat.postTitle}
                                                        </h4>
                                                        <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 md:py-1 rounded-full">
                                                            {getPostTypeLabel(selectedChat)}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-gray-600 mt-0.5">
                                                        Click to view {getPostTypeLabel(selectedChat).toLowerCase()} details
                                                    </p>
                                                </div>
                                                <svg className="w-4 h-4 text-blue-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                                </svg>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Mobile Property Card */}
                                {isMobileView && selectedChat && (
                                    <div
                                        className="mt-2 mx-3 p-3 bg-blue-50 rounded-lg border border-blue-200 cursor-pointer hover:bg-blue-100 transition-colors"
                                        onClick={() => viewPropertyDetails(selectedChat)}
                                    >
                                        <div className="flex items-center space-x-2">
                                            {selectedChat.postImage && (
                                                <img
                                                    src={selectedChat.postImage}
                                                    alt={selectedChat.postTitle}
                                                    className="w-10 h-10 object-cover rounded-lg"
                                                />
                                            )}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center space-x-1">
                                                    <h4 className="font-semibold text-gray-900 text-xs truncate">
                                                        {selectedChat.postTitle}
                                                    </h4>
                                                    <span className="text-xs bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded-full shrink-0">
                                                        {getPostTypeLabel(selectedChat)}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-gray-600 truncate">
                                                    Tap to view details
                                                </p>
                                            </div>
                                            <svg className="w-4 h-4 text-blue-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                            </svg>
                                        </div>
                                    </div>
                                )}

                                {/* Messages Area */}
                                <div className="flex-1 overflow-y-auto p-3 md:p-4 space-y-3 md:space-y-4 bg-gray-50">
                                    {messages.length === 0 ? (
                                        <div className="text-center text-gray-500 mt-6 md:mt-10 px-2">
                                            <svg
                                                className="w-12 h-12 md:w-16 md:h-16 mx-auto mb-3 md:mb-4 text-gray-400"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={1}
                                                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                                                />
                                            </svg>
                                            <p className="text-sm md:text-base">No messages yet. Start the conversation!</p>
                                            <p className="text-xs md:text-sm text-gray-400 mt-1 md:mt-2">
                                                You're chatting about: <strong className="truncate">{selectedChat.postTitle}</strong>
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="space-y-3 md:space-y-4">
                                            {/* First message info */}
                                            <div className="text-center px-2">
                                                <div className="inline-block bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded-full">
                                                    Conversation about: <strong>{selectedChat.postTitle}</strong>
                                                </div>
                                            </div>

                                            {messages.map((message) => (
                                                <div
                                                    key={message.id}
                                                    className={`flex ${message.senderId === user.uid ? 'justify-end' : 'justify-start'}`}
                                                >
                                                    <div
                                                        className={`max-w-[80%] md:max-w-xs lg:max-w-md px-3 md:px-4 py-2 rounded-2xl ${message.senderId === user.uid
                                                            ? 'bg-blue-600 text-white rounded-br-none'
                                                            : 'bg-white text-gray-800 rounded-bl-none shadow-sm'
                                                            }`}
                                                    >
                                                        <p className="text-sm wrap-break-words">{message.text}</p>
                                                        <p
                                                            className={`text-xs mt-1 ${message.senderId === user.uid ? 'text-blue-200' : 'text-gray-500'
                                                                }`}
                                                        >
                                                            {formatTime(message.timestamp)}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                            <div ref={messagesEndRef} />
                                        </div>
                                    )}
                                </div>

                                {/* Message Input */}
                                <div className="p-3 md:p-4 border-t border-gray-200 bg-white">
                                    <div className="flex space-x-2">
                                        <input
                                            type="text"
                                            value={newMessage}
                                            onChange={(e) => setNewMessage(e.target.value)}
                                            onKeyPress={handleKeyPress}
                                            placeholder={`Message about ${selectedChat.postTitle}...`}
                                            className="flex-1 px-4 py-3 md:py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm md:text-base"
                                        />
                                        <button
                                            onClick={sendMessage}
                                            disabled={!newMessage.trim()}
                                            className="px-4 md:px-6 py-3 md:py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-1 md:space-x-2"
                                        >
                                            <span className="text-sm md:text-base">Send</span>
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* No Chat Selected - Desktop only */}
                        {!selectedChat && !isMobileView && (
                            <div className="flex-1 hidden md:flex items-center justify-center">
                                <div className="text-center px-4">
                                    <svg
                                        className="w-20 h-20 md:w-24 md:h-24 mx-auto text-gray-400 mb-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={1}
                                            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                                        />
                                    </svg>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                        Select a conversation
                                    </h3>
                                    <p className="text-gray-500 max-w-md">
                                        Choose a chat from the sidebar to start messaging
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Inbox;