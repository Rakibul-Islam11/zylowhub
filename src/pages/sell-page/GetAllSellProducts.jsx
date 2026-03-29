import { useContext, useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import { CiCalendar, CiSearch, CiFilter } from "react-icons/ci";
import { MdKeyboardArrowRight, MdClose } from "react-icons/md";
import { FaBookmark, FaRegBookmark, FaStar } from "react-icons/fa";
import { FaLocationDot } from 'react-icons/fa6';
import { authContext } from "../../all-contextApi/auth-context/AuthProviderFirebase";
import PageHead from "../PageHead";

const GetAllSellProducts = () => {
    const { user } = useContext(authContext);
    const navigate = useNavigate();
    const location = useLocation();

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

    // পোস্ট থেকে city বের করার ফাংশন
    const getCityFromProduct = (product) => {
        let city = 'unknown';

        if (product.location) {
            if (typeof product.location === 'object') {
                // location অবজেক্ট থেকে city বের করার চেষ্টা
                city = formatUrlSegment(
                    product.location.city ||
                    product.location.City ||
                    product.location.town ||
                    product.location.Town ||
                    product.location.area ||
                    product.location.Area ||
                    'unknown'
                );
            } else if (typeof product.location === 'string') {
                // location স্ট্রিং হলে সেটাকে city হিসেবে ধরা
                const parts = product.location.split(',');
                city = formatUrlSegment(parts[0]);
            }
        }

        // address থেকে city বের করার চেষ্টা
        if (product.location?.address && city === 'unknown') {
            if (typeof product.location.address === 'string') {
                const parts = product.location.address.split(',');
                city = formatUrlSegment(parts[0]);
            }
        }

        return city;
    };

    // 🔍 Search & Filter States
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCity, setSelectedCity] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("");
    const [selectedCondition, setSelectedCondition] = useState("");
    const [priceRange, setPriceRange] = useState({ min: "", max: "" });
    const [sortBy, setSortBy] = useState("newest");
    const [showFilters, setShowFilters] = useState(false);

    // 📦 Data States
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [savedPosts, setSavedPosts] = useState(new Set());
    const [savingPost, setSavingPost] = useState(null);
    const [filterOptions, setFilterOptions] = useState({
        cities: [],
        categories: [],
        totalCount: 0
    });

    // 📄 Pagination
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalProducts: 0,
        hasNextPage: false,
        hasPrevPage: false
    });

    // 🎯 Category & Condition Options
    const conditionOptions = ["all", "new", "used", "refurbished"];
    const sortOptions = [
        { value: "newest", label: "Newest First" },
        { value: "oldest", label: "Oldest First" },
        { value: "price-low", label: "Price: Low to High" },
        { value: "price-high", label: "Price: High to Low" },
        { value: "views", label: "Most Viewed" }
    ];

    // URL থেকে search params পড়া
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        setSearchTerm(params.get("search") || "");
        setSelectedCity(params.get("city") || "");
        setSelectedCategory(params.get("category") || "");
        setSelectedCondition(params.get("condition") || "all");
        setSortBy(params.get("sort") || "newest");
        setPriceRange({
            min: params.get("minPrice") || "",
            max: params.get("maxPrice") || ""
        });
    }, [location.search]);

    // Initial Load
    useEffect(() => {
        fetchProducts(1);
        if (user?.uid) fetchSavedPosts();
    }, []);

    // 🔍 Search & Filter Function
    const fetchProducts = async (page = 1) => {
        try {
            setLoading(true);

            // Build Query String
            const params = new URLSearchParams();
            if (searchTerm) params.append("search", searchTerm);
            if (selectedCity && selectedCity !== "all") params.append("city", selectedCity);
            if (selectedCategory && selectedCategory !== "all") params.append("category", selectedCategory);
            if (selectedCondition && selectedCondition !== "all") params.append("condition", selectedCondition);
            if (priceRange.min) params.append("minPrice", priceRange.min);
            if (priceRange.max) params.append("maxPrice", priceRange.max);
            params.append("sortBy", sortBy);
            params.append("page", page);
            params.append("limit", 9);

            // Update URL
            navigate(`?${params.toString()}`, { replace: true });

            // API Call
            const res = await axios.get(
                `https://zilloway-server-with-ver.vercel.app/api/sell-products/search-sell-products?${params.toString()}`
            );

            if (res.data.success) {
                setProducts(res.data.data.products);
                setPagination(res.data.data.pagination);
                setFilterOptions(res.data.data.filters);
            }

        } catch (error) {
            console.error("Error fetching products:", error);
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    // 💾 Fetch Saved Posts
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

    // ❤️ Handle Save/Unsave
    const handleSavePost = async (productId, e) => {
        e.stopPropagation();
        if (!user) {
            alert("Please login to save posts");
            navigate('/login');
            return;
        }

        try {
            setSavingPost(productId);

            if (savedPosts.has(productId)) {
                const response = await axios.delete(`https://zilloway-server-with-ver.vercel.app/api/bookmark/remove-saved-post`, {
                    data: { userId: user.uid, postId: productId, postType: 'sell' }
                });
                if (response.data.success) {
                    setSavedPosts(prev => {
                        const newSet = new Set(prev);
                        newSet.delete(productId);
                        return newSet;
                    });
                }
            } else {
                const response = await axios.post(`https://zilloway-server-with-ver.vercel.app/api/bookmark/save-post`, {
                    userId: user.uid, postId: productId, postType: 'sell'
                });
                if (response.data.success) {
                    setSavedPosts(prev => new Set(prev.add(productId)));
                }
            }
        } catch (error) {
            console.error("Error saving post:", error);
            alert("Failed to save post. Please try again.");
        } finally {
            setSavingPost(null);
        }
    };

    // 🔄 Clear All Filters
    const clearFilters = () => {
        setSearchTerm("");
        setSelectedCity("");
        setSelectedCategory("");
        setSelectedCondition("");
        setPriceRange({ min: "", max: "" });
        setSortBy("newest");
        navigate("/all-sell-products");
        fetchProducts(1);
    };

    // 🎯 Handle Search Submit
    const handleSearch = (e) => {
        e.preventDefault();
        fetchProducts(1);
    };

    // 📄 Page Change
    const handlePageChange = (page) => {
        if (page >= 1 && page <= pagination.totalPages) {
            fetchProducts(page);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    // আপডেটেড Navigate to Product Details (শুধু city এবং id)
    const handleProductClick = (product) => {
        const city = getCityFromProduct(product);
        navigate(`/sell-product/${city}/${product._id}`);
    };

    // ✨ Utility Functions
    const capitalizeAndTruncate = (title, maxChars = 15) => {
        if (!title) return "Modern Product";
        const capitalized = title.toLowerCase().split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
        return capitalized.length > maxChars ? capitalized.substring(0, maxChars) + '...' : capitalized;
    };

    const formatPrice = (num) => {
        if (!num) return "$0";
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

    const getCityFromAddress = (address) => {
        if (!address) return "Unknown Location";
        if (typeof address === 'string') {
            const parts = address.split(',');
            return parts[0].trim();
        }
        if (typeof address === 'object') {
            return address.city || address.City || address.town || address.Town ||
                address.area || address.Area || "Unknown Location";
        }
        return "Unknown Location";
    };

    if (loading && products.length === 0) {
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
            <PageHead title="zylowhub | For-Sells" />

            {/* 🔍 Advanced Search Section */}
            <div className="mb-10 bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-2xl shadow-sm">
                <form onSubmit={handleSearch} className="max-w-7xl mx-auto">
                    {/* Main Search Bar */}
                    <div className="flex flex-col md:flex-row gap-4 mb-4">
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search by product name, brand, or description..."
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
                                {(selectedCity || selectedCategory || selectedCondition || priceRange.min || priceRange.max) && (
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
                                    <MdClose className="text-lg" />
                                    Clear All
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                {/* City Filter */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Location
                                    </label>
                                    <select
                                        value={selectedCity}
                                        onChange={(e) => setSelectedCity(e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="all">All Cities</option>
                                        {filterOptions.cities.map(city => (
                                            <option key={city} value={city}>{city}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Category Filter */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Category
                                    </label>
                                    <select
                                        value={selectedCategory}
                                        onChange={(e) => setSelectedCategory(e.target.value)}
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
                                        value={selectedCondition}
                                        onChange={(e) => setSelectedCondition(e.target.value)}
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
                                        value={sortBy}
                                        onChange={(e) => setSortBy(e.target.value)}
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
                                        value={priceRange.min}
                                        onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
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
                                        value={priceRange.max}
                                        onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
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

                {/* Search Results Summary */}
                {!loading && (
                    <div className="mt-4 text-sm text-gray-600">
                        Found <span className="font-bold text-blue-600">{pagination.totalProducts}</span> products
                        {searchTerm && ` matching "${searchTerm}"`}
                        {selectedCity && selectedCity !== "all" && ` in ${selectedCity}`}
                        {selectedCategory && selectedCategory !== "all" && ` • ${selectedCategory}`}
                    </div>
                )}
            </div>

            {/* 📦 Products Grid */}
            {products.length === 0 ? (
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
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                        {products.map((product) => {
                            const mainImage = product.images?.find(img => img.isPrimary)?.url || product.images?.[0]?.url;
                            const isSaved = savedPosts.has(product._id);
                            const city = getCityFromAddress(product.location?.address || product.location);
                            const cityForUrl = getCityFromProduct(product);

                            return (
                                <div
                                    key={product._id}
                                    onClick={() => handleProductClick(product)}
                                    className="bg-white rounded-2xl hover:border-gray-800 transition-all duration-300 overflow-hidden border border-gray-300 cursor-pointer group relative"
                                >
                                    {/* Save Button */}
                                    <button
                                        onClick={(e) => handleSavePost(product._id, e)}
                                        disabled={savingPost === product._id}
                                        className={`absolute top-3 right-3 z-20 w-10 h-10 flex items-center justify-center rounded-full transition-all duration-300 ${isSaved
                                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                                            : 'bg-white/90 text-gray-600 hover:bg-white hover:text-blue-600'
                                            } shadow-lg backdrop-blur-sm`}
                                    >
                                        {savingPost === product._id ? (
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        ) : isSaved ? (
                                            <FaBookmark className="text-sm" />
                                        ) : (
                                            <FaRegBookmark className="text-sm" />
                                        )}
                                    </button>

                                    {/* Premium Badge */}
                                    {product.payment?.isPaidPost === true && (
                                        <span className="absolute top-12 right-3 bg-blue-600 text-white text-xs font-semibold px-2 py-1 rounded z-10">
                                            Premium
                                        </span>
                                    )}

                                    {/* Image */}
                                    <div className="relative w-full h-58">
                                        {mainImage ? (
                                            <img
                                                src={mainImage}
                                                alt={product.productName}
                                                className="w-full h-full object-cover p-5 group-hover:scale-105 transition-transform duration-300"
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
                                                {product.category || "Product"}
                                            </span>
                                            <span className="flex gap-1 items-center text-caption text-neutral-500 text-[11px]">
                                                <FaLocationDot className="text-black text-xs" />
                                                {city}
                                            </span>
                                        </div>

                                        <h2 className="text-2xl font-semibold text-title text-neutral-900 mb-3 group-hover:text-blue-600 transition-colors duration-300">
                                            {capitalizeAndTruncate(product.productName)}
                                        </h2>

                                        <div className="flex flex-row justify-between items-center mb-3">
                                            <p className="text-4xl text-headline text-neutral-900 font-light">
                                                ${formatPrice(product.price || 0)}
                                            </p>
                                            <div className="flex items-center text-sm text-gray-600">
                                                <span className="flex items-center">
                                                    <FaStar className="text-yellow-400" />
                                                    <span className="ml-1 font-medium text-gray-800">
                                                        {product.rating || 0}
                                                    </span>
                                                </span>
                                                <span className="ml-1">({product.ratedBy || 0})</span>
                                            </div>
                                        </div>

                                        <div className="flex justify-between items-center mb-3">
                                            <p className="text-sm text-gray-500 capitalize">
                                                {product.brand || "Unknown Brand"}
                                            </p>
                                            {product.negotiable === "true" && (
                                                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                                                    Negotiable
                                                </span>
                                            )}
                                        </div>

                                        <p className="text-gray-700 text-sm mb-4 line-clamp-2">
                                            {product.description?.slice(0, 80)}...
                                        </p>

                                        <div className="flex justify-between text-xs text-gray-500 mb-4">
                                            <div className="flex flex-row gap-1 items-center">
                                                <CiCalendar />
                                                <span>{getTimeAgo(product.createdAt)}</span>
                                            </div>
                                            <span className="flex items-center">
                                                <CiSearch className="text-base" />
                                                {product.views || 0} views
                                            </span>
                                        </div>

                                        {/* Hidden city info for debugging */}
                                        <div className="hidden text-xs text-gray-400 mb-2">
                                            <span>City for URL: {cityForUrl}</span>
                                        </div>

                                        <div className="space-y-2 mb-4 text-xs text-gray-600">
                                            <div className="flex justify-between">
                                                <span>Listed By:</span>
                                                <span className="font-medium text-gray-700">
                                                    {product.listedBy || "Unknown"}
                                                </span>
                                            </div>
                                            {product.phoneNumber && (
                                                <div className="flex justify-between">
                                                    <span>Contact:</span>
                                                    <span className="font-medium text-gray-700">
                                                        {product.hideNumber === "true"
                                                            ? `${product.phoneNumber.slice(0, 4)}${'×'.repeat(product.phoneNumber.length - 4)}`
                                                            : product.phoneNumber}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="mt-4">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleProductClick(product);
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
                                    disabled={!pagination.hasPrevPage}
                                    className={`px-6 py-2 rounded-lg font-medium transition-all ${!pagination.hasPrevPage
                                        ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                                        : "bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg"
                                        }`}
                                >
                                    Previous
                                </button>

                                <div className="flex items-center space-x-1">
                                    {[...Array(pagination.totalPages)].map((_, i) => {
                                        const pageNum = i + 1;
                                        // Show limited page numbers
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
                                    disabled={!pagination.hasNextPage}
                                    className={`px-6 py-2 rounded-lg font-medium transition-all ${!pagination.hasNextPage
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

export default GetAllSellProducts;