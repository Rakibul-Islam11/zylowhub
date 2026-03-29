import { useEffect, useState, useContext } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { MdKeyboardArrowRight } from "react-icons/md";
import { FaStar, FaBookmark, FaRegBookmark } from "react-icons/fa";
import { CiSearch, CiCalendar, CiFilter } from "react-icons/ci";
import { authContext } from "../../all-contextApi/auth-context/AuthProviderFirebase";
import { FaLocationDot } from "react-icons/fa6";

const SellPgaeInBuy = () => {
    const { user } = useContext(authContext);
    const [sellPosts, setSellPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [savedPosts, setSavedPosts] = useState(new Set());
    const [savingPost, setSavingPost] = useState(null);
    const [showFilters, setShowFilters] = useState(false);

    // Pagination
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalProducts: 0
    });

    // Filter states
    const [filters, setFilters] = useState({
        search: "",
        category: "",
        condition: "",
        brand: "",
        minPrice: "",
        maxPrice: "",
        sort: "newest"
    });

    // Filter options from API
    const [filterOptions, setFilterOptions] = useState({
        cities: [],
        categories: [],
        totalCount: 0
    });

    const navigate = useNavigate();

    // URL-friendly string তৈরি করার ফাংশন
    const formatUrlSegment = (text) => {
        if (!text) return 'unknown';
        return text
            .toLowerCase()
            .replace(/\s+/g, '-') // স্পেসকে ড্যাশে পরিবর্তন করুন
            .replace(/[^\w-]+/g, '') // শুধু ওয়ার্ড অক্ষর এবং ড্যাশ রাখুন
            .replace(/--+/g, '-') // একাধিক ড্যাশকে একক ড্যাশে পরিবর্তন করুন
            .replace(/^-+|-+$/g, ''); // শুরু ও শেষের ড্যাশ সরান
    };

    // পোস্ট থেকে state এবং city বের করার ফাংশন
    const getStateAndCity = (post) => {
        let state = 'unknown';
        let city = 'unknown';

        if (post.location) {
            if (typeof post.location === 'object') {
                // যদি location অবজেক্ট হয়
                state = formatUrlSegment(post.location.state || post.location.country || 'unknown');
                city = formatUrlSegment(post.location.city || post.location.address || 'unknown');
            } else if (typeof post.location === 'string') {
                // যদি location স্ট্রিং হয়, সেটাকে city হিসেবে ধরি
                const locationParts = post.location.split(',');
                city = formatUrlSegment(locationParts[0] || post.location);

                // যদি একাধিক অংশ থাকে, দ্বিতীয় অংশকে state হিসেবে ধরি
                if (locationParts.length > 1) {
                    state = formatUrlSegment(locationParts[1]);
                }
            }
        }

        // যদি state না পাওয়া যায়, 'unknown' ব্যবহার করি
        if (!state || state === 'unknown') {
            state = 'unknown';
        }

        return { state, city };
    };

    // Condition & Sort Options
    const conditionOptions = ["all", "new", "used", "refurbished"];
    const sortOptions = [
        { value: "newest", label: "Newest First" },
        { value: "oldest", label: "Oldest First" },
        { value: "price-low", label: "Price: Low to High" },
        { value: "price-high", label: "Price: High to Low" },
        { value: "views", label: "Most Viewed" }
    ];

    useEffect(() => {
        fetchSellPosts(1);
        if (user?.uid) {
            fetchSavedPosts();
        }
    }, [user]);

    // Filter change handler
    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Apply filters
    const applyFilters = (page = 1) => {
        fetchSellPosts(page);
    };

    const fetchSellPosts = async (page = 1) => {
        try {
            setLoading(true);
            setError(null);

            const params = new URLSearchParams();

            // Add filters to params
            if (filters.search) params.append("search", filters.search);
            if (filters.category && filters.category !== "all") params.append("category", filters.category);
            if (filters.condition && filters.condition !== "all") params.append("condition", filters.condition);
            if (filters.brand) params.append("brand", filters.brand);
            if (filters.minPrice) params.append("minPrice", filters.minPrice);
            if (filters.maxPrice) params.append("maxPrice", filters.maxPrice);
            if (filters.sort) params.append("sortBy", filters.sort);

            params.append("page", page);
            params.append("limit", 12);

            const res = await axios.get(
                `https://zilloway-server-with-ver.vercel.app/api/browse-all-categories/slider-rent-post?${params.toString()}`
            );

            if (res.data.success) {
                setSellPosts(res.data.data.products || res.data.data);
                setPagination(res.data.data.pagination || {
                    currentPage: page,
                    totalPages: res.data.pagination?.totalPages || 1,
                    totalProducts: res.data.data.length || 0
                });
                setFilterOptions(res.data.data.filters || {
                    cities: [],
                    categories: [],
                    totalCount: res.data.data.length || 0
                });
            }
        } catch (error) {
            console.error("Error fetching posts:", error);
            setError("Error loading posts. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // Clear all filters
    const clearFilters = () => {
        setFilters({
            search: "",
            category: "",
            condition: "",
            brand: "",
            minPrice: "",
            maxPrice: "",
            sort: "newest"
        });
        fetchSellPosts(1);
    };

    // Handle search submit
    const handleSearch = (e) => {
        e.preventDefault();
        fetchSellPosts(1);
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
            navigate('/login');
            return;
        }

        try {
            setSavingPost(postId);

            if (savedPosts.has(postId)) {
                const response = await axios.delete(`https://zilloway-server-with-ver.vercel.app/api/bookmark/remove-saved-post`, {
                    data: {
                        userId: user.uid,
                        postId: postId,
                        postType: 'sell'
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
                    postType: 'sell'
                });

                if (response.data.success) {
                    setSavedPosts(prev => new Set([...prev, postId]));
                }
            }
        } catch (error) {
            console.error("Error saving post:", error);
            alert("Failed to save post. Please try again.");
        } finally {
            setSavingPost(null);
        }
    };

    // Page change handler
    const handlePageChange = (page) => {
        if (page >= 1 && page <= pagination.totalPages) {
            fetchSellPosts(page);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    // আপডেটেড Navigate to product details (state/city সহ)
    const handleProductClick = (product, e) => {
        if (e) {
            e.stopPropagation();
        }

        const { state, city } = getStateAndCity(product);
        navigate(`/sell-product/${state}/${city}/${product._id}`);
    };

    // Utility Functions
    const capitalizeAndTruncate = (title, maxChars = 15) => {
        if (!title) return "Modern Product";
        const capitalized = title.toLowerCase().split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
        return capitalized.length > maxChars ? capitalized.substring(0, maxChars) + '...' : capitalized;
    };

    const formatPrice = (num) => {
        if (!num) return "0";
        return new Intl.NumberFormat('en-IN').format(num);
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

    const getCityFromAddress = (post) => {
        if (post.location?.address) {
            if (typeof post.location.address === 'string') {
                const parts = post.location.address.split(',');
                return parts[0].trim();
            }
        }
        if (post.location && typeof post.location === 'object') {
            return post.location.city || post.location.City || post.location.town ||
                post.location.Town || post.location.area || post.location.Area || "Unknown Location";
        }
        if (typeof post.location === 'string') {
            const parts = post.location.split(',');
            return parts[0].trim();
        }
        return "Unknown Location";
    };

    const truncateBrand = (text, maxLength = 7) => {
        if (!text) return "";
        return text.length > maxLength
            ? text.substring(0, maxLength) + "..."
            : text;
    };

    if (loading && sellPosts.length === 0) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-pulse flex flex-col items-center">
                    <div className="rounded-full bg-blue-600 h-16 w-16 mb-4"></div>
                    <div className="h-4 bg-blue-600 rounded w-48 mb-2"></div>
                    <div className="h-3 bg-gray-300 rounded w-32"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full mx-auto px-4 md:px-8 lg:px-15 py-10">
            {/* 🔍 Advanced Search Section */}
            <div className="mb-10 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl shadow-sm">
                <form onSubmit={handleSearch} className="max-w-7xl mx-auto">
                    {/* Main Search Bar */}
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                name="search"
                                value={filters.search}
                                onChange={handleFilterChange}
                                placeholder="Search sell products by product name, brand, or description..."
                                className="w-full pl-12 pr-4 py-4 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all text-lg"
                            />
                            <CiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-2xl" />
                        </div>
                        <div className="flex gap-2">
                            <button
                                type="submit"
                                className="px-8 py-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all font-semibold flex items-center gap-2 shadow-lg hover:shadow-xl"
                            >
                                <CiSearch className="text-xl" />
                                Search
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowFilters(!showFilters)}
                                className={`px-6 py-4 rounded-xl border transition-all flex items-center gap-2 font-medium
                                    ${showFilters
                                        ? 'bg-blue-600 text-white border-blue-600'
                                        : 'bg-white text-gray-700 border-gray-300 hover:border-blue-500'}`}
                            >
                                <CiFilter className="text-xl" />
                                Filters
                                {(filters.category || filters.condition || filters.brand || filters.minPrice || filters.maxPrice) && (
                                    <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                        !
                                    </span>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* 📊 Advanced Filters Panel */}
                    {showFilters && (
                        <div className="bg-white p-6 rounded-xl border border-gray-200 mt-4 animate-fadeIn">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-semibold text-lg">Advanced Filters</h3>
                                <button
                                    type="button"
                                    onClick={clearFilters}
                                    className="text-red-600 hover:text-red-700 text-sm font-medium flex items-center gap-1"
                                >
                                    <span>Clear All</span>
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                {/* Brand Filter */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Brand
                                    </label>
                                    <input
                                        type="text"
                                        name="brand"
                                        value={filters.brand}
                                        onChange={handleFilterChange}
                                        placeholder="Enter brand name"
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>

                                {/* Category Filter */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Category
                                    </label>
                                    <select
                                        name="category"
                                        value={filters.category}
                                        onChange={handleFilterChange}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="all">All Categories</option>
                                        {filterOptions.categories.map(cat => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Condition Filter */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Condition
                                    </label>
                                    <select
                                        name="condition"
                                        value={filters.condition}
                                        onChange={handleFilterChange}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        {conditionOptions.map(cond => (
                                            <option key={cond} value={cond}>
                                                {cond === "all" ? "All Conditions" : cond.charAt(0).toUpperCase() + cond.slice(1)}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Sort By */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Sort By
                                    </label>
                                    <select
                                        name="sort"
                                        value={filters.sort}
                                        onChange={handleFilterChange}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        {sortOptions.map(option => (
                                            <option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Price Range - Min */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Min Price ($)
                                    </label>
                                    <input
                                        type="number"
                                        name="minPrice"
                                        value={filters.minPrice}
                                        onChange={handleFilterChange}
                                        placeholder="0"
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>

                                {/* Price Range - Max */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Max Price ($)
                                    </label>
                                    <input
                                        type="number"
                                        name="maxPrice"
                                        value={filters.maxPrice}
                                        onChange={handleFilterChange}
                                        placeholder="Any"
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>
                            </div>

                            {/* Apply Filters Button */}
                            <div className="mt-6 flex justify-end">
                                <button
                                    type="submit"
                                    className="px-8 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-medium flex items-center gap-2"
                                >
                                    <CiFilter />
                                    Apply Filters
                                </button>
                            </div>
                        </div>
                    )}
                </form>
            </div>

            {/* 📦 Products Grid */}
            {sellPosts.length === 0 ? (
                <div className="text-center text-gray-500 text-lg py-20">
                    <div className="flex flex-col items-center justify-center">
                        <svg className="w-24 h-24 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2M4 13h2m8-6h0m0 0v2m0-2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8h0m0 0v2m0-2a2 2 0 100 4m0-4a2 2 0 110 4z" />
                        </svg>
                        <h3 className="text-xl font-semibold text-gray-600 mb-2">No Products Found</h3>
                        <p className="text-gray-500">Try adjusting your search or filter criteria</p>
                        <button
                            onClick={clearFilters}
                            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all"
                        >
                            Clear Filters
                        </button>
                    </div>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 mb-8">
                        {sellPosts.map((post) => {
                            const mainImage = post.images?.find(img => img.isPrimary)?.url ||
                                post.images?.[0]?.url ||
                                post.photos?.find(p => p.isPrimary)?.url ||
                                post.photos?.[0]?.url;

                            const isSaved = savedPosts.has(post._id);
                            const city = getCityFromAddress(post);
                            const productName = post.productName || post.postingTitle || "Modern Product";
                            const brand = post.brand || post.category || "Product";
                            const price = post.price || post.askingPrice || 0;
                            const negotiable = post.negotiable === "true" || post.negotiable === true;
                            const { state, city: formattedCity } = getStateAndCity(post);

                            return (
                                <div
                                    key={post._id}
                                    onClick={(e) => handleProductClick(post, e)}
                                    className="bg-white rounded-2xl hover:border-gray-800 transition-all duration-300 overflow-hidden border border-gray-300 cursor-pointer group relative"
                                >
                                    {/* Save Button */}
                                    <button
                                        onClick={(e) => handleSavePost(post._id, e)}
                                        disabled={savingPost === post._id}
                                        className={`absolute top-3 right-3 z-20 w-10 h-10 flex items-center justify-center rounded-full transition-all duration-300 ${isSaved
                                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                                            : 'bg-white/90 text-gray-600 hover:bg-white hover:text-blue-600'
                                            } shadow-lg backdrop-blur-sm`}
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
                                    {post.paymentInfo?.amount && (
                                        <span className="absolute top-12 right-3 bg-blue-600 text-white text-xs font-semibold px-2 py-1 rounded z-10">
                                            Premium
                                        </span>
                                    )}

                                    {/* Image */}
                                    <div className="relative w-full h-58">
                                        {mainImage ? (
                                            <img
                                                src={mainImage}
                                                alt={productName}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400">
                                                No Image
                                            </div>
                                        )}
                                    </div>

                                    {/* Content */}
                                    <div className="px-6 py-4 pb-6">
                                        <div className="text-[11px] uppercase text-gray-500 font-medium flex justify-between items-center mb-1">
                                            <span className="text-caption text-neutral-500 text-[14px] uppercase tracking-wider">
                                                {truncateBrand(brand)}
                                            </span>
                                            <span className="flex gap-1 items-center text-caption text-neutral-500 text-[11px]">
                                                <FaLocationDot className="text-black text-xs" />
                                                {city}
                                            </span>
                                        </div>

                                        <h2 className="text-2xl font-semibold text-title text-neutral-900 mb-3 group-hover:text-blue-600 transition-colors duration-300">
                                            {capitalizeAndTruncate(productName)}
                                        </h2>

                                        <div className="flex flex-row justify-between items-center mb-3">
                                            <p className="text-4xl text-headline text-neutral-900 font-light">
                                                ${formatPrice(price)}
                                            </p>
                                            <div className="flex items-center text-sm text-gray-600">
                                                <span className="flex items-center">
                                                    <FaStar className="text-yellow-400" />
                                                    <span className="ml-1 font-medium text-gray-800">
                                                        {post.rating || 4.5}
                                                    </span>
                                                </span>
                                                <span className="ml-1">({post.ratedBy || 24})</span>
                                            </div>
                                        </div>

                                        <div className="flex justify-between items-center mb-3">
                                            <p className="text-sm text-gray-500 capitalize">
                                                {post.condition || "New"}
                                            </p>
                                            {negotiable && (
                                                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                                                    Negotiable
                                                </span>
                                            )}
                                        </div>

                                        <p className="text-gray-700 text-sm mb-4 line-clamp-2">
                                            {post.description?.slice(0, 80)}...
                                        </p>

                                        <div className="flex justify-between text-xs text-gray-500 mb-4">
                                            <div className="flex flex-row gap-1 items-center">
                                                <CiCalendar />
                                                <span>{getTimeAgo(post.createdAt)}</span>
                                            </div>
                                            <span className="flex items-center">
                                                <CiSearch className="text-base" />
                                                {post.views || 0} views
                                            </span>
                                        </div>

                                        <div className="space-y-2 mb-4 text-xs text-gray-600">
                                            {post.phoneNumber && (
                                                <div className="flex justify-between">
                                                    <span>Contact:</span>
                                                    <span className="font-medium text-gray-700">
                                                        {post.hideNumber === "true" || post.hideNumber === true
                                                            ? `${post.phoneNumber.slice(0, 4)}${'×'.repeat(post.phoneNumber.length - 4)}`
                                                            : post.phoneNumber}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Hidden state/city info for debugging */}
                                        <div className="hidden text-xs text-gray-400 mb-2">
                                            <span>State: {state}</span>
                                            <span className="ml-2">City: {formattedCity}</span>
                                        </div>

                                        <div className="mt-4">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleProductClick(post, e);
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

                    {/* 📄 Pagination */}
                    {pagination.totalPages > 1 && (
                        <div className="flex flex-col items-center mt-12">
                            <div className="flex justify-center items-center space-x-2">
                                <button
                                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                                    disabled={pagination.currentPage === 1}
                                    className={`px-6 py-2 rounded-lg font-medium transition-all ${pagination.currentPage === 1
                                        ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                                        : "bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg"
                                        }`}
                                >
                                    Previous
                                </button>

                                <div className="flex items-center space-x-1">
                                    {[...Array(pagination.totalPages)].map((_, i) => {
                                        const pageNum = i + 1;
                                        if (
                                            pageNum === 1 ||
                                            pageNum === pagination.totalPages ||
                                            (pageNum >= pagination.currentPage - 2 &&
                                                pageNum <= pagination.currentPage + 2)
                                        ) {
                                            return (
                                                <button
                                                    key={pageNum}
                                                    onClick={() => handlePageChange(pageNum)}
                                                    className={`w-10 h-10 rounded-lg font-medium transition-all ${pagination.currentPage === pageNum
                                                        ? "bg-blue-600 text-white shadow-md"
                                                        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                                                        }`}
                                                >
                                                    {pageNum}
                                                </button>
                                            );
                                        } else if (
                                            pageNum === pagination.currentPage - 3 ||
                                            pageNum === pagination.currentPage + 3
                                        ) {
                                            return <span key={pageNum} className="px-2">...</span>;
                                        }
                                        return null;
                                    })}
                                </div>

                                <button
                                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                                    disabled={pagination.currentPage === pagination.totalPages}
                                    className={`px-6 py-2 rounded-lg font-medium transition-all ${pagination.currentPage === pagination.totalPages
                                        ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                                        : "bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg"
                                        }`}
                                >
                                    Next
                                </button>
                            </div>

                            <div className="mt-4 text-sm text-gray-600">
                                Page {pagination.currentPage} of {pagination.totalPages}
                                <span className="ml-2">
                                    • {pagination.totalProducts} products total
                                </span>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default SellPgaeInBuy;