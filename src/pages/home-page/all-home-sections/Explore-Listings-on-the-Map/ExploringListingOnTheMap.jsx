import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { FaLocationDot, FaMap, FaSatellite, FaChevronLeft, FaChevronRight } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";

// ✅ Premium Google Maps style red icon
const createCustomIcon = () => {
    return L.divIcon({
        html: `
            <div style="
                position: relative;
                width: 32px;
                height: 42px;
                filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
            ">
                <div style="
                    position: absolute;
                    top: 0;
                    left: 50%;
                    transform: translateX(-50%);
                    width: 22px;
                    height: 22px;
                    background: linear-gradient(135deg, #ea4335, #d33426);
                    border: 3px solid white;
                    border-radius: 50%;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                "></div>
                <div style="
                    position: absolute;
                    top: 19px;
                    left: 50%;
                    transform: translateX(-50%);
                    width: 2px;
                    height: 18px;
                    background: linear-gradient(to bottom, #ea4335, #c62828);
                    border-radius: 1px;
                "></div>
            </div>
        `,
        className: "premium-red-marker",
        iconSize: [32, 42],
        iconAnchor: [16, 42],
        popupAnchor: [0, -42]
    });
};

// ✅ Premium hover icon (blue)
const createHoverIcon = () => {
    return L.divIcon({
        html: `
            <div style="
                position: relative;
                width: 38px;
                height: 48px;
                filter: drop-shadow(0 3px 6px rgba(66, 133, 244, 0.4));
            ">
                <div style="
                    position: absolute;
                    top: 0;
                    left: 50%;
                    transform: translateX(-50%);
                    width: 26px;
                    height: 26px;
                    background: linear-gradient(135deg, #4285f4, #3367d6);
                    border: 3px solid white;
                    border-radius: 50%;
                    box-shadow: 0 3px 12px rgba(66, 133, 244, 0.5);
                    animation: premium-pulse 1.5s ease-in-out infinite;
                "></div>
                <div style="
                    position: absolute;
                    top: 23px;
                    left: 50%;
                    transform: translateX(-50%);
                    width: 3px;
                    height: 20px;
                    background: linear-gradient(to bottom, #4285f4, #3367d6);
                    border-radius: 1.5px;
                "></div>
                <style>
                    @keyframes premium-pulse {
                        0% { 
                            transform: translateX(-50%) scale(1);
                            box-shadow: 0 3px 12px rgba(66, 133, 244, 0.5);
                        }
                        50% { 
                            transform: translateX(-50%) scale(1.15);
                            box-shadow: 0 5px 20px rgba(66, 133, 244, 0.7);
                        }
                        100% { 
                            transform: translateX(-50%) scale(1);
                            box-shadow: 0 3px 12px rgba(66, 133, 244, 0.5);
                        }
                    }
                </style>
            </div>
        `,
        className: "premium-hover-marker",
        iconSize: [38, 48],
        iconAnchor: [19, 48],
        popupAnchor: [0, -48]
    });
};

// ✅ Premium current location icon (green)
const createCurrentLocationIcon = () => {
    return L.divIcon({
        html: `
            <div style="
                position: relative;
                width: 32px;
                height: 32px;
                filter: drop-shadow(0 2px 6px rgba(52, 168, 83, 0.4));
            ">
                <div style="
                    width: 32px;
                    height: 32px;
                    background: linear-gradient(135deg, #34a853, #2e8b47);
                    border: 3px solid white;
                    border-radius: 50%;
                    box-shadow: 0 2px 10px rgba(52, 168, 83, 0.4);
                    animation: premium-pulse-green 2s ease-in-out infinite;
                "></div>
                <div style="
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 8px;
                    height: 8px;
                    background: white;
                    border-radius: 50%;
                "></div>
                <style>
                    @keyframes premium-pulse-green {
                        0% { 
                            box-shadow: 0 0 0 0 rgba(52, 168, 83, 0.7),
                                        0 2px 10px rgba(52, 168, 83, 0.4);
                        }
                        70% { 
                            box-shadow: 0 0 0 12px rgba(52, 168, 83, 0),
                                        0 2px 10px rgba(52, 168, 83, 0.4);
                        }
                        100% { 
                            box-shadow: 0 0 0 0 rgba(52, 168, 83, 0),
                                        0 2px 10px rgba(52, 168, 83, 0.4);
                        }
                    }
                </style>
            </div>
        `,
        className: "premium-current-location-marker",
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -16]
    });
};

