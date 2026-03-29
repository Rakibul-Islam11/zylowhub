import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { HiOutlineLocationMarker } from "react-icons/hi";
import { MdKeyboardArrowRight } from "react-icons/md";
import { FaStar, FaBookmark, FaRegBookmark, FaCheckCircle } from "react-icons/fa";
import { CiSearch, CiCalendar } from "react-icons/ci";


const FindProductByCity = () => {
    const { city } = useParams();
    const navigate = useNavigate();


    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchInput, setSearchInput] = useState(city || '');
    const [suggestions, setSuggestions] = useState([]);
    const [savedPosts, setSavedPosts] = useState(new Set());
    const [savingPost, setSavingPost] = useState(null);

    // Pagination states
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalPosts: 0,
        postsPerPage: 20,
        hasNextPage: false,
        hasPrevPage: false
    });

    const [currentPage, setCurrentPage] = useState(1);

    // ============== FETCH POSTS BY CITY ==============
    useEffect(() => {
        if (city) {
            fetchPostsByCity(city, 1);
        }
    }, [city]);



    const fetchPostsByCity = async (cityName, page = 1) => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get(
                `https://zilloway-server-with-ver.vercel.app/api/find-rent-post-by-city/rent-posts/city/${encodeURIComponent(cityName)}?page=${page}&limit=20`
            );

            if (response.data.success) {
                setPosts(response.data.data);
                setPagination(response.data.pagination);
                setCurrentPage(response.data.pagination.currentPage);
            } else {
                setError('Failed to fetch posts');
            }
        } catch (err) {
            console.error('Error fetching posts:', err);
            setError(err.response?.data?.message || 'An error occurred while fetching posts');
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

    const handleSearch = async (e) => {
        e.preventDefault();
        if (searchInput.trim()) {
            navigate(`/rent-post/${encodeURIComponent(searchInput.trim())}`);
            fetchPostsByCity(searchInput.trim(), 1);
        }
    };

    const handleInputChange = async (e) => {
        const value = e.target.value;
        setSearchInput(value);

        if (value.length > 2) {
            try {
                const response = await axios.get(
                    `https://zilloway-server-with-ver.vercel.app/api/find-rent-post-by-city/rent-posts/cities/search?q=${encodeURIComponent(value)}&page=1&limit=5`
                );
                if (response.data.success) {
                    setSuggestions(response.data.suggestedCities || []);
                }
            } catch (err) {
                console.error('Error fetching suggestions:', err);
            }
        } else {
            setSuggestions([]);
        }
    };

    const selectSuggestion = (suggestion) => {
        setSearchInput(suggestion);
        setSuggestions([]);
        navigate(`/rent-post/${encodeURIComponent(suggestion)}`);
        fetchPostsByCity(suggestion, 1);
    };

    // Handle page change
    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= pagination.totalPages) {
            setCurrentPage(newPage);
            fetchPostsByCity(city, newPage);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    // Generate page numbers for pagination
    const getPageNumbers = () => {
        const pageNumbers = [];
        const maxPagesToShow = 5;
        const totalPages = pagination.totalPages;
        const current = currentPage;

        if (totalPages <= maxPagesToShow) {
            for (let i = 1; i <= totalPages; i++) {
                pageNumbers.push(i);
            }
        } else {
            if (current <= 3) {
                for (let i = 1; i <= 5; i++) {
                    pageNumbers.push(i);
                }
            } else if (current >= totalPages - 2) {
                for (let i = totalPages - 4; i <= totalPages; i++) {
                    pageNumbers.push(i);
                }
            } else {
                for (let i = current - 2; i <= current + 2; i++) {
                    pageNumbers.push(i);
                }
            }
        }
        return pageNumbers;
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

    // Helper function to get location text
    const getLocationText = (post) => {
        if (post.state?.city) {
            return post.state.city;
        }
        if (post.location?.city) {
            return post.location.city;
        }
        return "Unknown";
    };

    // Get primary image
    const getPrimaryImage = (photos) => {
        if (!photos || photos.length === 0) return null;
        const primary = photos.find(photo => photo.isPrimary);
        return primary ? primary.url : photos[0].url;
    };

    if (loading && posts.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Search Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-4">
                        {city ? `Rent Posts in ${city}` : 'Search Rent Posts by City'}
                    </h1>

                    {/* Search Form */}
                    <form onSubmit={handleSearch} className="relative">
                        <div className="flex gap-2">
                            <div className="flex-1 relative">
                                <input
                                    type="text"
                                    value={searchInput}
                                    onChange={handleInputChange}
                                    placeholder="Enter city name..."
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                                />

                                {/* Suggestions Dropdown */}
                                {suggestions.length > 0 && (
                                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                        {suggestions.map((suggestion, index) => (
                                            <button
                                                key={index}
                                                type="button"
                                                onClick={() => selectSuggestion(suggestion)}
                                                className="w-full text-left px-4 py-2 hover:bg-gray-100 focus:bg-gray-100 outline-none transition"
                                            >
                                                {suggestion}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <button
                                type="submit"
                                className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 transition duration-200"
                                disabled={loading}
                            >
                                {loading ? 'Searching...' : 'Search'}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                        {error}
                    </div>
                )}

                {/* Posts Grid */}
                {posts.length > 0 ? (
                    <div>
                        {/* Results Info */}
                        <div className="flex justify-between items-center mb-4">
                            <p className="text-gray-600">
                                Found {pagination.totalPosts} {pagination.totalPosts === 1 ? 'post' : 'posts'} in {city}
                                {pagination.totalPages > 1 && ` (Page ${pagination.currentPage} of ${pagination.totalPages})`}
                            </p>

                            {/* Loading indicator for pagination */}
                            {loading && (
                                <div className="flex items-center">
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                                    <span className="text-sm text-gray-600">Loading...</span>
                                </div>
                            )}
                        </div>

                        {/* Posts Grid - Same styling as RentPostSlider */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
                            {posts.map((post) => {
                                const primaryImage = getPrimaryImage(post.photos);
                                const city = getLocationText(post);
                                const isSaved = savedPosts.has(post._id);
                                const title = post.postingTitle || post.productName || "Modern Apartment";
                                const price = post.monthlyRent || post.price || 0;
                                const isPremium = post.isPremium || post.premiumData?.isPremium || false;

                                return (
                                    <div
                                        key={post._id}
                                        onClick={() => navigate(`/rent/${post._id}`)}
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

                                        {/* Premium Badge */}
                                        {isPremium && (
                                            <div className="absolute top-3 left-3 z-10 bg-gradient-to-r from-amber-400 to-amber-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                                                PREMIUM
                                            </div>
                                        )}

                                        {/* Image */}
                                        <div className="relative w-full h-58 overflow-hidden">
                                            {primaryImage ? (
                                                <img
                                                    src={primaryImage}
                                                    alt={title}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                />
                                            ) : (
                                                <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400">
                                                    No Image
                                                </div>
                                            )}
                                        </div>

                                        {/* Content */}
                                        <div className="px-6 py-4 pb-8">
                                            <div className="text-[11px] uppercase text-gray-500 font-medium flex justify-between items-center mb-2">
                                                <span className="text-caption text-neutral-500 text-[14px] uppercase tracking-wider">
                                                    {post.housingType || "Apartment"}
                                                </span>
                                                <span className="flex text-[12px] gap-1 items-center text-caption text-neutral-500">
                                                    <HiOutlineLocationMarker className="text-black" />
                                                    {city}
                                                </span>
                                            </div>

                                            {/* Fixed title with 15 character limit */}
                                            <h2 className="text-2xl font-semibold text-title text-neutral-900 mb-3 group-hover:text-blue-600 transition-colors duration-300">
                                                {capitalizeAndTruncate(title, 15)}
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

                                            {/* Bedrooms and Bathrooms Info */}
                                            {(post.bedrooms || post.bathrooms) && (
                                                <div className="text-sm text-gray-600 mb-2">
                                                    {post.bedrooms} beds • {post.bathrooms} baths
                                                </div>
                                            )}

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
                                                        navigate(`/rent/${post._id}`);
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

                        {/* Pagination */}
                        {pagination.totalPages > 1 && (
                            <div className="flex justify-center items-center space-x-2 mt-8 mb-4">
                                {/* Previous Button */}
                                <button
                                    onClick={() => handlePageChange(currentPage - 1)}
                                    disabled={!pagination.hasPrevPage || loading}
                                    className={`px-4 py-2 rounded-lg ${pagination.hasPrevPage && !loading
                                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                                        : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                        } transition duration-200`}
                                >
                                    Previous
                                </button>

                                {/* Page Numbers */}
                                <div className="flex space-x-2">
                                    {getPageNumbers().map((pageNum) => (
                                        <button
                                            key={pageNum}
                                            onClick={() => handlePageChange(pageNum)}
                                            disabled={loading}
                                            className={`w-10 h-10 rounded-lg ${currentPage === pageNum
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                                } transition duration-200 ${loading ? 'opacity-50 cursor-not-allowed' : ''
                                                }`}
                                        >
                                            {pageNum}
                                        </button>
                                    ))}
                                </div>

                                {/* Next Button */}
                                <button
                                    onClick={() => handlePageChange(currentPage + 1)}
                                    disabled={!pagination.hasNextPage || loading}
                                    className={`px-4 py-2 rounded-lg ${pagination.hasNextPage && !loading
                                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                                        : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                        } transition duration-200`}
                                >
                                    Next
                                </button>
                            </div>
                        )}

                        {/* Posts per page info */}
                        <div className="text-center text-sm text-gray-600 mt-4">
                            Showing {posts.length} posts per page
                        </div>
                    </div>
                ) : (
                    !error && city && !loading && (
                        <div className="text-center py-12">
                            <FaCheckCircle className="mx-auto w-16 h-16 text-green-400 mb-4" />
                            <h3 className="text-xl font-semibold text-gray-600 mb-2">No posts found</h3>
                            <p className="text-gray-500">
                                No rent posts available in {city} at the moment.
                            </p>
                        </div>
                    )
                )}
            </div>
        </div>
    );
};

export default FindProductByCity;