import { useEffect, useState, useContext, useRef } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import './resntPostStyle.css';
import { HiOutlineLocationMarker } from "react-icons/hi";
import { MdKeyboardArrowRight } from "react-icons/md";
import { FaStar, FaBookmark, FaRegBookmark, FaCheckCircle } from "react-icons/fa";
import { CiSearch, CiCalendar } from "react-icons/ci";
import { authContext } from "../../../../all-contextApi/auth-context/AuthProviderFirebase";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { Navigation, Pagination } from "swiper/modules";

const RentPostSlider = () => {
    const { user } = useContext(authContext);
    const [rentPosts, setRentPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [savedPosts, setSavedPosts] = useState(new Set());
    const [savingPost, setSavingPost] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [isBeginning, setIsBeginning] = useState(true);
    const [isEnd, setIsEnd] = useState(false);
    const swiperRef = useRef(null);
    const navigate = useNavigate();

    // URL-friendly string তৈরি করার ফাংশন
    const formatUrlSegment = (text) => {
        if (!text) return 'unknown';
        return text.toLowerCase()
            .replace(/\s+/g, '-') // স্পেসকে ড্যাশে পরিবর্তন করুন
            .replace(/[^\w-]+/g, '') // শুধু ওয়ার্ড অক্ষর এবং ড্যাশ রাখুন
            .replace(/--+/g, '-') // একাধিক ড্যাশকে একক ড্যাশে পরিবর্তন করুন
            .replace(/^-+|-+$/g, ''); // শুরু ও শেষের ড্যাশ সরান
    };

    // ============== FETCH RENT POSTS ==============
    useEffect(() => {
        fetchRentPosts();
    }, [currentPage]);

    // ============== FETCH SAVED POSTS ==============
    useEffect(() => {
        if (user?.uid) {
            fetchSavedPosts();
        }
    }, [user]);

    const fetchRentPosts = async () => {
        try {
            setLoading(true);
            setError(null);
            const res = await axios.get(
                `https://zilloway-server-with-ver.vercel.app/api/slider-rent-post/slider-rent-post?page=${currentPage}&limit=20`
            );

            if (res.data.success) {
                setRentPosts(res.data.payload.users || []);
                setTotalPages(res.data.payload.pagination?.totalPages || 1);
            } else {
                setError("Failed to fetch posts");
            }
        } catch (error) {
            console.error("Error fetching rent posts:", error);
            setError("Error loading posts. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // Fetch user's saved posts
    const fetchSavedPosts = async () => {
        try {
            const response = await axios.get(`https://zilloway-server-with-ver.vercel.app/api/bookmark/user-saved-posts/${user.uid}`);
            if (response.data.success) {
                const savedPostIds = response.data.data.map(post => post.postId);
                setSavedPosts(new Set(savedPostIds));
            }
        } catch (error) {
            console.error("Error fetching saved posts:", error);
        }
    };

    // Handle save/unsave post
    const handleSavePost = async (postId, e) => {
        e.stopPropagation();

        if (!user) {
            alert("Please login to save posts");
            navigate('/sign-in');
            return;
        }

        try {
            setSavingPost(postId);

            if (savedPosts.has(postId)) {
                const response = await axios.delete(`https://zilloway-server-with-ver.vercel.app/api/bookmark/remove-saved-post`, {
                    data: {
                        userId: user.uid,
                        postId: postId,
                        postType: 'rent'
                    }
                });

                if (response.data.success) {
                    setSavedPosts(prev => {
                        const newSet = new Set(prev);
                        newSet.delete(postId);
                        return newSet;
                    });
                }
            } else {
                const response = await axios.post(`https://zilloway-server-with-ver.vercel.app/api/bookmark/save-post`, {
                    userId: user.uid,
                    postId: postId,
                    postType: 'rent'
                });

                if (response.data.success) {
                    setSavedPosts(prev => new Set(prev.add(postId)));
                }
            }
        } catch (error) {
            console.error("Error saving post:", error);
            alert("Failed to save post. Please try again.");
        } finally {
            setSavingPost(null);
        }
    };

    // Function to capitalize first letter and truncate after 15 characters
    const capitalizeAndTruncate = (title, maxChars = 15) => {
        if (!title) return "Modern Apartment";

        const capitalized = title
            .toLowerCase()
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');

        return capitalized.length > maxChars
            ? capitalized.substring(0, maxChars) + '...'
            : capitalized;
    };

    // Helper function to format number with commas
    const formatPrice = (num) => {
        if (!num) return "0";
        return new Intl.NumberFormat('en-IN').format(num);
    };

    // Calculate time ago
    const getTimeAgo = (dateString) => {
        if (!dateString) return "Recently";

        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) return "1 day ago";
        if (diffDays < 7) return `${diffDays} days ago`;
        if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
        return `${Math.ceil(diffDays / 30)} months ago`;
    };

    // Helper function to get only first word of location
    const getLocationText = (post) => {
        let locationText = "";

        if (post.location && typeof post.location === 'object') {
            locationText = post.location.address || "";
        }
        else if (typeof post.location === 'string') {
            locationText = post.location;
        }
        else if (post.state?.city) {
            locationText = post.state.city;
        }

        if (locationText) {
            const firstWord = locationText.split(' ')[0];
            return firstWord;
        }

        return "Unknown";
    };

    // নতুন ফাংশন: post থেকে state এবং city বের করা
    const getStateAndCity = (post) => {
        let state = 'unknown';
        let city = 'unknown';

        if (post.state) {
            // যদি state অবজেক্ট হয়
            if (typeof post.state === 'object') {
                state = formatUrlSegment(post.state.state || post.state);
                city = formatUrlSegment(post.state.city || post.city || 'unknown');
            } else {
                // যদি state স্ট্রিং হয়
                state = formatUrlSegment(post.state);
                city = formatUrlSegment(post.city || 'unknown');
            }
        } else if (post.location) {
            // যদি location অবজেক্টে state/city থাকে
            if (typeof post.location === 'object') {
                state = formatUrlSegment(post.location.state || 'unknown');
                city = formatUrlSegment(post.location.city || 'unknown');
            }
        }

        return { state, city };
    };

    // আপডেটেড হ্যান্ডেল পোস্ট ক্লিক ফাংশন
    const handlePostClick = (post) => {
        const { state, city } = getStateAndCity(post);
        navigate(`/rent/${state}/${city}/${post._id}`);
    };

    // Swiper navigation handlers
    const handleSlideChange = (swiper) => {
        setIsBeginning(swiper.isBeginning);
        setIsEnd(swiper.isEnd);
    };

    const handlePrevClick = () => {
        if (swiperRef.current && !isBeginning) {
            swiperRef.current.slidePrev();
        }
    };

    const handleNextClick = () => {
        if (swiperRef.current && !isEnd) {
            swiperRef.current.slideNext();
        }
    };

    // Pagination handlers
    const handlePageChange = (page) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const renderPagination = () => {
        const pages = [];
        const maxVisiblePages = 5;

        let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }

        if (currentPage > 1) {
            pages.push(
                <button
                    key="prev"
                    onClick={() => handlePageChange(currentPage - 1)}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                    Previous
                </button>
            );
        }

        for (let i = startPage; i <= endPage; i++) {
            pages.push(
                <button
                    key={i}
                    onClick={() => handlePageChange(i)}
                    className={`px-4 py-2 border rounded-lg transition-colors ${currentPage === i
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-gray-300 hover:bg-gray-50'
                        }`}
                >
                    {i}
                </button>
            );
        }

        if (currentPage < totalPages) {
            pages.push(
                <button
                    key="next"
                    onClick={() => handlePageChange(currentPage + 1)}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                    Next
                </button>
            );
        }

        return pages;
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-80 text-xl font-semibold">
                Loading approved rent posts...
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex justify-center items-center h-80 text-xl font-semibold text-red-500">
                {error}
            </div>
        );
    }

    if (!rentPosts.length) {
        return (
            <div className="text-center text-gray-500 text-lg py-20">
                <div className="flex flex-col items-center justify-center">
                    <FaCheckCircle className="w-16 h-16 text-green-400 mb-4" />
                    <h3 className="text-xl font-semibold text-gray-600 mb-2">No Approved Posts Available</h3>
                    <p className="text-gray-500">Currently there are no approved rent posts.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full mx-auto  relative">
            {/* Header */}
            <div className="flex justify-between items-center md:mb-6">
                <div className="flex items-center gap-3">

                </div>
                <div className="text-sm text-gray-500">
                    Page {currentPage} of {totalPages}
                </div>
            </div>

            {/* Swiper Container */}
            <div className="relative">
                {/* Custom Navigation Arrows */}
                <div className="hidden md:block">
                    {!isBeginning && (
                        <button
                            onClick={handlePrevClick}
                            className="absolute left-0 top-1/2 transform -translate-y-1/2 z-10 w-12 h-12 flex items-center justify-center rounded-full cursor-pointer transition-all duration-300 shadow-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 hover:shadow-xl"
                            style={{ left: '-25px' }}
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                    )}

                    {!isEnd && (
                        <button
                            onClick={handleNextClick}
                            className="absolute right-0 top-1/2 transform -translate-y-1/2 z-10 w-12 h-12 flex items-center justify-center rounded-full cursor-pointer transition-all duration-300 shadow-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 hover:shadow-xl"
                            style={{ right: '-25px' }}
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    )}
                </div>

                {/* Swiper */}
                <Swiper
                    slidesPerView={2}
                    spaceBetween={2}
                    navigation={false}
                    pagination={false}
                    modules={[Navigation, Pagination]}
                    onSwiper={(swiper) => {
                        swiperRef.current = swiper;
                        setIsBeginning(swiper.isBeginning);
                        setIsEnd(swiper.isEnd);
                    }}
                    onSlideChange={(swiper) => handleSlideChange(swiper)}
                    breakpoints={{
                        0: {
                            slidesPerView: 1,
                            spaceBetween: 3
                        },
                        640: {
                            slidesPerView: 3,
                            spaceBetween: 5
                        },
                        1024: {
                            slidesPerView: 3,
                            spaceBetween: 5
                        },
                        1280: {
                            slidesPerView: 4,
                            spaceBetween: 10
                        },
                    }}
                    className="rentPostSwiper"
                >
                    {rentPosts.map((post, index) => {
                        const primaryImage = post.images?.find((img) => img.isPrimary) || post.images?.[0] || {};
                        const mainPhoto = primaryImage.url || post.photos?.find((p) => p.isPrimary)?.url || post.photos?.[0]?.url;
                        const city = getLocationText(post);
                        const isSaved = savedPosts.has(post._id);
                        const productName = post.productName || post.postingTitle;
                        const brand = post.brand || post.housingType || post.state?.propertyType || "Apartment";
                        const price = post.price || post.monthlyRent || 0;
                        const negotiable = post.negotiable;
                        const condition = post.condition;
                        const { state, city: formattedCity } = getStateAndCity(post);

                        return (
                            <SwiperSlide key={post._id || index}>
                                <div
                                    onClick={() => handlePostClick(post)}
                                    className="bg-white rounded-2xl hover:border-gray-800 transition-all duration-300 overflow-hidden border border-gray-300 cursor-pointer group relative"
                                >
                                    {/* Save Post Button */}
                                    <button
                                        onClick={(e) => handleSavePost(post._id, e)}
                                        disabled={savingPost === post._id}
                                        className={`absolute top-3 right-3 z-20 w-10 h-10 flex items-center justify-center rounded-full transition-all duration-300 ${isSaved
                                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                                            : 'bg-white/90 text-gray-600 hover:bg-white hover:text-blue-600'
                                            } shadow-lg backdrop-blur-sm`}
                                        title={isSaved ? "Remove from saved" : "Save post"}
                                    >
                                        {savingPost === post._id ? (
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        ) : isSaved ? (
                                            <FaBookmark className="text-sm" />
                                        ) : (
                                            <FaRegBookmark className="text-sm" />
                                        )}
                                    </button>

                                    {post?.paymentInfo?.amount && (
                                        <div className="absolute top-3 left-3 z-10 bg-linear-to-r from-amber-400 to-amber-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                                            PREMIUM
                                        </div>
                                    )}

                                    {/* Negotiable Badge */}
                                    {negotiable && (
                                        <div className="absolute top-12 right-3 z-10">
                                            <span className="bg-green-500 text-white px-2 py-1 rounded-full text-xs font-semibold shadow-lg">
                                                Negotiable
                                            </span>
                                        </div>
                                    )}

                                    {/* Image */}
                                    <div className="relative w-full h-58">
                                        {mainPhoto ? (
                                            <img
                                                src={mainPhoto}
                                                alt={productName}
                                                className="w-full h-full object-cover  group-hover:scale-105 transition-transform duration-300"
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400">
                                                No Image
                                            </div>
                                        )}

                                        {/* Condition Badge */}
                                        {condition && (
                                            <span className="absolute bottom-3 left-3 bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs font-semibold shadow-md capitalize">
                                                {condition}
                                            </span>
                                        )}
                                    </div>

                                    {/* Content */}
                                    <div className="px-6 py-4 pb-8">
                                        <div className="text-[11px] uppercase text-gray-500 font-medium flex justify-between items-center mb-2">
                                            <span className="text-caption text-neutral-500 text-[14px] uppercase tracking-wider">
                                                {brand}
                                            </span>
                                            <span className="flex text-[12px] gap-1 items-center text-caption text-neutral-500">
                                                <HiOutlineLocationMarker className="text-black" />
                                                {city}
                                            </span>
                                        </div>

                                        {/* Fixed title with 15 character limit */}
                                        <h2 className="text-2xl font-semibold text-title text-neutral-900 mb-3 group-hover:text-blue-600 transition-colors duration-300">
                                            {capitalizeAndTruncate(productName, 15)}
                                        </h2>

                                        <div className="flex flex-row justify-between">
                                            <div className="text-4xl mb-2 text-headline text-neutral-900 font-light">
                                                ${formatPrice(price)}
                                                {post.monthlyRent && (
                                                    <span className="text-sm text-gray-500 ml-1">/month</span>
                                                )}
                                            </div>

                                            <div className="flex items-center text-sm text-gray-600 mb-3">
                                                <span className="flex items-center">
                                                    <FaStar className="text-yellow-400" />
                                                    <span className="ml-1 font-medium text-gray-800">4.8</span>
                                                </span>
                                                <span className="ml-1">(24)</span>
                                            </div>
                                        </div>

                                        <div className="flex justify-between text-xs text-gray-500 mt-3 mb-4">
                                            <div className="flex flex-row gap-1 items-center">
                                                <CiCalendar />
                                                <span>{getTimeAgo(post.createdAt)}</span>
                                            </div>

                                            <span className="flex items-center">
                                                <CiSearch className="text-base" />
                                                {post.views || 0} views
                                            </span>
                                        </div>

                                        <div className="mt-4">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handlePostClick(post);
                                                }}
                                                className="w-full flex items-center justify-center gap-1 bg-[#f5f5f5] hover:bg-blue-600 hover:text-white text-black py-3 rounded-lg font-medium transition-all duration-300 group-hover:shadow-lg"
                                            >
                                                View Details
                                                <MdKeyboardArrowRight className="text-lg group-hover:translate-x-1 transition-transform" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </SwiperSlide>
                        );
                    })}
                </Swiper>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex justify-center items-center space-x-2 mt-8 mb-8">
                    {renderPagination()}
                </div>
            )}

            {/* Total Results Info */}
            <div className="text-center text-gray-500 text-sm mt-4">
                Showing {rentPosts.length} approved posts on page {currentPage}
            </div>
        </div>
    );
};

export default RentPostSlider;