const ExploringListingOnTheMap = () => {
    const navigate = useNavigate();
    const [rentPosts, setRentPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [center, setCenter] = useState([23.8103, 90.4125]); // Default: Dhaka
    const [postsWithCoordinates, setPostsWithCoordinates] = useState([]);
    const [hoveredPostIndex, setHoveredPostIndex] = useState(null);
    const [openPopupIndex, setOpenPopupIndex] = useState(null);
    const [userLocation, setUserLocation] = useState(null);
    const [isLocating, setIsLocating] = useState(false);
    const [mapStyle, setMapStyle] = useState("standard");
    const [isSyncing, setIsSyncing] = useState(false);
    const [syncProgress, setSyncProgress] = useState(0);

    // Pagination states
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [pagination, setPagination] = useState({});
    const [displayedPosts, setDisplayedPosts] = useState([]);

    const mapRef = useRef();
    const markerRefs = useRef([]);

    // ✅ REALISTIC Google Maps style configurations - REMOVED hybrid, terrain, dark
    const mapStyles = {
        standard: {
            // Google Maps Roadmap Style
            url: "https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}",
            attribution: '&copy; <a href="https://maps.google.com">Google Maps</a>',
            name: "Google Maps",
            icon: FaMap,
            description: "Classic Google Maps with clear roads and buildings",
            style: {
                backgroundColor: "#f8f9fa",
                borderRadius: "8px"
            }
        },
        satellite: {
            // Google Maps Satellite Style with realistic details
            url: "https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}",
            attribution: '&copy; <a href="https://maps.google.com">Google Maps</a>',
            name: "Satellite View",
            icon: FaSatellite,
            description: "High-resolution satellite imagery with realistic terrain",
            style: {
                backgroundColor: "#1a1a1a",
                borderRadius: "8px"
            }
        }
    };

    // ✅ Fallback coordinates for major cities
    const getFallbackCoordinates = (city) => {
        const fallbackCoordinates = {
            "dhaka": [23.8103, 90.4125],
            "chattogram": [22.3569, 91.7832],
            "khulna": [22.8456, 89.5403],
            "rajshahi": [24.3745, 88.6042],
            "sylhet": [24.8949, 91.8687],
            "new york": [40.7128, -74.0060],
            "london": [51.5074, -0.1278],
            "tokyo": [35.6762, 139.6503],
            "paris": [48.8566, 2.3522],
            "sydney": [-33.8688, 151.2093],
        };

        if (city) {
            const cityKey = city.toLowerCase();
            return fallbackCoordinates[cityKey] || [23.8103, 90.4125];
        }
        return [23.8103, 90.4125]; // Default to Dhaka
    };

    // ✅ Function to get coordinates from address
    const getCoordinatesFromAddress = async (address, post) => {
        try {

            // First try with full address
            let response = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1&accept-language=en`
            );

            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

            let data = await response.json();


            if (data && data.length > 0) {
                const { lat, lon } = data[0];

                return {
                    latitude: parseFloat(lat),
                    longitude: parseFloat(lon)
                };
            }

            // If no results, try with just city and state
            if (post.state?.city && post.state?.state) {
                const simplifiedAddress = `${post.state.city}, ${post.state.state}, ${post.state.country || 'Bangladesh'}`;


                response = await fetch(
                    `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(simplifiedAddress)}&limit=1`
                );

                if (response.ok) {
                    data = await response.json();
                    if (data && data.length > 0) {
                        const { lat, lon } = data[0];
                        return {
                            latitude: parseFloat(lat),
                            longitude: parseFloat(lon)
                        };
                    }
                }
            }

            // Final fallback to city coordinates

            const fallbackCoords = getFallbackCoordinates(post.state?.city, post.state?.state);
            return {
                latitude: fallbackCoords[0],
                longitude: fallbackCoords[1]
            };

        } catch (error) {
            console.error('❌ Error fetching coordinates:', error);
            // Use fallback coordinates
            const fallbackCoords = getFallbackCoordinates(post.state?.city, post.state?.state);
            return {
                latitude: fallbackCoords[0],
                longitude: fallbackCoords[1]
            };
        }
    };

    // ✅ Get user location
    const getUserLocation = () => {
        if (navigator.geolocation) {
            setIsLocating(true);
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const userCoords = [pos.coords.latitude, pos.coords.longitude];
                    setCenter(userCoords);
                    setUserLocation(userCoords);
                    setIsLocating(false);

                    if (mapRef.current) {
                        mapRef.current.flyTo(userCoords, 16, {
                            duration: 1.5
                        });
                    }
                },
                (error) => {
                    ("📍 Location access denied or error:", error);
                    setIsLocating(false);
                    // Don't show alert, just continue with default center
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 60000
                }
            );
        }
    };

    // ✅ Get user location on component mount
    useEffect(() => {
        getUserLocation();
    }, []);

    // ✅ Fetch rent posts with pagination
    useEffect(() => {
        const fetchRentPosts = async () => {
            try {
                setLoading(true);
                setError(null);


                const res = await axios.get(`https://zilloway-server-with-ver.vercel.app/api/rent-post-for-map/with-map-rent-post?page=${currentPage}&limit=6`);



                let postsData = [];
                let paginationData = {};

                // Handle different response structures
                if (res.data?.payload?.users) {
                    postsData = res.data.payload.users;
                    paginationData = res.data.payload.pagination || {};
                } else if (res.data?.payload) {
                    postsData = Array.isArray(res.data.payload) ? res.data.payload : [];
                } else if (res.data?.data) {
                    postsData = Array.isArray(res.data.data) ? res.data.data : [];
                } else if (Array.isArray(res.data)) {
                    postsData = res.data;
                }


                setRentPosts(postsData);
                setDisplayedPosts(postsData);
                setPagination(paginationData);
                setTotalPages(paginationData.totalPages || 1);

                // Auto-sync coordinates for new posts
                if (postsData.length > 0) {
                    setTimeout(() => {
                        syncPostsWithCoordinates();
                    }, 1000);
                }

            } catch (error) {
                console.error("❌ Error fetching rent posts:", error);
                setError("Failed to load rental posts. Please try again later.");

                // Use mock data for testing if API fails
                const mockPosts = [
                    {
                        _id: "1",
                        postingTitle: "Modern Apartment in Gulshan",
                        monthlyRent: 25000,
                        state: {
                            streetAddress: "Road 12, Gulshan 1",
                            city: "Dhaka",
                            state: "Dhaka Division",
                            country: "Bangladesh"
                        },
                        bedrooms: "3",
                        bathrooms: "2",
                        housingType: "apartment",
                        listedBy: "Property Owner",
                        photos: []
                    },
                    {
                        _id: "2",
                        postingTitle: "Luxury Villa in Banani",
                        monthlyRent: 45000,
                        state: {
                            streetAddress: "Road 11, Block C, Banani",
                            city: "Dhaka",
                            state: "Dhaka Division",
                            country: "Bangladesh"
                        },
                        bedrooms: "4",
                        bathrooms: "3",
                        housingType: "villa",
                        listedBy: "Real Estate Agent",
                        photos: []
                    },
                    {
                        _id: "3",
                        postingTitle: "Family Home in Dhanmondi",
                        monthlyRent: 35000,
                        state: {
                            streetAddress: "Road 8/A, Dhanmondi",
                            city: "Dhaka",
                            state: "Dhaka Division",
                            country: "Bangladesh"
                        },
                        bedrooms: "3",
                        bathrooms: "2",
                        housingType: "house",
                        listedBy: "Property Manager",
                        photos: []
                    }
                ];

                setRentPosts(mockPosts);
                setDisplayedPosts(mockPosts);
                setTotalPages(1);

                // Auto-sync mock data
                setTimeout(() => {
                    syncPostsWithCoordinates();
                }, 1000);
            } finally {
                setLoading(false);
            }
        };

        fetchRentPosts();
    }, [currentPage]);

    // ✅ Process posts with coordinates
    const syncPostsWithCoordinates = async () => {
        if (displayedPosts.length === 0) {

            return;
        }

        setIsSyncing(true);
        setSyncProgress(0);

        const processedPosts = [];
        const postsToProcess = displayedPosts;


        for (let i = 0; i < postsToProcess.length; i++) {
            const post = postsToProcess[i];

            // Update progress
            setSyncProgress(Math.round(((i + 1) / postsToProcess.length) * 100));

            try {
                let coordinates = null;
                let fullAddress = "Address not available";

                // Check if post has address data
                if (post.state) {
                    const addressParts = [
                        post.state.streetAddress,
                        post.state.city,
                        post.state.state,
                        post.state.country
                    ].filter(Boolean);

                    fullAddress = addressParts.join(', ');

                    if (post.state.streetAddress && post.state.city) {


                        // Add small delay to avoid rate limiting
                        await new Promise(resolve => setTimeout(resolve, 300));

                        coordinates = await getCoordinatesFromAddress(fullAddress, post);
                    } else {
                        // Use fallback coordinates based on available data
                        const fallbackCoords = getFallbackCoordinates(post.state.city, post.state.state);
                        coordinates = {
                            latitude: fallbackCoords[0],
                            longitude: fallbackCoords[1]
                        };

                    }
                }

                if (coordinates) {
                    processedPosts.push({
                        ...post,
                        coordinates: [coordinates.latitude, coordinates.longitude],
                        fullAddress: fullAddress,
                        hasCoordinates: true
                    });

                }

            } catch (error) {
                console.error(`💥 Error processing post ${i + 1}:`, error);
            }
        }


        setPostsWithCoordinates(processedPosts);
        setIsSyncing(false);
        setSyncProgress(0);

        // Auto-center map to first property
        if (processedPosts.length > 0 && mapRef.current) {
            const firstPost = processedPosts[0];
            mapRef.current.flyTo(firstPost.coordinates, 12, { duration: 1 });
        }
    };

    // ✅ Auto-sync when displayed posts change
    useEffect(() => {
        if (displayedPosts.length > 0 && postsWithCoordinates.length === 0) {
            setTimeout(() => {
                syncPostsWithCoordinates();
            }, 2000);
        }
    }, [displayedPosts]);

    // ✅ Handle mouse enter (hover) on post card
    const handleMouseEnter = (index) => {
        const hoveredPost = displayedPosts[index];
        const matchedIndex = postsWithCoordinates.findIndex(
            (p) => p._id === hoveredPost._id
        );

        if (matchedIndex !== -1) {
            setHoveredPostIndex(matchedIndex);
            setOpenPopupIndex(matchedIndex);

            const post = postsWithCoordinates[matchedIndex];
            if (post?.coordinates && mapRef.current) {
                mapRef.current.flyTo(post.coordinates, 15, { duration: 1 });
                if (markerRefs.current[matchedIndex]) {
                    markerRefs.current[matchedIndex].openPopup();
                }
            }
        }
    };

    // ✅ Handle mouse leave
    const handleMouseLeave = () => {
        setHoveredPostIndex(null);
        setOpenPopupIndex(null);
        if (markerRefs.current) {
            markerRefs.current.forEach(marker => {
                if (marker) marker.closePopup();
            });
        }
    };

    // ✅ Handle popup close
    const handlePopupClose = (index) => {
        if (openPopupIndex === index) {
            setOpenPopupIndex(null);
        }
    };

    // ✅ Handle card click to navigate to details
    const handleCardClick = (postId) => {
        navigate(`/rent/${postId}`);
    };

    // ✅ Handle popup click to navigate to details
    const handlePopupClick = (postId) => {
        navigate(`/rent/${postId}`);
    };

    // ✅ Pagination handlers
    const handleNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(prev => prev + 1);
            setPostsWithCoordinates([]);
        }
    };

    const handlePrevPage = () => {
        if (currentPage > 1) {
            setCurrentPage(prev => prev - 1);
            setPostsWithCoordinates([]);
        }
    };

    const handlePageClick = (page) => {
        setCurrentPage(page);
        setPostsWithCoordinates([]);
    };

    // ✅ Generate pagination numbers
    const getPaginationNumbers = () => {
        const pages = [];
        const maxVisiblePages = 5;

        let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pages.push(i);
        }

        return pages;
    };

    // Loading state
    if (loading) {
        return (
            <div className="flex justify-center items-center h-64 bg-linear-to-r from-gray-50 to-gray-100">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <div className="text-lg font-semibold text-gray-700">Loading premium properties...</div>
                    <p className="text-sm text-gray-500 mt-2">Finding the best rental deals for you</p>
                </div>
            </div>
        );
    }

    // Error state
    if (error && rentPosts.length === 0) {
        return (
            <div className="flex justify-center items-center h-64 bg-linear-to-r from-gray-50 to-gray-100">
                <div className="text-center">
                    <div className="text-4xl mb-4">⚠️</div>
                    <div className="text-lg font-semibold text-red-600">{error}</div>
                    <p className="text-sm text-gray-500 mt-2">Please try again later</p>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full min-h-screen bg-linear-to-r bg-white to-blue-50/30">
            {/* Header */}
            <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/60 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <h1 className="text-2xl font-bold text-gray-800">Premium Property Finder</h1>
                    <p className="text-gray-600 text-sm mt-1">Discover your perfect rental home</p>
                </div>
            </div>

            <div className=" px-2 py-8 bg-white">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-2">
                    {/* Premium Property Cards */}
                    <div className="lg:col-span-1">
                        <div className="h-[610px] rounded-2xl shadow-xl border border-gray-200/60 px-1 py-2 flex flex-col">
                            {/* Header Section */}
                            <div className="flex items-center justify-between mb-6 shrink-0">
                                <div>
                                    <h2 className="text-xl font-bold text-gray-800 bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text ">
                                        Available Properties
                                    </h2>
                                    <p className="text-sm text-gray-500 mt-1">
                                        Showing {displayedPosts.length} of {pagination.totalItems || rentPosts.length} listings
                                    </p>
                                </div>
                                <div className="bg-blue-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
                                    Page {currentPage}
                                </div>
                            </div>

                            {/* Scrollable Content - Now with flex-1 to take remaining space */}
                            <div className="flex-1 overflow-y-auto custom-scrollbar mb-4">
                                {displayedPosts.length === 0 ? (
                                    <div className="text-center py-12">
                                        <div className="text-6xl mb-4">🏠</div>
                                        <h3 className="text-lg font-semibold text-gray-700 mb-2">No properties found</h3>
                                        <p className="text-gray-500 text-sm">Check back later for new listings</p>
                                    </div>
                                ) : (
                                    // ✅ Property Cards Container - Two columns
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-1">
                                        {displayedPosts.map((post, index) => (
                                            <div
                                                key={post._id || index}
                                                className={`group relative bg-white rounded-xl border border-black transition-all duration-500 cursor-pointer overflow-hidden ${hoveredPostIndex === index
                                                    ? 'border-blue-500 shadow-2xl scale-105 ring-2 ring-blue-500/20'
                                                    : 'border-gray-200/80 hover:border-blue-300 hover:shadow-lg'
                                                    }`}
                                                onMouseEnter={() => handleMouseEnter(index)}
                                                onMouseLeave={handleMouseLeave}
                                                onClick={() => handleCardClick(post._id)}
                                            >
                                                {post?.paymentInfo?.amount && (
                                                    <div className="absolute top-3 left-3 z-10 bg-linear-to-r from-amber-400 to-amber-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                                                        PREMIUM
                                                    </div>
                                                )}


                                                {/* Property Image with Gradient Overlay */}
                                                <div className="relative overflow-hidden">
                                                    {post.photos && post.photos.length > 0 ? (
                                                        <>
                                                            <img
                                                                src={post.photos[0].url}
                                                                alt={post.postingTitle}
                                                                className="w-full h-32 object-cover transition-transform duration-700 group-hover:scale-110"
                                                            />
                                                            <div className="absolute inset-0 bg-linear-to-r from-black/20 to-transparent"></div>
                                                        </>
                                                    ) : (
                                                        <div className="w-full h-32 bg-linear-to-r from-gray-100 to-gray-200 flex items-center justify-center">
                                                            <div className="text-3xl text-gray-400">🏡</div>
                                                        </div>
                                                    )}

                                                    {/* Price Tag */}
                                                    <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-sm rounded-lg px-3 py-1 shadow-lg">
                                                        <span className="font-bold text-green-600 text-sm">
                                                            ${post.monthlyRent}
                                                            <span className="text-gray-500 text-xs font-normal">/mo</span>
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Property Details */}
                                                <div className="p-4">
                                                    <h3 className="font-semibold text-gray-800 mb-2 line-clamp-1 group-hover:text-blue-600 transition-colors">
                                                        {post.postingTitle || "Luxury Property"}
                                                    </h3>

                                                    {/* Address */}
                                                    {post.state && (
                                                        <div className="flex items-start space-x-1 mb-3">
                                                            <span className="text-blue-500 mt-0.5">📍</span>
                                                            <p className="text-xs text-gray-600 line-clamp-2 flex-1">
                                                                {post.state.streetAddress}
                                                                {post.state.city && `, ${post.state.city}`}
                                                            </p>
                                                        </div>
                                                    )}

                                                    {/* Features */}
                                                    <div className="flex items-center justify-between mb-3">
                                                        <div className="flex space-x-3 text-xs">
                                                            {post.bedrooms && (
                                                                <span className="flex items-center space-x-1 bg-blue-50 text-blue-700 px-2 py-1 rounded-lg">
                                                                    <span>🛏️</span>
                                                                    <span className="font-semibold">{post.bedrooms}</span>
                                                                </span>
                                                            )}
                                                            {post.bathrooms && (
                                                                <span className="flex items-center space-x-1 bg-green-50 text-green-700 px-2 py-1 rounded-lg">
                                                                    <span>🛁</span>
                                                                    <span className="font-semibold">{post.bathrooms}</span>
                                                                </span>
                                                            )}
                                                        </div>

                                                        {/* Housing Type */}
                                                        {post.housingType && (
                                                            <span className="text-xs bg-purple-50 text-purple-700 px-2 py-1 rounded-lg font-medium capitalize">
                                                                {post.housingType}
                                                            </span>
                                                        )}
                                                    </div>

                                                    {/* Status & Additional Info */}
                                                    <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                                                        <div className="text-xs">
                                                            {postsWithCoordinates.find(p => p._id === post._id) ? (
                                                                <span className="flex items-center space-x-1 text-green-600 font-medium">
                                                                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                                                    <span>Located</span>
                                                                </span>
                                                            ) : (
                                                                <span className="text-amber-600 font-medium flex items-center space-x-1">
                                                                    <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div>
                                                                    <span>Syncing...</span>
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            {post.listedBy && `By ${post.listedBy}`}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Pagination Controls - Fixed at bottom */}
                            {totalPages > 1 && (
                                <div className="flex items-center justify-between md:px-4 py-3 border-t border-gray-200 shrink-0">
                                    <button
                                        onClick={handlePrevPage}
                                        disabled={currentPage === 1}
                                        className="flex items-center p-1 md:space-x-1 md:px-3 md:py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    >
                                        <FaChevronLeft className="w-4 h-4" />
                                        <span >Previous</span>
                                    </button>

                                    <div className="flex items-center space-x-1">
                                        {getPaginationNumbers().map(page => (
                                            <button
                                                key={page}
                                                onClick={() => handlePageClick(page)}
                                                className={`p-2 md:px-3 md:py-2 text-sm font-medium rounded-lg transition-colors ${currentPage === page
                                                    ? 'bg-blue-500 text-white'
                                                    : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                                                    }`}
                                            >
                                                {page}
                                            </button>
                                        ))}
                                    </div>

                                    <button
                                        onClick={handleNextPage}
                                        disabled={currentPage === totalPages}
                                        className="flex items-center p-1 md:space-x-2 md:px-3 md:py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    >
                                        <span>Next</span>
                                        <FaChevronRight className="w-4 h-4" />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Premium Map Section - Same height */}
                    <div className="lg:col-span-2">
                        <div className="h-[500px] sm:h-[550px] md:h-[600px] lg:h-[610px] bg-white/90 backdrop-blur-sm rounded-xl lg:rounded-2xl shadow-lg lg:shadow-xl border border-gray-200/60 overflow-hidden flex flex-col">
                            {/* Map Header - Responsive */}
                            <div className="px-4 py-3 sm:px-5 sm:py-4 border-b border-gray-200/60 shrink-0">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    {/* Header Title and Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between sm:justify-start gap-2">
                                            <h2 className="text-lg sm:text-xl font-bold text-gray-800 bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text  whitespace-nowrap">
                                                Property Map
                                            </h2>
                                            {/* Mobile Map Style Indicator */}
                                            <div className="sm:hidden flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-lg border border-gray-200/60 px-2 py-1">
                                                {mapStyle === "satellite" ? (
                                                    <FaSatellite className="text-green-500 text-sm" />
                                                ) : (
                                                    <FaMap className="text-blue-500 text-sm" />
                                                )}
                                                <span className="text-xs font-medium">{mapStyles[mapStyle].name}</span>
                                            </div>
                                        </div>

                                        <div className="text-xs sm:text-sm text-gray-500 mt-1 truncate">
                                            {isSyncing ? (
                                                <div className="flex items-center gap-2">
                                                    <span>Syncing... {syncProgress}%</span>
                                                    <div className="w-16 bg-gray-200 rounded-full h-1.5 flex-1">
                                                        <div
                                                            className="bg-blue-500 h-1.5 rounded-full transition-all duration-300"
                                                            style={{ width: `${syncProgress}%` }}
                                                        ></div>
                                                    </div>
                                                </div>
                                            ) : postsWithCoordinates.length > 0 ? (
                                                <span className="flex items-center gap-1">
                                                    <span className="hidden sm:inline">📍</span>
                                                    {postsWithCoordinates.length} properties mapped
                                                </span>
                                            ) : displayedPosts.length > 0 ? (
                                                <span className="text-amber-600">
                                                    {displayedPosts.length} properties waiting
                                                </span>
                                            ) : (
                                                "No properties available"
                                            )}
                                        </div>
                                    </div>

                                    {/* Map Controls - Responsive Layout */}
                                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                                        {/* Map Style Selector - Mobile Hidden, Desktop Visible */}
                                        <div className="hidden sm:flex items-center gap-1 bg-white/80 backdrop-blur-sm rounded-lg border border-gray-200/60 p-1">
                                            {Object.entries(mapStyles).map(([key, style]) => {
                                                const IconComponent = style.icon;
                                                return (
                                                    <button
                                                        key={key}
                                                        onClick={() => setMapStyle(key)}
                                                        className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-md transition-all duration-300 ${mapStyle === key
                                                            ? 'bg-blue-500 text-white shadow-md'
                                                            : 'text-gray-600 hover:bg-gray-100'
                                                            }`}
                                                        title={style.description}
                                                    >
                                                        <IconComponent className="text-xs sm:text-sm" />
                                                        <span className="text-xs font-medium hidden sm:inline">{style.name}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        {/* Buttons Group - Stack on Mobile */}
                                        <div className="flex flex-wrap gap-2">
                                            {/* Sync Button - Mobile Compact */}
                                            <button
                                                onClick={syncPostsWithCoordinates}
                                                disabled={isSyncing || displayedPosts.length === 0}
                                                className="flex items-center gap-1 sm:gap-2 bg-linear-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white px-3 sm:px-4 py-2 rounded-lg font-medium transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base flex-1 sm:flex-none min-w-[120px]"
                                            >
                                                {isSyncing ? (
                                                    <>
                                                        <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                        <span className="text-xs sm:text-sm">{syncProgress}%</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <span className="hidden sm:inline">📍</span>
                                                        <span>Sync Locations</span>
                                                    </>
                                                )}
                                            </button>

                                            {/* My Location Button - Mobile Icon Only */}
                                            <button
                                                onClick={getUserLocation}
                                                disabled={isLocating}
                                                className="flex items-center justify-center gap-1 sm:gap-2 bg-linear-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-3 sm:px-4 py-2 rounded-lg font-medium transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base w-10 sm:w-auto"
                                                title={isLocating ? "Locating..." : "My Location"}
                                            >
                                                {isLocating ? (
                                                    <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                ) : (
                                                    <>
                                                        <FaLocationDot className="text-sm sm:text-lg" />
                                                        <span className="hidden sm:inline">My Location</span>
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Map Container - Responsive Height */}
                            <div className="flex-1 relative">
                                {isSyncing ? (
                                    <div className="flex justify-center items-center h-full bg-gray-50/50">
                                        <div className="text-center p-4">
                                            <div className="w-12 h-12 sm:w-16 sm:h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-3 sm:mb-4"></div>
                                            <div className="text-base sm:text-lg font-semibold text-gray-700">
                                                Syncing Property Locations
                                            </div>
                                            <p className="text-xs sm:text-sm text-gray-500 mt-2">
                                                Mapping {syncProgress}% of properties...
                                            </p>
                                            <div className="w-32 sm:w-48 bg-gray-200 rounded-full h-2 mt-3 sm:mt-4 mx-auto">
                                                <div
                                                    className="bg-purple-500 h-2 rounded-full transition-all duration-300"
                                                    style={{ width: `${syncProgress}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <MapContainer
                                        center={center}
                                        zoom={12}
                                        className="h-full w-full"
                                        scrollWheelZoom={true}
                                        ref={mapRef}
                                        style={mapStyles[mapStyle].style}
                                        zoomControl={false}
                                    >
                                        {/* REALISTIC Google Maps Style Tile Layer */}
                                        <TileLayer
                                            url={mapStyles[mapStyle].url}
                                            attribution={mapStyles[mapStyle].attribution}
                                        />

                                        {/* Custom Zoom Controls for Mobile */}
                                        <div className="leaflet-top leaflet-right">
                                            <div className="leaflet-control leaflet-bar bg-white/90 backdrop-blur-sm border border-gray-300 rounded-lg overflow-hidden">
                                                <button
                                                    className="leaflet-control-zoom-in w-8 h-8 flex items-center justify-center hover:bg-gray-100 transition-colors"
                                                    onClick={() => mapRef.current?.setZoom(mapRef.current?.getZoom() + 1)}
                                                >
                                                    <span className="text-lg font-bold text-gray-700">+</span>
                                                </button>
                                                <div className="border-t border-gray-300"></div>
                                                <button
                                                    className="leaflet-control-zoom-out w-8 h-8 flex items-center justify-center hover:bg-gray-100 transition-colors"
                                                    onClick={() => mapRef.current?.setZoom(mapRef.current?.getZoom() - 1)}
                                                >
                                                    <span className="text-lg font-bold text-gray-700">−</span>
                                                </button>
                                            </div>
                                        </div>

                                        {/* Current user location */}
                                        {userLocation && (
                                            <Marker position={userLocation} icon={createCurrentLocationIcon()}>
                                                <Popup className="compact-popup">
                                                    <div className="text-center p-2">
                                                        <h3 className="font-semibold text-gray-800 text-sm">Your Location</h3>
                                                        <p className="text-xs text-gray-600 mt-1">Found you here</p>
                                                    </div>
                                                </Popup>
                                            </Marker>
                                        )}

                                        {/* Rent posts markers */}
                                        {postsWithCoordinates.map((post, index) => (
                                            <Marker
                                                key={post._id || index}
                                                position={post.coordinates}
                                                icon={hoveredPostIndex === index ? createHoverIcon() : createCustomIcon()}
                                                ref={(ref) => {
                                                    markerRefs.current[index] = ref;
                                                }}
                                                eventHandlers={{
                                                    popupclose: () => handlePopupClose(index)
                                                }}
                                            >
                                                <Popup className="compact-popup">
                                                    <div
                                                        className="min-w-[180px] sm:min-w-[200px] lg:min-w-[220px] max-w-[180px] sm:max-w-[200px] lg:max-w-[220px] p-2 sm:p-3 cursor-pointer"
                                                        onClick={() => handlePopupClick(post._id)}
                                                    >
                                                        {/* Property Image */}
                                                        {post.photos && post.photos.length > 0 && (
                                                            <div className="relative mb-2 rounded-lg overflow-hidden">
                                                                <img
                                                                    src={post.photos[0].url}
                                                                    alt={post.postingTitle}
                                                                    className="w-full h-20 sm:h-24 lg:h-28 object-cover"
                                                                />
                                                                <div className="absolute top-1.5 right-1.5 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded-full">
                                                                    ${post.monthlyRent}/mo
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Title */}
                                                        <h3 className="font-bold text-sm sm:text-base text-gray-800 mb-1 line-clamp-1">
                                                            {post.postingTitle || "Premium Property"}
                                                        </h3>

                                                        {/* Address */}
                                                        <div className="flex items-start gap-1 mb-2">
                                                            <FaLocationDot className="text-blue-500 text-xs shrink-0 mt-0.5" />
                                                            <p className="text-xs text-gray-600 line-clamp-2 flex-1">
                                                                {post.state?.streetAddress || "Address not available"}
                                                            </p>
                                                        </div>

                                                        {/* Quick Features - Responsive */}
                                                        <div className="flex items-center justify-between text-xs text-gray-600">
                                                            {post.bedrooms && (
                                                                <span className="flex items-center space-x-1">
                                                                    <span className="text-xs">🛏️</span>
                                                                    <span>{post.bedrooms} bed</span>
                                                                </span>
                                                            )}
                                                            {post.bathrooms && (
                                                                <span className="flex items-center space-x-1">
                                                                    <span className="text-xs">🛁</span>
                                                                    <span>{post.bathrooms} bath</span>
                                                                </span>
                                                            )}
                                                            {post.housingType && (
                                                                <span className="flex items-center space-x-1 sm:flex">
                                                                    <span className="text-xs">🏠</span>
                                                                    <span className="capitalize text-xs">{post.housingType}</span>
                                                                </span>
                                                            )}
                                                        </div>

                                                        {/* Click to View Details */}
                                                        <div className="mt-2 sm:mt-3 pt-2 border-t border-gray-200">
                                                            <p className="text-xs text-blue-600 font-medium text-center hover:text-blue-700 transition-colors">
                                                                Click to view details →
                                                            </p>
                                                        </div>
                                                    </div>
                                                </Popup>
                                            </Marker>
                                        ))}
                                    </MapContainer>
                                )}

                                {/* Map Style Indicator - Mobile Hidden */}
                                {!isSyncing && (
                                    <div className="hidden sm:block absolute top-3 left-3 sm:top-4 sm:left-4 bg-black/80 text-white px-2 py-1.5 sm:px-3 sm:py-2 rounded-lg backdrop-blur-sm border border-white/20">
                                        <div className="flex items-center space-x-1 sm:space-x-2">
                                            {mapStyle === "satellite" ? (
                                                <FaSatellite className="text-green-400 text-sm sm:text-lg" />
                                            ) : (
                                                <FaMap className="text-blue-400 text-sm sm:text-lg" />
                                            )}
                                            <div>
                                                <span className="text-xs sm:text-sm font-bold">
                                                    {mapStyles[mapStyle].name}
                                                </span>
                                                <div className="text-xs text-gray-300 mt-0.5 hidden lg:block">
                                                    {mapStyles[mapStyle].description}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Zoom Controls Info - Mobile Bottom Bar */}
                                {!isSyncing && (
                                    <>
                                        {/* Mobile Bottom Info Bar */}
                                        <div className="sm:hidden absolute bottom-3 left-3 right-3 bg-black/90 text-white px-3 py-2 rounded-lg backdrop-blur-sm border border-white/20">
                                            <div className="flex items-center justify-between text-xs">
                                                <div className="flex items-center space-x-3">
                                                    <div className="flex items-center space-x-1">
                                                        <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                                                        <span>My Location</span>
                                                    </div>
                                                    <div className="flex items-center space-x-1">
                                                        <div className="w-1.5 h-1.5 bg-red-400 rounded-full"></div>
                                                        <span>Properties</span>
                                                    </div>
                                                </div>
                                                <div className="text-gray-300 text-xs">
                                                    Pinch to zoom
                                                </div>
                                            </div>
                                        </div>

                                        {/* Desktop Zoom Info */}
                                        <div className="hidden sm:block absolute bottom-3 sm:bottom-4 right-3 sm:right-4 bg-black/80 text-white px-2 py-1.5 sm:px-3 sm:py-2 rounded-lg backdrop-blur-sm border border-white/20">
                                            <div className="text-xs space-y-1">
                                                <div className="flex items-center space-x-2">
                                                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-blue-400 rounded-full"></div>
                                                    <div>Scroll to zoom</div>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-400 rounded-full"></div>
                                                    <div>📍 My Location</div>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-red-400 rounded-full"></div>
                                                    <div>🏠 Properties</div>
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Custom Scrollbar Styles */}
            <style>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: #f1f5f9;
                    border-radius: 3px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #cbd5e1;
                    border-radius: 3px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #94a3b8;
                }
                .compact-popup .leaflet-popup-content-wrapper {
                    border-radius: 12px;
                    box-shadow: 0 8px 25px rgba(0,0,0,0.2);
                    border: 1px solid rgba(255,255,255,0.4);
                    backdrop-filter: blur(16px);
                    background: rgba(255, 255, 255, 0.95);
                }
                .compact-popup .leaflet-popup-content {
                    margin: 0;
                    line-height: 1.4;
                }
                .compact-popup .leaflet-popup-tip {
                    background: rgba(255, 255, 255, 0.95);
                }
                
                /* Custom map container styling */
                .leaflet-container {
                    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
                    border-radius: 8px;
                }
                
                /* Custom marker animations */
                .premium-red-marker, .premium-hover-marker, .premium-current-location-marker {
                    transition: all 0.3s ease;
                }
            `}</style>
        </div>
    );
};

export default ExploringListingOnTheMap;