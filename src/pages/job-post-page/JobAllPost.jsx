import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authContext } from "../../all-contextApi/auth-context/AuthProviderFirebase";
import {
    FaBookmark,
    FaRegBookmark,
    FaMapMarkerAlt,
    FaDollarSign,
    FaCalendarAlt,
    FaEye,
    FaUsers,
    FaBriefcase,
    FaTag,
    FaClock,
    FaCheckCircle,
    FaSearch,
    FaFilter,
    FaTimes,
    FaSortAmountDown,
    FaPlusCircle
} from "react-icons/fa";
import { MdLocationOn, MdCategory, MdWork, MdClose, MdPostAdd } from "react-icons/md";
import { GiMoneyStack } from "react-icons/gi";
import { BsFillCalendarDateFill } from "react-icons/bs";
import axios from "axios";
import PageHead from "../PageHead";

const JobAllPost = () => {
    const { user, userProfile } = useContext(authContext);
    const [posts, setPosts] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalPosts, setTotalPosts] = useState(0);
    const [loading, setLoading] = useState(true);
    const [savedPosts, setSavedPosts] = useState(new Set());
    const [savingPost, setSavingPost] = useState(null);
    const [showFilters, setShowFilters] = useState(false);
    const limit = 9; // 3x3 grid এর জন্য 9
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

    // 🔍 Search & Filter States
    const [filters, setFilters] = useState({
        search: "",
        location: "",
        country: "",
        state: "",
        city: "",
        category: "",
        subcategory: "",
        jobType: "",
        minSalary: "",
        maxSalary: "",
        sortBy: "newest"
    });

    // Filter options from API
    const [filterOptions, setFilterOptions] = useState({
        categories: [],
        subcategories: [],
        jobTypes: ["Full-time", "Part-time", "Contract", "Internship", "Remote"],
        locations: []
    });

    // Job type options
    const jobTypeOptions = ["Full-time", "Part-time", "Contract", "Internship", "Remote", "Hybrid"];

    // Sort options
    const sortOptions = [
        { value: "newest", label: "Newest First" },
        { value: "oldest", label: "Oldest First" },
        { value: "salary-low", label: "Salary: Low to High" },
        { value: "salary-high", label: "Salary: High to Low" },
        { value: "views", label: "Most Viewed" }
    ];

    // পোস্ট থেকে state এবং city বের করার ফাংশন
    const getStateAndCity = (post) => {
        let state = 'unknown';
        let city = 'unknown';

        if (post.location) {
            if (typeof post.location === 'object') {
                state = formatUrlSegment(post.location.state || post.location.country || 'unknown');
                city = formatUrlSegment(post.location.city || post.location.state || 'unknown');
            } else {
                // যদি location স্ট্রিং হয়
                city = formatUrlSegment(post.location);
            }
        }

        return { state, city };
    };

    // Fetch posts from backend with filters
    const fetchPosts = async () => {
        try {
            setLoading(true);

            // Build query params
            const params = new URLSearchParams();
            params.append("page", page);
            params.append("limit", limit);

            // Add filters to params if they exist
            if (filters.search) params.append("search", filters.search);
            if (filters.location) params.append("location", filters.location);
            if (filters.country) params.append("country", filters.country);
            if (filters.state) params.append("state", filters.state);
            if (filters.city) params.append("city", filters.city);
            if (filters.category) params.append("category", filters.category);
            if (filters.subcategory) params.append("subcategory", filters.subcategory);
            if (filters.jobType) params.append("jobType", filters.jobType);
            if (filters.minSalary) params.append("minSalary", filters.minSalary);
            if (filters.maxSalary) params.append("maxSalary", filters.maxSalary);
            if (filters.sortBy) params.append("sortBy", filters.sortBy);

            const res = await fetch(
                `https://zilloway-server-with-ver.vercel.app/api/for-job/search-job-posts?${params.toString()}`
            );

            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }

            const data = await res.json();

            if (data.success) {
                setPosts(data.data?.jobPosts || []);
                setTotalPages(data.data?.pagination?.totalPages || 1);
                setTotalPosts(data.data?.pagination?.totalPosts || 0);

                // Update filter options from response
                if (data.data?.filters) {
                    setFilterOptions(prev => ({
                        ...prev,
                        ...data.data.filters
                    }));
                }
            } else {
                console.error('API Error:', data.message);
                setPosts([]);
            }
        } catch (err) {
            console.error('Error fetching posts:', err);
            setPosts([]);
        } finally {
            setLoading(false);
        }
    };

    // Fetch user's saved posts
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

    // Handle filter change
    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({
            ...prev,
            [name]: value
        }));
        // Reset to page 1 when filter changes
        setPage(1);
    };

    // Handle search submit
    const handleSearch = (e) => {
        e.preventDefault();
        setPage(1);
        fetchPosts();
    };

    // Clear all filters
    const clearFilters = () => {
        setFilters({
            search: "",
            location: "",
            country: "",
            state: "",
            city: "",
            category: "",
            subcategory: "",
            jobType: "",
            minSalary: "",
            maxSalary: "",
            sortBy: "newest"
        });
        setPage(1);
        fetchPosts();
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
                        postType: 'job'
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
                    postType: 'job'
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
        fetchPosts();
    }, [page, filters.sortBy]); // Re-fetch when page or sortBy changes

    useEffect(() => {
        if (user?.uid) {
            fetchSavedPosts();
        }
    }, [user]);

    // আপডেটেড Job details page এ navigate করার ফাংশন (state/city সহ)
    const handleJobClick = (job, e) => {
        if (e) {
            e.stopPropagation();
        }

        const { state, city } = getStateAndCity(job);
        navigate(`/job/${state}/${city}/${job._id}`);
    };

    // Navigate to post job page
    const handlePostJob = () => {
        navigate('/post-job');
    };

    // Pagination buttons এর জন্য array create করা
    const getPageNumbers = () => {
        const pages = [];
        const maxVisiblePages = 5;

        let startPage = Math.max(1, page - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pages.push(i);
        }

        return pages;
    };

    // Calculate time ago
    const getTimeAgo = (dateString) => {
        if (!dateString) return "Recently";

        try {
            const date = new Date(dateString);
            const now = new Date();
            const diffTime = Math.abs(now - date);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays === 1) return "1 day ago";
            if (diffDays < 7) return `${diffDays} days ago`;
            if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
            return `${Math.ceil(diffDays / 30)} months ago`;
        } catch (error) {
            return "Recently";
        }
    };

    // Format salary range
    const formatSalary = (salaryRange) => {
        if (!salaryRange) return "Not specified";

        const { min, max, currency } = salaryRange;
        const currencySymbol = currency === 'USD' ? '$' : currency || '$';

        if (min && max) {
            return `${currencySymbol}${min.toLocaleString()} - ${currencySymbol}${max.toLocaleString()}`;
        } else if (min) {
            return `${currencySymbol}${min.toLocaleString()}+`;
        } else if (max) {
            return `Up to ${currencySymbol}${max.toLocaleString()}`;
        }

        return "Not specified";
    };

    // Get location string
    const getLocationString = (location) => {
        if (!location) return "Remote";

        const parts = [];
        if (location.city) parts.push(location.city);
        if (location.state) parts.push(location.state);
        if (location.country) parts.push(location.country);

        return parts.length > 0 ? parts.join(', ') : "Remote";
    };

    // Get category name
    const getCategoryName = (category) => {
        if (!category) return "Uncategorized";
        if (typeof category === 'object') {
            return category.name || "Uncategorized";
        }
        return category;
    };

    // Get subcategory
    const getSubcategory = (category) => {
        if (!category || typeof category !== 'object') return null;
        return category.subcategory || null;
    };

    // Count active filters
    const getActiveFilterCount = () => {
        let count = 0;
        if (filters.search) count++;
        if (filters.location) count++;
        if (filters.country) count++;
        if (filters.state) count++;
        if (filters.city) count++;
        if (filters.category) count++;
        if (filters.subcategory) count++;
        if (filters.jobType) count++;
        if (filters.minSalary) count++;
        if (filters.maxSalary) count++;
        return count;
    };

    if (loading && posts.length === 0) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <div className="text-xl font-semibold text-gray-600">Loading jobs...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
            <PageHead title="zylowhub | Jobs" />

            {/* 🟢 Header with Title and Post Job Button */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Find Your Dream Job</h1>

                {/* Post a Job Button */}
                <button
                    onClick={handlePostJob}
                    className="w-full sm:w-auto bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-6 py-3 rounded-xl font-semibold text-sm sm:text-base transition-all duration-200 transform hover:scale-105 shadow-lg flex items-center justify-center gap-2 group"
                >
                    <MdPostAdd className="text-xl group-hover:rotate-12 transition-transform" />
                    <span>Post a Job</span>
                </button>
            </div>

            {/* 🔍 Search and Filter Section */}
            <div className="bg-white rounded-xl shadow-md p-4 mb-6">
                {/* Search Bar */}
                <form onSubmit={handleSearch} className="mb-4">
                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                name="search"
                                value={filters.search}
                                onChange={handleFilterChange}
                                placeholder="Search by job title, description, or requirements..."
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm sm:text-base"
                            />
                            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm sm:text-base" />
                        </div>
                        <div className="flex gap-2">
                            <button
                                type="submit"
                                className="flex-1 sm:flex-none px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-medium flex items-center justify-center gap-2 text-sm sm:text-base"
                            >
                                <FaSearch />
                                Search
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowFilters(!showFilters)}
                                className={`px-4 py-3 rounded-lg border transition-all flex items-center justify-center gap-2 text-sm sm:text-base ${showFilters
                                    ? 'bg-blue-600 text-white border-blue-600'
                                    : 'bg-white text-gray-700 border-gray-300 hover:border-blue-500'
                                    }`}
                            >
                                <FaFilter />
                                <span className="hidden sm:inline">Filters</span>
                                {getActiveFilterCount() > 0 && (
                                    <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                        {getActiveFilterCount()}
                                    </span>
                                )}
                            </button>
                        </div>
                    </div>
                </form>

                {/* Filters Panel */}
                {showFilters && (
                    <div className="border-t pt-4 mt-2">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-semibold text-gray-800">Advanced Filters</h3>
                            <button
                                onClick={clearFilters}
                                className="text-red-600 hover:text-red-700 text-sm font-medium flex items-center gap-1"
                            >
                                <MdClose className="text-lg" />
                                Clear All
                            </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {/* Location Filter */}
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                                    Location
                                </label>
                                <input
                                    type="text"
                                    name="location"
                                    value={filters.location}
                                    onChange={handleFilterChange}
                                    placeholder="City, state, or country"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                                />
                            </div>

                            {/* Country Filter */}
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                                    Country
                                </label>
                                <input
                                    type="text"
                                    name="country"
                                    value={filters.country}
                                    onChange={handleFilterChange}
                                    placeholder="e.g., USA, Canada"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                                />
                            </div>

                            {/* State Filter */}
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                                    State
                                </label>
                                <input
                                    type="text"
                                    name="state"
                                    value={filters.state}
                                    onChange={handleFilterChange}
                                    placeholder="e.g., California"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                                />
                            </div>

                            {/* City Filter */}
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                                    City
                                </label>
                                <input
                                    type="text"
                                    name="city"
                                    value={filters.city}
                                    onChange={handleFilterChange}
                                    placeholder="e.g., New York"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                                />
                            </div>

                            {/* Category Filter */}
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                                    Category
                                </label>
                                <select
                                    name="category"
                                    value={filters.category}
                                    onChange={handleFilterChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                                >
                                    <option value="">All Categories</option>
                                    {filterOptions.categories.map((cat, index) => (
                                        <option key={index} value={cat}>
                                            {cat}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Job Type Filter */}
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                                    Job Type
                                </label>
                                <select
                                    name="jobType"
                                    value={filters.jobType}
                                    onChange={handleFilterChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                                >
                                    <option value="">All Types</option>
                                    {jobTypeOptions.map((type, index) => (
                                        <option key={index} value={type}>
                                            {type}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Min Salary */}
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                                    Min Salary ($)
                                </label>
                                <input
                                    type="number"
                                    name="minSalary"
                                    value={filters.minSalary}
                                    onChange={handleFilterChange}
                                    placeholder="50000"
                                    min="0"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                                />
                            </div>

                            {/* Max Salary */}
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                                    Max Salary ($)
                                </label>
                                <input
                                    type="number"
                                    name="maxSalary"
                                    value={filters.maxSalary}
                                    onChange={handleFilterChange}
                                    placeholder="100000"
                                    min="0"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                                />
                            </div>

                            {/* Sort By */}
                            <div className="sm:col-span-2 lg:col-span-1">
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                                    <FaSortAmountDown className="inline mr-1" />
                                    Sort By
                                </label>
                                <select
                                    name="sortBy"
                                    value={filters.sortBy}
                                    onChange={handleFilterChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                                >
                                    {sortOptions.map(option => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Apply Filters Button (for mobile) */}
                        <div className="mt-4 sm:hidden">
                            <button
                                onClick={() => {
                                    setPage(1);
                                    fetchPosts();
                                    setShowFilters(false);
                                }}
                                className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg font-medium"
                            >
                                Apply Filters
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Job Posts Grid */}
            {posts.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                    <FaBriefcase className="text-6xl text-gray-400 mx-auto mb-4" />
                    <div className="text-gray-500 text-lg mb-4">No job posts found.</div>
                    <button
                        onClick={clearFilters}
                        className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                        Clear Filters
                    </button>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6 mb-8">
                        {posts.map((post) => {
                            const isSaved = savedPosts.has(post._id);
                            const location = getLocationString(post.location);
                            const categoryName = getCategoryName(post.category);
                            const subcategory = getSubcategory(post.category);
                            const timeAgo = getTimeAgo(post.createdAt?.$date || post.createdAt);
                            const salary = formatSalary(post.salaryRange);
                            const { state, city } = getStateAndCity(post);

                            return (
                                <div
                                    key={post._id}
                                    onClick={(e) => handleJobClick(post, e)}
                                    className="bg-white rounded-lg sm:rounded-xl shadow-md hover:shadow-xl transition-all duration-300 border border-gray-200 overflow-hidden cursor-pointer group relative flex flex-col h-full"
                                >
                                    {/* Premium Badge - if applicable */}
                                    {post.isPremiumUser && (
                                        <div className="absolute top-2 left-2 z-10">
                                            <span className="bg-gradient-to-r from-purple-500 to-blue-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                                                ⭐ PREMIUM
                                            </span>
                                        </div>
                                    )}

                                    {/* Save Button */}
                                    <button
                                        onClick={(e) => handleSavePost(post._id, e)}
                                        disabled={savingPost === post._id}
                                        className={`absolute top-2 right-2 z-20 w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-full transition-all duration-300 ${isSaved
                                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                                            : 'bg-white/90 text-gray-600 hover:bg-white hover:text-blue-600'
                                            } shadow-lg backdrop-blur-sm`}
                                        title={isSaved ? "Remove from saved" : "Save post"}
                                    >
                                        {savingPost === post._id ? (
                                            <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        ) : isSaved ? (
                                            <FaBookmark className="text-xs sm:text-sm" />
                                        ) : (
                                            <FaRegBookmark className="text-xs sm:text-sm" />
                                        )}
                                    </button>

                                    {/* Card Header - Gradient Background */}
                                    <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-3 sm:px-4 py-3 sm:py-4">
                                        <h2 className="font-bold text-base sm:text-lg text-white mb-1 line-clamp-2">
                                            {post.jobTitle || "Untitled Job"}
                                        </h2>

                                        {/* Category & Subcategory */}
                                        <div className="flex flex-wrap items-center gap-1 sm:gap-2 mt-1 sm:mt-2">
                                            <span className="inline-flex items-center px-1.5 sm:px-2 py-0.5 sm:py-1 bg-white/20 rounded-md">
                                                <MdCategory className="text-white text-xs mr-1" />
                                                <span className="text-white text-xs font-medium">{categoryName}</span>
                                            </span>
                                            {subcategory && (
                                                <span className="inline-flex items-center px-1.5 sm:px-2 py-0.5 sm:py-1 bg-white/20 rounded-md">
                                                    <MdWork className="text-white text-xs mr-1" />
                                                    <span className="text-white text-xs font-medium">{subcategory}</span>
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Card Body */}
                                    <div className="p-3 sm:p-4 flex flex-col flex-grow">
                                        {/* Location */}
                                        <div className="flex items-start mb-2">
                                            <MdLocationOn className="text-red-500 mt-0.5 mr-1 flex-shrink-0 text-sm sm:text-base" />
                                            <div className="flex-1">
                                                <p className="text-gray-700 text-xs sm:text-sm font-medium line-clamp-1">{location}</p>
                                                {post.location?.streetAddress && (
                                                    <p className="text-gray-500 text-xs mt-0.5 line-clamp-1">{post.location.streetAddress}</p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Job Description (truncated) */}
                                        <div className="mb-2 sm:mb-3">
                                            <p className="text-gray-600 text-xs sm:text-sm line-clamp-2">
                                                {post.jobDescription || "No description available"}
                                            </p>
                                        </div>

                                        {/* Requirements Preview */}
                                        {post.jobRequirements && post.jobRequirements.length > 0 && (
                                            <div className="mb-2 sm:mb-3">
                                                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                                                    Key Requirements
                                                </h3>
                                                <div className="flex flex-wrap gap-1">
                                                    {post.jobRequirements.slice(0, 2).map((req, index) => (
                                                        <span
                                                            key={index}
                                                            className="text-xs bg-gray-100 text-gray-700 px-1.5 py-0.5 rounded"
                                                        >
                                                            {req.length > 15 ? req.slice(0, 15) + '...' : req}
                                                        </span>
                                                    ))}
                                                    {post.jobRequirements.length > 2 && (
                                                        <span className="text-xs text-blue-600 font-medium">
                                                            +{post.jobRequirements.length - 2}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        {/* Salary & Stats Grid */}
                                        <div className="grid grid-cols-2 gap-2 mb-2 sm:mb-3">
                                            {/* Salary */}
                                            <div className="bg-green-50 rounded-lg p-1.5 sm:p-2">
                                                <div className="flex items-center text-green-700">
                                                    <GiMoneyStack className="mr-1 text-xs" />
                                                    <span className="text-xs font-semibold">Salary</span>
                                                </div>
                                                <p className="text-green-800 font-bold text-xs sm:text-sm mt-0.5 truncate">
                                                    {salary}
                                                </p>
                                            </div>

                                            {/* Posted Date */}
                                            <div className="bg-blue-50 rounded-lg p-1.5 sm:p-2">
                                                <div className="flex items-center text-blue-700">
                                                    <FaCalendarAlt className="mr-1 text-xs" />
                                                    <span className="text-xs font-semibold">Posted</span>
                                                </div>
                                                <p className="text-blue-800 font-medium text-xs sm:text-sm mt-0.5">
                                                    {timeAgo}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Views & Applications */}
                                        <div className="flex justify-between items-center mb-2 sm:mb-3">
                                            <div className="flex items-center text-gray-600">
                                                <FaEye className="text-gray-400 mr-1 text-xs" />
                                                <span className="text-xs sm:text-sm font-medium">{post.views || 0}</span>
                                            </div>
                                            <div className="flex items-center text-gray-600">
                                                <FaUsers className="text-gray-400 mr-1 text-xs" />
                                                <span className="text-xs sm:text-sm font-medium">{post.applications || 0}</span>
                                            </div>
                                        </div>

                                        {/* Posted By */}
                                        {post.userEmail && (
                                            <div className="border-t border-gray-100 pt-2 mb-2">
                                                <p className="text-xs text-gray-500 truncate">
                                                    Posted by: {post.userEmail}
                                                </p>
                                            </div>
                                        )}

                                        {/* Hidden state/city info for debugging */}
                                        <div className="hidden text-xs text-gray-400 mb-2">
                                            <span>State: {state}</span>
                                            <span className="ml-2">City: {city}</span>
                                        </div>

                                        {/* View Details Button */}
                                        <div className="mt-auto">
                                            <button
                                                onClick={(e) => handleJobClick(post, e)}
                                                className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white py-2 sm:py-2.5 rounded-lg transition-all duration-300 font-medium text-xs sm:text-sm group-hover:shadow-lg"
                                            >
                                                View Details
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex flex-col items-center mt-8 sm:mt-10 lg:mt-12">
                            {/* Page Info */}
                            <div className="text-center mb-3 sm:mb-4 text-gray-600 text-xs sm:text-sm">
                                Showing {posts.length} jobs on page {page} of {totalPages}
                            </div>

                            {/* Pagination Controls */}
                            <div className="flex flex-wrap justify-center items-center gap-1 sm:gap-2">
                                <button
                                    disabled={page === 1}
                                    onClick={() => setPage(page - 1)}
                                    className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg font-medium text-xs sm:text-sm transition-colors ${page === 1
                                        ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                                        : "bg-blue-500 text-white hover:bg-blue-600"
                                        }`}
                                >
                                    Previous
                                </button>

                                <div className="flex items-center gap-1">
                                    {getPageNumbers().map((pageNum) => (
                                        <button
                                            key={pageNum}
                                            onClick={() => setPage(pageNum)}
                                            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg font-medium text-xs sm:text-sm transition-colors ${page === pageNum
                                                ? "bg-blue-600 text-white shadow-md"
                                                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                                                }`}
                                        >
                                            {pageNum}
                                        </button>
                                    ))}
                                </div>

                                <button
                                    disabled={page === totalPages}
                                    onClick={() => setPage(page + 1)}
                                    className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg font-medium text-xs sm:text-sm transition-colors ${page === totalPages
                                        ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                                        : "bg-blue-500 text-white hover:bg-blue-600"
                                        }`}
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default JobAllPost;