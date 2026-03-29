import { useEffect, useState, useContext, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

import Swal from "sweetalert2";
import {
    collection,
    doc,
    setDoc,
    getDoc,
    serverTimestamp,
    addDoc,
    updateDoc
} from "firebase/firestore";
import { authContext } from "../../all-contextApi/auth-context/AuthProviderFirebase";
import { db } from "../../../firebase.config";

// Permanent Watermarked Image Component (Canvas-based for downloadable watermark)
const PermanentWatermarkedImage = ({ src, alt, className, onClick }) => {
    const canvasRef = useRef(null);
    const [watermarkedSrc, setWatermarkedSrc] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (!src) {
            setWatermarkedSrc(null);
            setLoading(false);
            return;
        }

        const createWatermarkedImage = async () => {
            try {
                const img = new Image();
                img.crossOrigin = "anonymous";

                img.onload = () => {
                    try {
                        const canvas = document.createElement('canvas');
                        const ctx = canvas.getContext('2d');

                        // Set canvas dimensions
                        canvas.width = img.width;
                        canvas.height = img.height;

                        // Draw original image
                        ctx.drawImage(img, 0, 0, img.width, img.height);

                        // Watermark settings - Lighter and more subtle
                        const fontSize = Math.max(img.width * 0.03, 24); // Slightly smaller
                        ctx.font = `500 ${fontSize}px Arial`; // Less bold
                        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'; // More transparent
                        ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)'; // Lighter stroke
                        ctx.lineWidth = 1; // Thinner stroke
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'middle';

                        const watermarkText = "zylowhub.com";
                        const centerX = img.width / 2;
                        const centerY = img.height / 2;

                        // Add subtle background for better visibility but lighter
                        const textMetrics = ctx.measureText(watermarkText);
                        const textWidth = textMetrics.width;
                        const textHeight = fontSize;

                        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'; // More transparent background
                        ctx.fillRect(
                            centerX - textWidth / 2 - 15,
                            centerY - textHeight / 2 - 8,
                            textWidth + 30,
                            textHeight + 16
                        );

                        // Draw watermark text with lighter appearance
                        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'; // More transparent text
                        ctx.fillText(watermarkText, centerX, centerY);
                        ctx.strokeText(watermarkText, centerX, centerY);

                        // Convert to data URL
                        const watermarkedDataURL = canvas.toDataURL('image/jpeg', 0.9); // Better quality
                        setWatermarkedSrc(watermarkedDataURL);
                        setLoading(false);
                        setError(false);
                    } catch (canvasError) {
                        console.error("Canvas error:", canvasError);
                        setWatermarkedSrc(src);
                        setLoading(false);
                        setError(true);
                    }
                };

                img.onerror = () => {
                    console.error("Failed to load image for watermarking:", src);
                    setWatermarkedSrc(src);
                    setLoading(false);
                    setError(true);
                };

                img.src = src;

                // Fallback timeout
                setTimeout(() => {
                    if (loading) {
                        setWatermarkedSrc(src);
                        setLoading(false);
                        setError(true);
                    }
                }, 10000);

            } catch (error) {
                console.error("Error in watermark creation:", error);
                setWatermarkedSrc(src);
                setLoading(false);
                setError(true);
            }
        };

        createWatermarkedImage();
    }, [src, loading]);

    if (loading) {
        return (
            <div className={`${className} bg-gray-200 animate-pulse flex items-center justify-center rounded-lg`}>
                <div className="text-gray-500">Preparing image...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className={`${className} relative overflow-hidden`} onClick={onClick}>
                <img
                    src={src}
                    alt={alt}
                    className="w-full h-full object-cover"
                />
                {/* Fallback CSS watermark - Lighter version */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="bg-black bg-opacity-40 px-3 py-2 rounded-lg">
                        <span className="text-white font-medium text-sm md:text-base lg:text-lg opacity-90">
                            zylowhub.com
                        </span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <>
            <canvas ref={canvasRef} style={{ display: 'none' }} />
            <img
                src={watermarkedSrc}
                alt={alt}
                className={className}
                onClick={onClick}
                onError={(e) => {
                    console.error("Watermarked image failed, using original");
                    e.target.src = src;
                }}
            />
        </>
    );
};

// Use PermanentWatermarkedImage for downloadable watermark
const WatermarkedImage = PermanentWatermarkedImage;

const SellProductDetailsPage = () => {
    const { user } = useContext(authContext);
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeImage, setActiveImage] = useState(0);
    const [chatLoading, setChatLoading] = useState(false);

    // Gallery modal states
    const [selectedImageIndex, setSelectedImageIndex] = useState(null);
    const [isGalleryOpen, setIsGalleryOpen] = useState(false);

    useEffect(() => {
        if (id) {
            fetchProductDetails();
        }
    }, [id]);

    // Handle keyboard navigation for gallery
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!isGalleryOpen) return;

            if (e.key === 'Escape') {
                closeGallery();
            } else if (e.key === 'ArrowRight') {
                nextImage();
            } else if (e.key === 'ArrowLeft') {
                prevImage();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isGalleryOpen, selectedImageIndex]);

    const fetchProductDetails = async () => {
        try {
            setLoading(true);
            setError("");

            const res = await axios.get(
                `https://zilloway-server-with-ver.vercel.app/api/slider-sell-post/${id}`
            );

            if (res.data && res.data.success) {
                setProduct(res.data.data);
            } else {
                setError("Product not found");
            }
        } catch (error) {
            console.error("Error fetching product details:", error);
            if (error.response) {
                console.error("Error response:", error.response.data);
                setError(`Error: ${error.response.status} - ${error.response.data?.message || 'Unknown error'}`);
            } else if (error.request) {
                setError("No response from server. Please check if backend is running.");
            } else {
                setError("Failed to load product details");
            }
        } finally {
            setLoading(false);
        }
    };

    // Gallery Functions
    const openGallery = (index) => {
        setSelectedImageIndex(index);
        setIsGalleryOpen(true);
    };

    const closeGallery = () => {
        setIsGalleryOpen(false);
        setSelectedImageIndex(null);
    };

    const nextImage = () => {
        if (selectedImageIndex < (product?.images?.length || 0) - 1) {
            setSelectedImageIndex(selectedImageIndex + 1);
        }
    };

    const prevImage = () => {
        if (selectedImageIndex > 0) {
            setSelectedImageIndex(selectedImageIndex - 1);
        }
    };

    // Chat Function - UPDATED VERSION WITH EMAIL NOTIFICATION AND LEAD STORAGE
    const startChat = async () => {
        if (!user) {
            Swal.fire({
                icon: "warning",
                title: "Login Required",
                text: "You need to login first to start a chat.",
                confirmButtonText: "Login",
                confirmButtonColor: "#3B82F6",
                showCancelButton: true,
                cancelButtonText: "Cancel",
                cancelButtonColor: "#EF4444",
            }).then((result) => {
                if (result.isConfirmed) {
                    navigate("/sign-in");
                }
            });
            return;
        }

        setChatLoading(true);
        try {
            // Generate unique chat ID between visitor and product owner WITH product ID
            const visitorId = user.uid;

            // FIX: Check if product data is available and has necessary fields
            if (!product) {
                throw new Error("Product data not loaded");
            }

            // FIX: Use fallback values for owner information
            const ownerId = product.userId || product.email || "unknown_owner";
            const ownerName = product.listedBy || "Seller";
            const ownerEmail = product.email || "no-email@example.com";

            // Include product ID in chat ID to make it unique for each product
            const generatedChatId = [visitorId, ownerId, id].sort().join('_');

            const chatRef = doc(db, "chats", generatedChatId);
            const chatDoc = await getDoc(chatRef);


            if (!chatDoc.exists()) {

                // FIX: Create new chat with validated data
                const chatData = {
                    participants: [visitorId, ownerId],
                    participantInfo: {
                        [visitorId]: {
                            name: user.displayName || user.email || "Visitor",
                            email: user.email || "no-email@example.com",
                            photoURL: user.photoURL || null
                        },
                        [ownerId]: {
                            name: ownerName,
                            email: ownerEmail,
                            photoURL: null
                        }
                    },
                    postId: id,
                    postTitle: product.productName || "Unknown Product",
                    postImage: product.images?.[0]?.url || null,
                    postType: "sell",
                    lastMessage: "",
                    lastMessageTime: serverTimestamp(),
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp()
                };

                // FIX: Validate chat data before saving
                Object.keys(chatData.participantInfo).forEach(key => {
                    const participant = chatData.participantInfo[key];
                    if (!participant.name || !participant.email) {
                        console.warn(`Invalid participant data for ${key}:`, participant);
                        // Set fallback values
                        participant.name = participant.name || "Unknown User";
                        participant.email = participant.email || "unknown@example.com";
                    }
                });

                await setDoc(chatRef, chatData);

                // Create first message
                const firstMessageText = `Hello! I'm interested in your product "${product.productName || "this product"}"`;
                const messagesRef = collection(db, "chats", generatedChatId, "messages");
                await addDoc(messagesRef, {
                    senderId: visitorId,
                    senderName: user.displayName || user.email || "Visitor",
                    text: firstMessageText,
                    timestamp: serverTimestamp(),
                    type: "text"
                });

                // Update last message
                await updateDoc(chatRef, {
                    lastMessage: firstMessageText,
                    lastMessageTime: serverTimestamp()
                });

                // Create notification for product owner (only if we have a valid ownerId)
                if (ownerId && ownerId !== "unknown_owner") {
                    await createNotification(ownerId, generatedChatId);
                }


                // ✅ SEND EMAIL NOTIFICATION TO PRODUCT OWNER (only for new chats)
                if (ownerEmail && ownerEmail !== "no-email@example.com") {
                    try {
                        await axios.post('https://zilloway-server-with-ver.vercel.app/api/send-lead-for-sell-for-owner/send-chat-notification', {
                            ownerEmail: ownerEmail,
                            ownerName: ownerName,
                            visitorName: user.displayName || user.email || "A buyer",
                            visitorEmail: user.email || null,
                            productName: product.productName || "Your product",
                            productPrice: product.price || null,
                            productImage: product.images?.[0]?.url || null,
                            chatUrl: `https://zylowhub.com/inbox?openChat=${generatedChatId}`
                        });
                    } catch (emailError) {
                        console.error('❌ Failed to send email notification:', emailError);
                        // Don't throw error - email failure shouldn't block chat creation
                    }
                }

                // ✅ STORE CHAT LEAD IN MONGODB (only for new chats)
                try {
                    await axios.post('https://zilloway-server-with-ver.vercel.app/api/get-sell-lead-for-admin/store-sell-lead', {
                        postId: id,
                        postTitle: product.productName || "Unknown Product",
                        postPrice: product.price || null,
                        postImage: product.images?.[0]?.url || null,
                        postUrl: `https://zylowhub.com/sell-product/${id}`,
                        ownerEmail: ownerEmail,
                        ownerName: ownerName,
                        visitorEmail: user.email || "no-email@example.com",
                        visitorName: user.displayName || user.email || "Visitor",
                        visitorId: visitorId,
                        firstMessage: firstMessageText,
                        chatId: generatedChatId,
                        createdAt: new Date().toISOString()
                    });
                } catch (leadError) {
                    console.error('❌ Failed to save sell post lead:', leadError);
                    // Don't throw error - lead storage failure shouldn't block chat creation
                }

            }

            // Always navigate to inbox with auto-open parameter
            navigate(`/inbox?openChat=${generatedChatId}`);

        } catch (error) {
            console.error("Error starting chat:", error);
            Swal.fire({
                icon: "error",
                title: "Chat Error",
                text: "Failed to start chat. Please try again.",
                confirmButtonText: "OK",
                confirmButtonColor: "#EF4444",
            });
        } finally {
            setChatLoading(false);
        }
    };

    const createNotification = async (userId, chatId) => {
        try {
            const notificationRef = doc(collection(db, "notifications"));
            await setDoc(notificationRef, {
                userId: userId,
                type: "new_chat",
                title: "New Chat Message",
                message: `${user.displayName || user.email} started a chat about your product`,
                chatId: chatId,
                postId: id,
                isRead: false,
                createdAt: serverTimestamp()
            });
        } catch (error) {
            console.error("Error creating notification:", error);
        }
    };

    const formatPhoneNumber = (phoneNumber) => {
        if (!phoneNumber) return "";
        const visibleDigits = phoneNumber.slice(0, 4);
        const hiddenPart = phoneNumber.slice(4).replace(/./g, "•");
        return visibleDigits + hiddenPart;
    };

    // Handle call button click
    const handleCallSeller = () => {
        if (product.phoneNumber && !product.hideNumber) {
            window.open(`tel:${product.phoneNumber}`, '_self');
        }
    };

    // Format description with line breaks
    const formatDescription = (description) => {
        if (!description) return "No detailed description provided for this product.";

        // Replace newlines with line breaks and preserve multiple spaces
        return description.split('\n').map((line, index) => (
            <div key={index} className="mb-2">
                {line || <br />}
            </div>
        ));
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600 text-lg">Loading product details...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="text-center max-w-md">
                    <div className="text-red-500 text-6xl mb-4">⚠️</div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">Product Not Found</h2>
                    <p className="text-gray-600 mb-6">{error}</p>
                    <button
                        onClick={() => navigate("/sell-products")}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors duration-200"
                    >
                        Browse All Products
                    </button>
                </div>
            </div>
        );
    }

    if (!product) {
        return null;
    }


    return (
        <div className="min-h-screen bg-linear-to-r from-gray-50 to-blue-50 py-8">
            {/* Image Gallery Modal */}
            {isGalleryOpen && selectedImageIndex !== null && (
                <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center">
                    <button
                        onClick={closeGallery}
                        className="absolute top-4 right-4 text-white hover:text-gray-300 z-10 bg-black bg-opacity-50 rounded-full p-2"
                    >
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>

                    {selectedImageIndex > 0 && (
                        <button
                            onClick={prevImage}
                            className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 z-10 bg-black bg-opacity-50 rounded-full p-3"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                    )}

                    {selectedImageIndex < (product.images?.length || 0) - 1 && (
                        <button
                            onClick={nextImage}
                            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 z-10 bg-black bg-opacity-50 rounded-full p-3"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    )}

                    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-white bg-black bg-opacity-50 rounded-full px-4 py-2">
                        {selectedImageIndex + 1} / {product.images?.length || 0}
                    </div>

                    <div className="max-w-4xl max-h-full mx-4">
                        <WatermarkedImage
                            src={product.images?.[selectedImageIndex]?.url}
                            alt={`Product image ${selectedImageIndex + 1}`}
                            className="w-full h-full object-contain max-h-[90vh] rounded-lg"
                        />
                    </div>

                    <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 flex space-x-2 overflow-x-auto max-w-4xl">
                        {product.images?.map((image, index) => (
                            <WatermarkedImage
                                key={index}
                                src={image.url}
                                alt={`Thumbnail ${index + 1}`}
                                className={`w-16 h-16 object-cover rounded cursor-pointer border-2 ${index === selectedImageIndex ? 'border-blue-500' : 'border-transparent'
                                    } hover:border-white`}
                                onClick={() => setSelectedImageIndex(index)}
                            />
                        ))}
                    </div>
                </div>
            )}

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header Section */}
                <div className="">
                    <button
                        onClick={() => navigate(-1)}
                        className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium transition-colors duration-200  group"
                    >
                        <svg className="w-5 h-5 mr-2 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Back to Products
                    </button>
                </div>

                {/* Main Product Card */}
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 p-8">
                        {/* Image Gallery Section */}
                        <div className="space-y-6">
                            {/* Main Image */}
                            <div
                                className="relative rounded-xl overflow-hidden bg-gray-100 cursor-pointer"
                                onClick={() => openGallery(activeImage)}
                            >
                                <WatermarkedImage
                                    src={product.images?.[activeImage]?.url || "/api/placeholder/600/600"}
                                    alt={product.productName}
                                    className="w-full h-80 lg:h-96 object-cover transition-opacity duration-300"
                                />
                                {product.negotiable && (
                                    <div className="absolute top-4 left-4">
                                        <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-semibold shadow-lg">
                                            Negotiable
                                        </span>
                                    </div>
                                )}
                                {/* Zoom overlay effect */}
                                <div className="absolute inset-0 bg-opacity-0 hover:bg-opacity-10 transition-all duration-300 flex items-center justify-center">
                                    <div className="bg-white bg-opacity-80 rounded-full p-3 transform scale-0 hover:scale-100 transition-transform duration-300">
                                        <svg className="w-8 h-8 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3-3H7" />
                                        </svg>
                                    </div>
                                </div>
                            </div>

                            {/* Thumbnail Gallery */}
                            {product.images && product.images.length > 1 && (
                                <div className="flex space-x-3 overflow-x-auto pb-2">
                                    {product.images.map((image, index) => (
                                        <button
                                            key={index}
                                            onClick={() => setActiveImage(index)}
                                            className={`shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 ${activeImage === index
                                                ? "border-blue-500 ring-2 ring-blue-200"
                                                : "border-gray-200 hover:border-gray-300"
                                                }`}
                                        >
                                            <WatermarkedImage
                                                src={image.url}
                                                alt={`${product.productName} view ${index + 1}`}
                                                className="w-full h-full object-cover"
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Product Description - FIXED LINE BREAKS */}
                            <div className="bg-gray-50 rounded-xl p-6">
                                <h3 className="text-xl font-semibold text-gray-900 mb-3 flex items-center">
                                    <span className="mr-2">📝</span>
                                    Product Description
                                </h3>
                                <div className="text-gray-700 leading-relaxed text-lg whitespace-pre-line description-text">
                                    {formatDescription(product.description)}
                                </div>
                            </div>
                        </div>

                        {/* Product Information Section */}
                        <div className="space-y-8">
                            <div className="space-y-6">
                                {/* Product Title and Price */}
                                <div className="border-b border-gray-200 pb-6">
                                    <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-3 capitalize">
                                        {product.productName}
                                    </h1>
                                    <div className="flex items-center justify-between">
                                        <span className="text-3xl font-bold text-blue-600">
                                            ${product.price}
                                        </span>
                                        <div className="flex items-center space-x-2">
                                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${product.condition === 'excellent'
                                                ? 'bg-green-100 text-green-800'
                                                : product.condition === 'good'
                                                    ? 'bg-blue-100 text-blue-800'
                                                    : 'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                {product.condition?.charAt(0).toUpperCase() + product.condition?.slice(1)} Condition
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Product Specifications */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-blue-50 rounded-xl p-4">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                                <span className="text-blue-600 font-semibold text-sm">🏷️</span>
                                            </div>
                                            <div>
                                                <p className="text-sm text-blue-600 font-medium">Category</p>
                                                <p className="text-lg font-semibold text-gray-900 capitalize">{product.category}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-green-50 rounded-xl p-4">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                                <span className="text-green-600 font-semibold text-sm">🏢</span>
                                            </div>
                                            <div>
                                                <p className="text-sm text-green-600 font-medium">Brand</p>
                                                <p className="text-lg font-semibold text-gray-900 capitalize">{product.brand || "Not specified"}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Contact and Action Section - FIXED: No gap between sections */}
                            <div className="space-y-6 mt-0">
                                {/* Contact Information */}
                                <div className="bg-linear-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
                                    <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                                        <span className="mr-2">📞</span>
                                        Contact Seller
                                    </h3>
                                    {product.phoneNumber && (
                                        <div className="flex items-center justify-between bg-white rounded-lg p-4 border border-gray-200">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                                                    <span className="text-blue-600 text-xl">📱</span>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-gray-600">Phone Number</p>
                                                    <p className="text-xl font-bold text-gray-900 font-mono">
                                                        {product.hideNumber
                                                            ? formatPhoneNumber(product.phoneNumber)
                                                            : product.phoneNumber}
                                                    </p>
                                                </div>
                                            </div>
                                            {!product.hideNumber ? (
                                                <button
                                                    onClick={handleCallSeller}
                                                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200"
                                                >
                                                    Call Now
                                                </button>
                                            ) : (
                                                <div className="bg-gray-100 text-gray-600 px-4 py-2 rounded-lg font-medium">
                                                    Number Hidden
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    <div className="mt-4 flex items-center text-sm text-gray-600">
                                        <span className="mr-2">👤</span>
                                        Listed by: <span className="font-semibold text-gray-900 ml-1">{product.listedBy || "Private Seller"}</span>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {/* Chat with Seller Button - FIXED */}
                                    <button
                                        onClick={startChat}
                                        disabled={chatLoading || !product}
                                        className="bg-purple-600 hover:bg-purple-700 text-white py-4 px-6 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {chatLoading ? (
                                            <>
                                                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                Starting Chat...
                                            </>
                                        ) : (
                                            <>
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                                </svg>
                                                <span>Chat with Seller</span>
                                            </>
                                        )}
                                    </button>

                                    <button className="bg-white hover:bg-gray-50 text-gray-800 py-4 px-6 rounded-xl font-semibold text-lg border-2 border-gray-300 transition-all duration-200 shadow-lg flex items-center justify-center space-x-2">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                        </svg>
                                        <span>Save Product</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Additional Product Details */}
                <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Listing Information */}
                    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                            <span className="mr-2">📅</span>
                            Listing Information
                        </h3>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                <span className="text-gray-600">Listed Date</span>
                                <span className="font-semibold text-gray-900">
                                    {new Date(product.createdAt).toLocaleDateString('en-US', {
                                        year: 'numeric',
                                        month: 'short',
                                        day: 'numeric'
                                    })}
                                </span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                <span className="text-gray-600">Price Type</span>
                                <span className="font-semibold text-gray-900">
                                    {product.negotiable ? "Negotiable" : "Fixed Price"}
                                </span>
                            </div>
                            <div className="flex justify-between items-center py-2">
                                <span className="text-gray-600">Status</span>
                                <span className="font-semibold text-green-600 bg-green-50 px-3 py-1 rounded-full text-sm">
                                    Available
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Seller Information */}
                    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                            <span className="mr-2">👤</span>
                            Seller Info
                        </h3>
                        <div className="space-y-4">
                            <div className="flex items-center space-x-3">
                                <div className="w-12 h-12 bg-linear-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                                    {product.listedBy?.charAt(0) || "S"}
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-900">{product.listedBy || "Private Seller"}</p>
                                    <p className="text-sm text-gray-600">Verified Seller</p>
                                </div>
                            </div>
                            <button className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 py-3 rounded-lg font-medium transition-colors duration-200">
                                View Seller Profile
                            </button>
                        </div>
                    </div>

                    {/* Safety Tips */}
                    <div className="bg-yellow-50 rounded-2xl shadow-lg p-6 border border-yellow-200">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                            <span className="mr-2">🛡️</span>
                            Safety Tips
                        </h3>
                        <ul className="space-y-2 text-sm text-gray-700">
                            <li className="flex items-start">
                                <span className="text-yellow-600 mr-2">•</span>
                                Meet in a public place
                            </li>
                            <li className="flex items-start">
                                <span className="text-yellow-600 mr-2">•</span>
                                Check the product thoroughly
                            </li>
                            <li className="flex items-start">
                                <span className="text-yellow-600 mr-2">•</span>
                                Don't pay in advance
                            </li>
                            <li className="flex items-start">
                                <span className="text-yellow-600 mr-2">•</span>
                                Trust your instincts
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Add CSS for line breaks */}
            <style jsx>{`
                .description-text {
                    white-space: pre-line;
                    word-wrap: break-word;
                    line-height: 1.6;
                }
                .description-text div {
                    margin-bottom: 0.5rem;
                }
                .description-text div:last-child {
                    margin-bottom: 0;
                }
            `}</style>
        </div>
    );
};

export default SellProductDetailsPage;