import { useState, useEffect, useContext } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { HiOutlineLocationMarker } from "react-icons/hi";
import { MdKeyboardArrowRight } from "react-icons/md";
import { FaStar, FaBookmark, FaRegBookmark, FaCheckCircle } from "react-icons/fa";
import { CiSearch, CiCalendar } from "react-icons/ci";

// Import your existing components
import { authContext } from "../../../../all-contextApi/auth-context/AuthProviderFirebase";
import RentPostSlider from "../rent-slider/RentPostSlider";
import GetAllSellProducts from "../../../sell-page/GetAllSellProducts";
import JobAllPost from "../../../job-post-page/JobAllPost";

const ShowAllServiceByTab = () => {
    const { user } = useContext(authContext);
    const [activeTab, setActiveTab] = useState("all");
    const [allPosts, setAllPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [savedPosts, setSavedPosts] = useState(new Set());
    const [savingPost, setSavingPost] = useState(null);
    const navigate = useNavigate();

    const tabs = [
        { id: "all", label: "All Posts" },
        { id: "rent", label: "Rent" },
        { id: "sell", label: "For Sell" },
        { id: "job", label: "Job Post" }
    ];

    // URL-friendly string তৈরি করার ফাংশন
    const formatUrlSegment = (text) => {
        if (!text) return 'unknown';
        return text.toLowerCase()
            .replace(/\s+/g, '-') // স্পেসকে ড্যাশে পরিবর্তন করুন
            .replace(/[^\w-]+/g, '') // শুধু ওয়ার্ড অক্ষর এবং ড্যাশ রাখুন
            .replace(/--+/g, '-') // একাধিক ড্যাশকে একক ড্যাশে পরিবর্তন করুন
            .replace(/^-+|-+$/g, ''); // শুরু ও শেষের ড্যাশ সরান
    };

    // পোস্ট থেকে state এবং city বের করার ফাংশন (সব পোস্ট টাইপের জন্য)
    const getStateAndCityFromPost = (post) => {
        let state = 'unknown';
        let city = 'unknown';

        // বিভিন্ন সম্ভাব্য ডাটা স্ট্রাকচার থেকে state এবং city বের করা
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
            } else if (typeof post.location === 'string') {
                // লোকেশন স্ট্রিং থেকে প্রথম অংশ সিটি হিসেবে নেওয়া
                const locationParts = post.location.split(',');
                if (locationParts.length > 0) {
                    city = formatUrlSegment(locationParts[0].trim());
                }
                if (locationParts.length > 1) {
                    state = formatUrlSegment(locationParts[1].trim());
                }
            }
        } else if (post.address) {
            // যদি address অবজেক্ট থাকে
            if (typeof post.address === 'object') {
                state = formatUrlSegment(post.address.state || 'unknown');
                city = formatUrlSegment(post.address.city || 'unknown');
            }
        }

        return { state, city };
    };

    // Function to capitalize first letter of each word and truncate after 15 characters
    const capitalizeAndTruncate = (title, maxChars = 15) => {
        if (!title) return "Modern Property";

        const capitalized = title
            .toLowerCase()
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');

        return capitalized.length > maxChars ? capitalized.substring(0, maxChars) + '...' : capitalized;
    };

    // Helper function to format number with commas
    const formatPrice = (num) => {
        if (!num) return "0";
        return new Intl.NumberFormat('en-IN').format(num);
    };

    // Fetch all posts for "All" tab
    const fetchAllPosts = async () => {
        try {
            setLoading(true);

            const [rentRes, sellRes, jobRes] = await Promise.all([
                axios.get("https://zilloway-server-with-ver.vercel.app/api/slider-rent-post/slider-rent-post?page=1&limit=20"),
                axios.get("https://zilloway-server-with-ver.vercel.app/api/sell-products/all-sell-product?page=1&limit=20"),
                axios.get("https://zilloway-server-with-ver.vercel.app/api/get-all-job/all-job?page=1&limit=20")
            ]);

            const rentPosts = rentRes.data.success ?
                (rentRes.data.payload?.users || rentRes.data.payload || []) : [];

            const sellPosts = sellRes.data.success ?
                (sellRes.data.payload?.users || sellRes.data.payload || []) : [];

            let jobPosts = [];
            if (jobRes.data.success) {
                if (Array.isArray(jobRes.data.payload?.users)) {
                    jobPosts = jobRes.data.payload.users;
                } else if (Array.isArray(jobRes.data.users)) {
                    jobPosts = jobRes.data.users;
                } else if (Array.isArray(jobRes.data.payload)) {
                    jobPosts = jobRes.data.payload;
                } else if (Array.isArray(jobRes.data.data)) {
                    jobPosts = jobRes.data.data;
                }
            }

            const combinedPosts = [
                ...rentPosts.map(post => ({ ...post, postType: 'rent' })),
                ...sellPosts.map(post => ({ ...post, postType: 'sell' })),
                ...jobPosts.map(post => ({ ...post, postType: 'job' }))
            ];

            combinedPosts.sort((a, b) => new Date(b.createdAt || b.postedAt || Date.now()) - new Date(a.createdAt || a.postedAt || Date.now()));

            setAllPosts(combinedPosts);
        } catch (error) {
            console.error("Error fetching all posts:", error);
            setAllPosts([]);
        } finally {
            setLoading(false);
        }
    };

    // Fetch saved posts
    const fetchSavedPosts = async () => {
        if (!user?.uid) return;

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
    const handleSavePost = async (postId, postType, e) => {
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
                        postType: postType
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
                    postType: postType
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

    useEffect(() => {
        if (activeTab === "all") {
            fetchAllPosts();
        }
        if (user?.uid) {
            fetchSavedPosts();
        }
    }, [activeTab, user]);

    // Helper functions for All Posts tab
    const getPostImage = (post) => {
        if (post.postType === 'rent') {
            return post.photos?.find(p => p.isPrimary)?.url || post.photos?.[0]?.url || post.imageUrls?.[0];
        } else if (post.postType === 'sell') {
            const primaryImage = post.images?.find((img) => img.isPrimary) || post.images?.[0] || {};
            return primaryImage.url || post.images?.[0]?.url;
        } else if (post.postType === 'job') {
            return post.images?.[0]?.url || post.companyLogo;
        }
        return null;
    };

    const getPostTitle = (post) => {
        if (post.postType === 'rent') return post.postingTitle || post.title || "Rental Property";
        if (post.postType === 'sell') return post.productName || post.postingTitle || "Product for Sale";
        if (post.postType === 'job') return post.jobTitle || "Job Opportunity";
        return "Untitled Post";
    };

    const getPostPrice = (post) => {
        if (post.postType === 'rent') {
            return post.monthlyRent || post.price || 0;
        } else if (post.postType === 'sell') {
            return post.price || post.askingPrice || 0;
        } else if (post.postType === 'job') {
            return 0;
        }
        return 0;
    };

    const getPostLocation = (post) => {
        let locationText = "";

        if (post.postType === 'rent') {
            if (post.location && typeof post.location === 'object') {
                locationText = post.location.city || post.location.state || post.location.country || post.location.address || "";
            } else if (typeof post.location === 'string') {
                locationText = post.location;
            } else if (post.state?.city) {
                locationText = post.state.city;
            }
        } else if (post.postType === 'sell') {
            if (post.location && typeof post.location === 'object') {
                locationText = post.location.city || post.location.state || post.location.country || post.location.address || "";
            } else if (typeof post.location === 'string') {
                locationText = post.location;
            }
        } else if (post.postType === 'job') {
            if (post.location && typeof post.location === 'object') {
                locationText = post.location.city || post.location.state || post.location.country || post.location.address || "";
            } else {
                locationText = post.location || post.jobLocation || "";
            }
        }

        if (locationText) {
            const firstWord = locationText.split(' ')[0];
            return firstWord;
        }

        return "Unknown";
    };

    const getPostCategory = (post) => {
        if (post.postType === 'rent') return post.housingType || post.state?.propertyType || "Apartment";
        if (post.postType === 'sell') return post.brand || post.category || "Product";
        if (post.postType === 'job') return post.jobType || post.employmentType || "Full Time";
        return "General";
    };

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

    // আপডেটেড handlePostClick ফাংশন - সব পোস্ট টাইপের জন্য state এবং city সহ URL তৈরি করা হচ্ছে
    const handlePostClick = (post) => {
        const { state, city } = getStateAndCityFromPost(post);

        if (post.postType === 'rent') {
            navigate(`/rent/${state}/${city}/${post._id}`);
        }
        else if (post.postType === 'sell') {
            navigate(`/sell-product/${city}/${post._id}`);
        }
        else if (post.postType === 'job') {
            navigate(`/job/${state}/${city}/${post._id}`);
        }
    };

    // Custom Skeleton Loader
    const SkeletonLoader = () => (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 p-4">
            {[...Array(8)].map((_, index) => (
                <div key={index} className="bg-white rounded-2xl border border-gray-200 overflow-hidden animate-pulse">
                    <div className="h-58 bg-gray-200"></div>
                    <div className="px-6 py-4 pb-8">
                        <div className="flex justify-between mb-2">
                            <div className="h-4 bg-gray-200 rounded w-20"></div>
                            <div className="h-4 bg-gray-200 rounded w-16"></div>
                        </div>
                        <div className="h-8 bg-gray-200 rounded mb-3"></div>
                        <div className="flex justify-between mb-3">
                            <div className="h-10 bg-gray-200 rounded w-24"></div>
                            <div className="h-6 bg-gray-200 rounded w-16"></div>
                        </div>
                        <div className="flex justify-between mb-4">
                            <div className="h-4 bg-gray-200 rounded w-20"></div>
                            <div className="h-4 bg-gray-200 rounded w-16"></div>
                        </div>
                        <div className="h-12 bg-gray-200 rounded"></div>
                    </div>
                </div>
            ))}
        </div>
    );

    // Render All Posts Tab - Same design as AllSellPostForCate
    const renderAllPosts = () => {
        if (loading) {
            return <SkeletonLoader />;
        }

        if (allPosts.length === 0) {
            return (
                <div className="text-center text-gray-500 text-lg py-20">
                    <div className="flex flex-col items-center justify-center">
                        <FaCheckCircle className="w-16 h-16 text-green-400 mb-4" />
                        <h3 className="text-xl font-semibold text-gray-600 mb-2">No Posts Available</h3>
                        <p className="text-gray-500">Currently there are no posts in this category.</p>
                    </div>
                </div>
            );
        }

        return (
            <div className="w-full mx-auto px-2 py-6">
                {/* Posts Grid - Exact same design as AllSellPostForCate */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                    {allPosts.map((post, index) => {
                        const isSaved = savedPosts.has(post._id);
                        const imageUrl = getPostImage(post);
                        const city = getPostLocation(post);
                        const price = getPostPrice(post);
                        const productName = getPostTitle(post);
                        const brand = getPostCategory(post);
                        const negotiable = post.negotiable;
                        const condition = post.condition;

                        return (
                            <div
                                key={`${post.postType}-${post._id}`}
                                onClick={() => handlePostClick(post)}
                                className="bg-white rounded-2xl hover:border-gray-800 transition-all duration-300 overflow-hidden border border-gray-300 cursor-pointer group relative flex flex-col"
                            >
                                {/* Save Post Button */}
                                <button
                                    onClick={(e) => handleSavePost(post._id, post.postType, e)}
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

                                {/* Premium Badge */}
                                {post?.paymentInfo?.amount && (
                                    <div className="absolute top-3 left-3 z-10 bg-linear-to-r from-amber-400 to-amber-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                                        PREMIUM
                                    </div>
                                )}

                                {/* Negotiable Badge */}
                                {negotiable && post.postType !== 'job' && (
                                    <div className="absolute top-12 right-3 z-10">
                                        <span className="bg-green-500 text-white px-2 py-1 rounded-full text-xs font-semibold shadow-lg">
                                            Negotiable
                                        </span>
                                    </div>
                                )}

                                {/* Image Section */}
                                <div className="relative w-full h-58">
                                    {imageUrl ? (
                                        <img
                                            src={imageUrl}
                                            alt={productName}
                                            className="w-full h-full object-cover  group-hover:scale-105 transition-transform duration-300"
                                            loading="lazy"
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = "https://via.placeholder.com/400x300?text=No+Image";
                                            }}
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

                                {/* Content Section */}
                                <div className="px-6 py-4 pb-8 flex-grow">
                                    {/* Category and Location */}
                                    <div className="text-[11px] uppercase text-gray-500 font-medium flex justify-between items-center mb-2">
                                        <span className="text-caption text-neutral-500 text-[14px] uppercase tracking-wider">
                                            {brand}
                                        </span>
                                        <span className="flex text-[12px] gap-1 items-center text-caption text-neutral-500">
                                            <HiOutlineLocationMarker className="text-black" />
                                            {city}
                                        </span>
                                    </div>

                                    {/* Title - 15 characters max with dots */}
                                    <h2 className="text-2xl font-semibold text-title text-neutral-900 mb-3 group-hover:text-blue-600 transition-colors duration-300">
                                        {capitalizeAndTruncate(productName, 15)}
                                    </h2>

                                    {/* Price and Rating */}
                                    <div className="flex flex-row justify-between">
                                        <div className="text-4xl mb-2 text-headline text-neutral-900 font-light">
                                            {post.postType === 'job' ? (
                                                <span className="text-2xl">Salary Negotiable</span>
                                            ) : (
                                                <>
                                                    ${formatPrice(price)}
                                                    {post.postType === 'rent' && (
                                                        <span className="text-sm text-gray-500 ml-1">/month</span>
                                                    )}
                                                </>
                                            )}
                                        </div>

                                        {post.postType !== 'job' && (
                                            <div className="flex items-center text-sm text-gray-600 mb-3">
                                                <span className="flex items-center">
                                                    <FaStar className="text-yellow-400" />
                                                    <span className="ml-1 font-medium text-gray-800">
                                                        {post.rating || "4.8"}
                                                    </span>
                                                </span>
                                                <span className="ml-1">
                                                    ({post.ratedBy || "24"})
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Time and Views */}
                                    <div className="flex justify-between text-xs text-gray-500 mt-3 mb-4">
                                        <div className="flex flex-row gap-1 items-center">
                                            <CiCalendar />
                                            <span>{getTimeAgo(post.createdAt || post.postedAt)}</span>
                                        </div>
                                        <span className="flex items-center">
                                            <CiSearch className="text-base" />
                                            {post.views || 0} views
                                        </span>
                                    </div>

                                    {/* View Details Button */}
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
                        );
                    })}
                </div>

                {/* Load More Button - Hidden for now as we only show 20 posts */}
                {allPosts.length > 0 && (
                    <div className="text-center mt-10">
                        <button
                            onClick={() => {/* Implement load more functionality */ }}
                            className="px-8 py-3 bg-[#f5f5f5] hover:bg-blue-600 hover:text-white text-black rounded-lg font-medium transition-all duration-300 border border-gray-300 hover:border-blue-600"
                        >
                            Load More Posts
                        </button>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-gray-50 min-h-screen">
            {/* Header */}
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-8">
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                        Discover Amazing Opportunities
                    </h1>
                    <p className="text-gray-600 text-lg max-w-3xl mx-auto">
                        Find your perfect rental, buy amazing products, or land your dream job
                    </p>
                </div>

                {/* Tab Navigation - Simplified */}
                <div className="flex flex-wrap justify-center gap-3 mb-8">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-6 py-2.5 rounded-lg border transition-all duration-300 font-medium text-sm md:text-base ${activeTab === tab.id
                                ? "bg-blue-600 text-white border-blue-600 hover:bg-blue-700"
                                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                    {activeTab === "all" && renderAllPosts()}
                    {activeTab === "rent" && <RentPostSlider />}
                    {activeTab === "sell" && <GetAllSellProducts />}
                    {activeTab === "job" && <JobAllPost />}
                </div>
            </div>
        </div>
    );
};

export default ShowAllServiceByTab;