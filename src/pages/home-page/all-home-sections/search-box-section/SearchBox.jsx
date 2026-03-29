import { FaSearch, FaMapMarkerAlt, FaFilter, FaTimes } from "react-icons/fa";
import { MdKeyboardArrowDown, MdClear } from "react-icons/md";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

const SearchBox = () => {
    const navigate = useNavigate();
    const [searchData, setSearchData] = useState({
        searchTerm: "",
        location: "",
        category: "all",
        minPrice: "",
        maxPrice: "",
        postType: "all"
    });
    const [categories, setCategories] = useState([]);
    const [showFilters, setShowFilters] = useState(false);
    const [loading, setLoading] = useState(false);
    const [searchError, setSearchError] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [showResults, setShowResults] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const searchRef = useRef(null);

    // ক্যাটাগরি লোড করা
    useEffect(() => {
        fetchCategories();
    }, []);

    // Click outside to close filters
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setShowFilters(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const fetchCategories = async () => {
        try {
            const response = await fetch("https://zilloway-server-with-ver.vercel.app/api/main-search-box/categories");
            const data = await response.json();
            if (data.success) {
                setCategories(data.data);
            }
        } catch (error) {
            console.error("Error fetching categories:", error);
            setCategories([]);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setSearchData(prev => ({
            ...prev,
            [name]: value
        }));
        setSearchError("");
    };

    const handleClearField = (fieldName) => {
        setSearchData(prev => ({
            ...prev,
            [fieldName]: ""
        }));
    };

    const handleSearch = async (e) => {
        e.preventDefault();

        // Basic validation
        if (!searchData.searchTerm.trim() && !searchData.location.trim() && searchData.category === "all") {
            setSearchError("Please enter at least one search criteria");
            return;
        }

        setLoading(true);
        setSearchError("");

        try {
            const response = await fetch("https://zilloway-server-with-ver.vercel.app/api/main-search-box/search", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(searchData),
            });

            const result = await response.json();

            if (result.success) {
                setSearchResults(result.data.results);
                setShowResults(true);

                // Scroll to results
                setTimeout(() => {
                    const resultsElement = document.getElementById('search-results');
                    if (resultsElement) {
                        resultsElement.scrollIntoView({ behavior: 'smooth' });
                    }
                }, 100);

            } else {
                setSearchError(result.message || "Search failed. Please try again.");
                setShowResults(false);
            }
        } catch (error) {
            console.error("❌ Search error:", error);
            setSearchError("Network error. Please check your connection and try again.");
            setShowResults(false);
        } finally {
            setLoading(false);
        }
    };

    // Quick search functions
    const handleQuickSearch = (type, value) => {
        setSearchData(prev => ({
            ...prev,
            searchTerm: value,
            postType: type
        }));
        // Auto search on quick search
        setTimeout(() => {
            const mockEvent = { preventDefault: () => { } };
            handleSearch(mockEvent);
        }, 300);
    };

    // Handle product click
    const handleProductClick = (product) => {
        if (product.postType === 'sell' && product._id) {
            navigate(`/sell-product/${product._id}`);
        } else if (product.postType === 'job' && product._id) {
            navigate(`/job-details/${product._id}`);
        } else if (product.postType === 'rent' && product._id) {
            navigate(`/rent/${product._id}`);
        }
    };

    const formatPrice = (price) => {
        if (!price) return 'N/A';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0
        }).format(price);
    };

    const getLocationText = (item) => {
        if (item.location && item.location.address) {
            return item.location.address;
        } else if (item.state) {
            const { city, state, country } = item.state;
            return [city, state, country].filter(Boolean).join(', ');
        }
        return 'Location not specified';
    };

    // Quick filter chips
    const quickFilters = [
        { type: "job", value: "developer", label: "💼 Developer", color: "blue" },
        { type: "rent", value: "apartment", label: "🏠 Apartment", color: "green" },
        { type: "sell", value: "iphone", label: "📱 iPhone", color: "purple" },
        { type: "sell", value: "car", label: "🚗 Car", color: "orange" },
        { type: "job", value: "designer", label: "🎨 Designer", color: "pink" },
        { type: "rent", value: "house", label: "🏡 House", color: "teal" },
    ];

    return (
        <div className="w-full px-4 md:px-4" ref={searchRef}>
            {/* Mobile Search Box Container */}
            <div className="relative">
                {/* Error Message - Mobile */}
                {searchError && (
                    <div className="mb-3 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm animate-fadeIn">
                        <div className="flex items-center">
                            <div className="w-5 h-5 bg-red-100 rounded-full flex items-center justify-center mr-3">
                                <span className="text-red-500 text-xs">!</span>
                            </div>
                            {searchError}
                        </div>
                    </div>
                )}

                {/* 🔍 Mobile Search Box */}
                <div className={`bg-white rounded-2xl shadow-xl border transition-all duration-300 ${isFocused ? 'border-blue-400 shadow-blue-100' : 'border-gray-200'}`}>
                    <form onSubmit={handleSearch}>
                        {/* Top Row - Search Input */}
                        <div className="relative p-4">
                            <div className="flex items-center bg-gray-50 rounded-xl px-4 py-3 border border-gray-200">
                                <FaSearch className="text-gray-400 text-base mr-3 flex-shrink-0" />
                                <input
                                    type="text"
                                    name="searchTerm"
                                    placeholder="What are you looking for?"
                                    className="w-full outline-none text-gray-800 placeholder-gray-500 bg-transparent text-base"
                                    value={searchData.searchTerm}
                                    onChange={handleInputChange}
                                    onFocus={() => setIsFocused(true)}
                                    onBlur={() => setIsFocused(false)}
                                    disabled={loading}
                                />
                                {searchData.searchTerm && (
                                    <button
                                        type="button"
                                        onClick={() => handleClearField('searchTerm')}
                                        className="ml-2 text-gray-400 hover:text-gray-600"
                                    >
                                        <MdClear className="text-lg" />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Middle Row - Category & Location */}
                        <div className="px-4 pb-4 grid grid-cols-2 gap-3">
                            {/* Category */}
                            <div className="relative">
                                <div className="flex items-center bg-gray-50 rounded-xl px-4 py-3 border border-gray-200">
                                    <select
                                        name="category"
                                        value={searchData.category}
                                        onChange={handleInputChange}
                                        className="w-full outline-none text-gray-800 bg-transparent appearance-none text-sm"
                                        disabled={loading}
                                    >
                                        <option value="all">All Categories</option>
                                        {categories.slice(0, 5).map((category, index) => (
                                            <option key={index} value={category}>
                                                {category.length > 15 ? category.substring(0, 15) + '...' : category}
                                            </option>
                                        ))}
                                        {categories.length > 5 && (
                                            <option value="more">More categories...</option>
                                        )}
                                    </select>
                                    <MdKeyboardArrowDown className="text-gray-400 ml-2 flex-shrink-0" />
                                </div>
                            </div>

                            {/* Location */}
                            <div className="relative">
                                <div className="flex items-center bg-gray-50 rounded-xl px-4 py-3 border border-gray-200">
                                    <FaMapMarkerAlt className="text-gray-400 text-sm mr-2 flex-shrink-0" />
                                    <input
                                        type="text"
                                        name="location"
                                        placeholder="Location"
                                        className="w-full outline-none text-gray-800 placeholder-gray-500 bg-transparent text-sm"
                                        value={searchData.location}
                                        onChange={handleInputChange}
                                        disabled={loading}
                                    />
                                    {searchData.location && (
                                        <button
                                            type="button"
                                            onClick={() => handleClearField('location')}
                                            className="ml-2 text-gray-400 hover:text-gray-600"
                                        >
                                            <MdClear className="text-sm" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Bottom Row - Action Buttons */}
                        <div className="px-4 pb-4 flex gap-3">
                            <button
                                type="button"
                                onClick={() => setShowFilters(!showFilters)}
                                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all ${showFilters ? 'bg-blue-100 text-blue-600 border border-blue-200' : 'bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200'}`}
                            >
                                <FaFilter className="text-sm" />
                                Filters
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-4 py-3 rounded-xl text-sm font-medium hover:from-blue-600 hover:to-purple-600 transition-all shadow-lg active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        Searching
                                    </>
                                ) : (
                                    <>
                                        <FaSearch className="text-sm" />
                                        Search Now
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Quick Search Section - Enhanced for Mobile */}
                <div className="mt-6">
                    {/* Section Header */}
                    <div className="flex items-center justify-between mb-3 px-1">
                        <div>
                            <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                                <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                                </svg>
                                Quick Search
                            </h3>
                            <p className="text-xs text-gray-500 mt-0.5">Find what you need instantly</p>
                        </div>
                        <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">
                            {quickFilters.length} options
                        </span>
                    </div>

                    {/* Quick Search Grid - Mobile Optimized */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {quickFilters.map((filter, index) => (
                            <button
                                key={index}
                                type="button"
                                onClick={() => handleQuickSearch(filter.type, filter.value)}
                                className={`
                                    group relative overflow-hidden rounded-xl p-3 transition-all duration-300 
                                    active:scale-95 active:shadow-inner
                                    ${filter.color === 'blue'
                                        ? 'bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 hover:border-blue-300'
                                        : filter.color === 'green'
                                            ? 'bg-gradient-to-br from-green-50 to-green-100 border border-green-200 hover:border-green-300'
                                            : filter.color === 'purple'
                                                ? 'bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 hover:border-purple-300'
                                                : filter.color === 'orange'
                                                    ? 'bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 hover:border-orange-300'
                                                    : filter.color === 'pink'
                                                        ? 'bg-gradient-to-br from-pink-50 to-pink-100 border border-pink-200 hover:border-pink-300'
                                                        : 'bg-gradient-to-br from-teal-50 to-teal-100 border border-teal-200 hover:border-teal-300'
                                    }
                                    hover:shadow-md
                                `}
                            >
                                {/* Background Animation */}
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>

                                {/* Content */}
                                <div className="relative flex flex-col items-center text-center space-y-2">
                                    {/* Emoji/Icon */}
                                    <div className={`
                                        w-10 h-10 rounded-full flex items-center justify-center text-lg
                                        ${filter.color === 'blue'
                                            ? 'bg-blue-100 text-blue-600'
                                            : filter.color === 'green'
                                                ? 'bg-green-100 text-green-600'
                                                : filter.color === 'purple'
                                                    ? 'bg-purple-100 text-purple-600'
                                                    : filter.color === 'orange'
                                                        ? 'bg-orange-100 text-orange-600'
                                                        : filter.color === 'pink'
                                                            ? 'bg-pink-100 text-pink-600'
                                                            : 'bg-teal-100 text-teal-600'
                                        }
                                    `}>
                                        {filter.label.split(' ')[0]}
                                    </div>

                                    {/* Text */}
                                    <div>
                                        <span className={`
                                            text-xs font-semibold block
                                            ${filter.color === 'blue'
                                                ? 'text-blue-700'
                                                : filter.color === 'green'
                                                    ? 'text-green-700'
                                                    : filter.color === 'purple'
                                                        ? 'text-purple-700'
                                                        : filter.color === 'orange'
                                                            ? 'text-orange-700'
                                                            : filter.color === 'pink'
                                                                ? 'text-pink-700'
                                                                : 'text-teal-700'
                                            }
                                        `}>
                                            {filter.label.split(' ').slice(1).join(' ')}
                                        </span>
                                        <span className="text-[10px] text-gray-500 mt-0.5 block">
                                            {filter.type === 'job' ? 'Jobs' :
                                                filter.type === 'rent' ? 'Properties' :
                                                    'Products'}
                                        </span>
                                    </div>

                                    {/* Arrow Indicator */}
                                    <svg
                                        className={`
                                            w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300
                                            ${filter.color === 'blue'
                                                ? 'text-blue-500'
                                                : filter.color === 'green'
                                                    ? 'text-green-500'
                                                    : filter.color === 'purple'
                                                        ? 'text-purple-500'
                                                        : filter.color === 'orange'
                                                            ? 'text-orange-500'
                                                            : filter.color === 'pink'
                                                                ? 'text-pink-500'
                                                                : 'text-teal-500'
                                            }
                                        `}
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                    </svg>
                                </div>
                            </button>
                        ))}
                    </div>

                    {/* View More Button */}
                    <div className="mt-4 text-center">
                        <button
                            type="button"
                            onClick={() => setShowFilters(true)}
                            className="inline-flex items-center gap-2 text-xs text-blue-600 hover:text-blue-800 font-medium bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-full transition-colors"
                        >
                            <span>More search options</span>
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Mobile Filters Modal */}
                {showFilters && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 animate-fadeIn">
                        <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-2xl animate-slideUp max-h-[85vh] overflow-hidden">
                            {/* Modal Header */}
                            <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-blue-50 to-purple-50">
                                <div>
                                    <h3 className="text-lg font-bold text-gray-800">Advanced Filters</h3>
                                    <p className="text-sm text-gray-600 mt-0.5">Refine your search results</p>
                                </div>
                                <button
                                    onClick={() => setShowFilters(false)}
                                    className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-gray-600 hover:bg-gray-100 shadow-sm"
                                >
                                    <FaTimes className="text-lg" />
                                </button>
                            </div>

                            {/* Modal Content */}
                            <div className="p-4 overflow-y-auto max-h-[60vh]">
                                {/* Post Type */}
                                <div className="mb-6">
                                    <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                        <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                                        </svg>
                                        Post Type
                                    </h4>
                                    <div className="grid grid-cols-2 gap-2">
                                        {[
                                            { type: 'all', label: 'All Types', icon: '🌐', color: 'gray' },
                                            { type: 'sell', label: 'Products', icon: '🛒', color: 'green' },
                                            { type: 'job', label: 'Jobs', icon: '💼', color: 'blue' },
                                            { type: 'rent', label: 'Properties', icon: '🏠', color: 'purple' }
                                        ].map((item) => (
                                            <button
                                                key={item.type}
                                                type="button"
                                                onClick={() => setSearchData(prev => ({ ...prev, postType: item.type }))}
                                                className={`py-3 rounded-xl text-sm font-medium transition-all flex flex-col items-center gap-1 ${searchData.postType === item.type
                                                    ? 'bg-gradient-to-r from-blue-100 to-purple-100 text-blue-700 border-2 border-blue-300'
                                                    : 'bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100'
                                                    }`}
                                            >
                                                <span className="text-lg">{item.icon}</span>
                                                <span>{item.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Price Range */}
                                <div className="mb-6">
                                    <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                        <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 5a1 1 0 100 2h1a2 2 0 011.732 1H7a1 1 0 100 2h2.732A2 2 0 018 11H7a1 1 0 00-.707 1.707l3 3a1 1 0 001.414-1.414l-1.483-1.484A4.008 4.008 0 0011.874 10H13a1 1 0 100-2h-1.126a3.976 3.976 0 00-.41-1H13a1 1 0 100-2H7z" clipRule="evenodd" />
                                        </svg>
                                        Price Range
                                    </h4>
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3">
                                            <div className="flex-1">
                                                <label className="block text-xs text-gray-500 mb-1">Minimum</label>
                                                <div className="relative">
                                                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                                                    <input
                                                        type="number"
                                                        name="minPrice"
                                                        placeholder="0"
                                                        className="w-full pl-8 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                        value={searchData.minPrice}
                                                        onChange={handleInputChange}
                                                    />
                                                </div>
                                            </div>
                                            <div className="pt-6 text-gray-400 text-xl">—</div>
                                            <div className="flex-1">
                                                <label className="block text-xs text-gray-500 mb-1">Maximum</label>
                                                <div className="relative">
                                                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                                                    <input
                                                        type="number"
                                                        name="maxPrice"
                                                        placeholder="Any"
                                                        className="w-full pl-8 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                        value={searchData.maxPrice}
                                                        onChange={handleInputChange}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* More Categories */}
                                {categories.length > 0 && (
                                    <div className="mb-6">
                                        <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                            <svg className="w-4 h-4 text-purple-500" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M17.707 9.293a1 1 0 010 1.414l-7 7a1 1 0 01-1.414 0l-7-7A.997.997 0 012 10V5a3 3 0 013-3h5c.256 0 .512.098.707.293l7 7zM5 6a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                                            </svg>
                                            Categories
                                        </h4>
                                        <div className="flex flex-wrap gap-2">
                                            {categories.slice(0, 12).map((category, index) => (
                                                <button
                                                    key={index}
                                                    type="button"
                                                    onClick={() => setSearchData(prev => ({ ...prev, category }))}
                                                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${searchData.category === category
                                                        ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white border border-blue-600 shadow-sm'
                                                        : 'bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200'
                                                        }`}
                                                >
                                                    {category}
                                                </button>
                                            ))}
                                        </div>
                                        {categories.length > 12 && (
                                            <p className="text-xs text-gray-500 mt-2 text-center">
                                                And {categories.length - 12} more categories...
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Modal Footer */}
                            <div className="p-4 border-t border-gray-200 bg-gray-50">
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => {
                                            setSearchData({
                                                searchTerm: "",
                                                location: "",
                                                category: "all",
                                                minPrice: "",
                                                maxPrice: "",
                                                postType: "all"
                                            });
                                        }}
                                        className="flex-1 px-4 py-3 bg-white text-gray-700 rounded-xl text-sm font-medium border border-gray-300 hover:bg-gray-50 flex items-center justify-center gap-2"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                        Clear All
                                    </button>
                                    <button
                                        onClick={() => {
                                            setShowFilters(false);
                                            const mockEvent = { preventDefault: () => { } };
                                            handleSearch(mockEvent);
                                        }}
                                        className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-4 py-3 rounded-xl text-sm font-medium hover:from-blue-600 hover:to-purple-600 shadow-lg flex items-center justify-center gap-2"
                                    >
                                        <FaSearch className="text-sm" />
                                        Apply & Search
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Search Results Section - Mobile */}
            {showResults && (
                <div id="search-results" className="mt-6 animate-fadeIn">
                    {/* Results Header */}
                    <div className="sticky top-0 z-10 bg-white py-4 border-b border-gray-200 px-4 -mx-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">
                                    {searchResults.length} Results
                                </h2>
                                <p className="text-sm text-gray-500 mt-1">
                                    {searchData.searchTerm && `for "${searchData.searchTerm}"`}
                                    {searchData.location && ` in ${searchData.location}`}
                                </p>
                            </div>
                            <button
                                onClick={() => setShowResults(false)}
                                className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-gray-200"
                            >
                                <FaTimes className="text-lg" />
                            </button>
                        </div>
                    </div>

                    {/* Results List */}
                    <div className="space-y-4 mt-4">
                        {searchResults.length === 0 ? (
                            <div className="text-center py-12 px-4">
                                <div className="w-20 h-20 bg-gradient-to-r from-blue-50 to-purple-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <FaSearch className="text-3xl text-gray-400" />
                                </div>
                                <h3 className="text-lg font-semibold text-gray-700 mb-2">No results found</h3>
                                <p className="text-gray-500 text-sm mb-4">Try different keywords or filters</p>
                                <div className="flex gap-3 justify-center">
                                    <button
                                        onClick={() => setShowFilters(true)}
                                        className="px-6 py-2.5 bg-blue-50 text-blue-600 rounded-xl text-sm font-medium hover:bg-blue-100"
                                    >
                                        Adjust Filters
                                    </button>
                                    <button
                                        onClick={() => {
                                            setSearchData(prev => ({ ...prev, searchTerm: "" }));
                                            setShowResults(false);
                                        }}
                                        className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-200"
                                    >
                                        New Search
                                    </button>
                                </div>
                            </div>
                        ) : (
                            searchResults.map((item, index) => (
                                <div
                                    key={item._id || index}
                                    onClick={() => handleProductClick(item)}
                                    className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden active:scale-[0.99] transition-transform"
                                >
                                    {/* Image and Badge */}
                                    <div className="relative h-48">
                                        {item.images && item.images.length > 0 ? (
                                            <img
                                                src={item.images.find(img => img.isPrimary)?.url || item.images[0].url}
                                                alt={item.productName || item.jobTitle || item.postingTitle}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                                                <div className="text-5xl">
                                                    {item.postType === 'sell' ? '🛒' :
                                                        item.postType === 'job' ? '💼' : '🏠'}
                                                </div>
                                            </div>
                                        )}
                                        {/* Premium Badge */}
                                        {(item.isPremium || (item.premiumData && item.premiumData.isPremium)) && (
                                            <div className="absolute top-3 left-3 bg-gradient-to-r from-yellow-400 to-yellow-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg flex items-center gap-1">
                                                <span>⭐</span>
                                                <span>PREMIUM</span>
                                            </div>
                                        )}
                                        {/* Type Badge */}
                                        <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold text-white shadow-md ${item.postType === 'sell' ? 'bg-green-500' :
                                            item.postType === 'job' ? 'bg-blue-500' : 'bg-purple-500'
                                            }`}>
                                            {item.postType.toUpperCase()}
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="p-4">
                                        <h3 className="font-bold text-gray-900 text-base mb-2 line-clamp-2">
                                            {item.productName || item.jobTitle || item.postingTitle}
                                        </h3>

                                        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                                            {item.description || item.jobDescription || 'No description available'}
                                        </p>

                                        {/* Price */}
                                        <div className="mb-3">
                                            {item.price && (
                                                <div className="text-xl font-bold text-green-600">
                                                    {formatPrice(item.price)}
                                                </div>
                                            )}
                                            {item.monthlyRent && (
                                                <div className="text-xl font-bold text-purple-600">
                                                    {formatPrice(item.monthlyRent)}<span className="text-sm font-normal text-gray-500">/month</span>
                                                </div>
                                            )}
                                            {item.salaryRange && (
                                                <div className="text-lg font-semibold text-blue-600">
                                                    {formatPrice(item.salaryRange.min)} - {formatPrice(item.salaryRange.max)}
                                                </div>
                                            )}
                                        </div>

                                        {/* Location & Category */}
                                        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                                            <div className="flex items-center flex-1 min-w-0">
                                                <FaMapMarkerAlt className="mr-2 text-gray-400 flex-shrink-0" />
                                                <span className="truncate">
                                                    {getLocationText(item)}
                                                </span>
                                            </div>
                                            {item.category && (
                                                <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs ml-2 flex-shrink-0">
                                                    {item.category}
                                                </span>
                                            )}
                                        </div>

                                        {/* View Button */}
                                        <button className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white py-3 rounded-xl text-sm font-medium hover:from-blue-600 hover:to-purple-600 shadow-md active:scale-95 transition-transform flex items-center justify-center gap-2">
                                            <span>View Details</span>
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Load More Button */}
                    {searchResults.length > 0 && searchResults.length >= 20 && (
                        <div className="mt-6 text-center">
                            <button
                                onClick={() => {/* Implement load more functionality */ }}
                                className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-200 border border-gray-300"
                            >
                                Load More Results
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Loading Overlay - Mobile */}
            {loading && (
                <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center">
                    <div className="bg-white p-6 rounded-2xl shadow-2xl mx-4 max-w-sm">
                        <div className="flex flex-col items-center">
                            <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-500 rounded-full animate-spin mb-4"></div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">Searching...</h3>
                            <p className="text-gray-600 text-sm text-center mb-4">
                                Searching in our database for the best matches
                            </p>
                            <div className="w-full bg-gray-200 rounded-full h-1">
                                <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-1 rounded-full animate-pulse"></div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Custom CSS for animations */}
            <style jsx>{`
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes slideUp {
                    from { transform: translateY(100%); }
                    to { transform: translateY(0); }
                }
                .animate-fadeIn {
                    animation: fadeIn 0.3s ease-out;
                }
                .animate-slideUp {
                    animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1);
                }
                .scrollbar-hide {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
                .scrollbar-hide::-webkit-scrollbar {
                    display: none;
                }
                .line-clamp-2 {
                    display: -webkit-box;
                    -webkit-line-clamp: 2;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                }
            `}</style>
        </div>
    );
};

export default SearchBox;