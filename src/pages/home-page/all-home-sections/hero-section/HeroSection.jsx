import './homeSection.css';
import { FaSearch, FaMapMarkerAlt, FaChevronDown } from "react-icons/fa";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-fade';

import img1 from '../../../../assets/hero-slider-images/IMG-20251107-WA0006.jpg'
import img2 from '../../../../assets/hero-slider-images/IMG-20251107-WA0007.jpg'
import img3 from '../../../../assets/hero-slider-images/IMG-20251107-WA0008.jpg'
import img4 from '../../../../assets/hero-slider-images/IMG-20251107-WA0009.jpg'
import img5 from '../../../../assets/hero-slider-images/IMG-20251107-WA0010.jpg'
import img6 from '../../../../assets/hero-slider-images/IMG-20251107-WA0011.jpg'
import img7 from '../../../../assets/hero-slider-images/IMG-20251107-WA0012.jpg'
import img8 from '../../../../assets/hero-slider-images/IMG-20251107-WA0014.jpg'
import img9 from '../../../../assets/hero-slider-images/IMG-20251107-WA0015.jpg'
import img10 from '../../../../assets/hero-slider-images/IMG-20251107-WA0016.jpg'
import img11 from '../../../../assets/hero-slider-images/IMG-20251107-WA0020.jpg'
import img12 from '../../../../assets/hero-slider-images/IMG-20251107-WA0021.jpg'

const HeroSection = () => {

    const navigate = useNavigate();

    const [searchData, setSearchData] = useState({
        location: "",
        postType: "all"
    });

    const [searchError, setSearchError] = useState("");
    const [popularLocations, setPopularLocations] = useState([]);

    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [loadingSuggestions, setLoadingSuggestions] = useState(false);
    const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);

    const suggestionRef = useRef(null);
    const inputRef = useRef(null);
    const debounceTimer = useRef(null);

    const backgroundImages = [
        img1, img2, img3, img4, img5, img6,
        img7, img8, img9, img10, img11, img12
    ];

    useEffect(() => {
        fetchPopularLocations();

        const handleClickOutside = (event) => {
            if (
                suggestionRef.current &&
                !suggestionRef.current.contains(event.target) &&
                inputRef.current &&
                !inputRef.current.contains(event.target)
            ) {
                setShowSuggestions(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const fetchPopularLocations = async () => {
        try {
            const res = await fetch("https://zilloway-server-with-ver.vercel.app/api/main-search-box/popular-locations");
            const data = await res.json();
            if (data.success) {
                setPopularLocations(data.data);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const fetchSuggestions = async (query) => {
        if (!query || query.length < 2) {
            setSuggestions([]);
            return;
        }

        setLoadingSuggestions(true);
        try {
            const res = await fetch(
                `https://zilloway-server-with-ver.vercel.app/api/main-search-box/location-suggestions?query=${encodeURIComponent(query)}&type=${searchData.postType}`
            );
            const data = await res.json();
            setSuggestions(data.success ? data.data : []);
        } catch {
            setSuggestions([]);
        } finally {
            setLoadingSuggestions(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        setSearchData(prev => ({ ...prev, [name]: value }));
        setSearchError("");

        if (name === "location") {
            setShowSuggestions(true);
            setSelectedSuggestionIndex(-1);

            if (debounceTimer.current) clearTimeout(debounceTimer.current);

            debounceTimer.current = setTimeout(() => {
                fetchSuggestions(value);
            }, 300);
        }
    };

    const handleKeyDown = (e) => {
        if (!showSuggestions || suggestions.length === 0) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedSuggestionIndex(prev =>
                prev < suggestions.length - 1 ? prev + 1 : prev
            );
        }
        else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedSuggestionIndex(prev => prev > 0 ? prev - 1 : -1);
        }
        else if (e.key === 'Enter' && selectedSuggestionIndex >= 0) {
            e.preventDefault();
            handleSuggestionSelect(suggestions[selectedSuggestionIndex]);
        }
    };

    const createSlug = (text) => {
        return text
            .trim()
            .toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^\w\-]+/g, '')
            .replace(/\-\-+/g, '-')
            .replace(/^-+/, '')
            .replace(/-+$/, '');
    };

    const handleSuggestionSelect = (suggestion) => {
        const slug = createSlug(suggestion.displayName);

        setSearchData(prev => ({
            ...prev,
            location: suggestion.displayName
        }));

        setShowSuggestions(false);
        setSelectedSuggestionIndex(-1);

        navigate(`/search-result/${slug}?type=${searchData.postType}&page=1`);
    };

    const handleSearch = (location = null) => {
        const searchLocation = location || searchData.location;

        if (!searchLocation.trim()) {
            setSearchError("Please enter a location or search term");
            return;
        }

        const slug = createSlug(searchLocation);
        navigate(`/search-result/${slug}?type=${searchData.postType}&page=1`);
        setShowSuggestions(false);
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        handleSearch();
    };

    // Function to get icon based on suggestion type
    const getSuggestionIcon = (suggestion) => {
        switch (suggestion.type) {
            case "keyword":
                return "🔍";
            case "zipcode":
                return "📮";
            case "title":
                if (suggestion.postType === "sell") return "🛒";
                if (suggestion.postType === "rent") return "🏠";
                if (suggestion.postType === "job") return "💼";
                return "📝";
            case "location":
                return "📍";
            default:
                return "📍";
        }
    };

    // Function to get badge color based on type
    const getBadgeColor = (type) => {
        switch (type) {
            case "keyword":
                return "bg-blue-100 text-blue-700";
            case "zipcode":
                return "bg-orange-100 text-orange-700";
            case "title":
                return "bg-purple-100 text-purple-700";
            case "location":
                return "bg-green-100 text-green-700";
            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    // Function to get preview text
    const getPreviewText = (suggestion) => {
        if (suggestion.type === "keyword") {
            if (suggestion.preview?.message) {
                return suggestion.preview.message;
            }
            return `Search for ${suggestion.postType} related to "${suggestion.displayName}"`;
        }

        if (suggestion.type === "zipcode") {
            if (suggestion.preview?.location) {
                return `📍 ${suggestion.preview.location}`;
            }
            return `${suggestion.count} post${suggestion.count > 1 ? 's' : ''} in this area`;
        }

        if (suggestion.type === "title" && suggestion.preview) {
            if (suggestion.postType === "sell") {
                return `$${suggestion.preview.price} • ${suggestion.preview.condition || 'New'}`;
            }
            if (suggestion.postType === "rent") {
                return `$${suggestion.preview.rent}/mo • ${suggestion.preview.bedrooms} bed, ${suggestion.preview.bathrooms} bath`;
            }
            if (suggestion.postType === "job") {
                const salary = suggestion.preview.salary;
                if (salary) {
                    return `$${salary.min}-${salary.max} ${salary.currency}`;
                }
                return "Salary negotiable";
            }
        }

        if (suggestion.type === "location") {
            if (suggestion.subType === "city") {
                return `${suggestion.count} post${suggestion.count > 1 ? 's' : ''} in this city`;
            }
            if (suggestion.subType === "state") {
                return `${suggestion.count} post${suggestion.count > 1 ? 's' : ''} in this state`;
            }
        }

        return `${suggestion.count} post${suggestion.count > 1 ? 's' : ''} available`;
    };

    return (
        <div className="hero-section-wrapper ">

            {/* Background Slider */}
            <div className="background-slider">
                <Swiper
                    modules={[Autoplay, EffectFade]}
                    effect="fade"
                    speed={1500}
                    autoplay={{ delay: 5000, disableOnInteraction: false }}
                    loop
                    className="background-swiper"
                >
                    {backgroundImages.map((image, index) => (
                        <SwiperSlide key={index}>
                            <div
                                className="background-slide"
                                style={{
                                    backgroundImage:
                                        `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url(${image})`
                                }}
                            />
                        </SwiperSlide>
                    ))}
                </Swiper>
            </div>

            {/* Hero Content */}
            <div className="hero-content-fixed">
                <div className="hero-content">

                    <h1 className="hero-heading">
                        Find Everything You Need in One Place
                    </h1>

                    <p className="hero-subheading mb-6">
                        Search by location, title, ZIP code, or keywords like "rent", "buy phone", "job"
                    </p>

                    <div className="search-container relative z-20">

                        {searchError && (
                            <div className="mb-4 bg-red-100 text-red-700 px-4 py-2 rounded">
                                {searchError}
                            </div>
                        )}

                        <form
                            onSubmit={handleFormSubmit}
                            className="flex flex-col md:flex-row items-center bg-white rounded-2xl md:rounded-full shadow-2xl border border-gray-200 w-full h-auto md:h-16 transition-all duration-300"
                        >

                            {/* Input Wrapper */}
                            <div className="relative flex items-center px-6 w-full md:w-4/5 h-12 md:h-full border-b md:border-b-0 border-gray-200">

                                <FaMapMarkerAlt className="text-gray-500 mr-3" />

                                <input
                                    ref={inputRef}
                                    type="text"
                                    name="location"
                                    placeholder="e.g., Dhaka, rent, buy phone, 1207, apartment..."
                                    className="w-full outline-none text-lg bg-transparent"
                                    value={searchData.location}
                                    onChange={handleInputChange}
                                    onKeyDown={handleKeyDown}
                                    onFocus={() => searchData.location.length >= 2 && setShowSuggestions(true)}
                                    autoComplete="off"
                                />

                                {loadingSuggestions && (
                                    <div className="absolute right-4 w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                                )}

                                {/* Suggestions Dropdown */}
                                {showSuggestions && suggestions.length > 0 && (
                                    <div
                                        ref={suggestionRef}
                                        className="absolute left-0 right-0 top-full mt-2 bg-white rounded-xl shadow-2xl border border-gray-200 max-h-96 overflow-y-auto z-[9999]"
                                    >
                                        {/* Suggestions Header */}
                                        <div className="sticky top-0 bg-gradient-to-r from-blue-50 to-purple-50 px-4 py-2 border-b border-gray-200">
                                            <p className="text-sm font-semibold text-gray-700">
                                                Found {suggestions.length} suggestions
                                            </p>
                                        </div>

                                        {suggestions.map((suggestion, index) => (
                                            <div
                                                key={`${suggestion.type}-${suggestion.postType}-${index}`}
                                                onClick={() => handleSuggestionSelect(suggestion)}
                                                className={`px-4 py-3 cursor-pointer transition-all duration-200 border-b last:border-none ${selectedSuggestionIndex === index
                                                    ? 'bg-blue-100 border-l-4 border-l-blue-500'
                                                    : 'hover:bg-gray-50'
                                                    }`}
                                            >
                                                <div className="flex items-start gap-3">
                                                    {/* Icon */}
                                                    <div className={`w-8 h-8 flex-shrink-0 rounded-full flex items-center justify-center text-lg ${suggestion.type === 'keyword'
                                                        ? 'bg-blue-100 text-blue-600'
                                                        : suggestion.type === 'zipcode'
                                                            ? 'bg-orange-100 text-orange-600'
                                                            : suggestion.type === 'title'
                                                                ? 'bg-purple-100 text-purple-600'
                                                                : 'bg-green-100 text-green-600'
                                                        }`}>
                                                        {getSuggestionIcon(suggestion)}
                                                    </div>

                                                    {/* Content */}
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            <span className="font-medium text-gray-900 truncate">
                                                                {suggestion.displayName}
                                                            </span>
                                                            <span className={`text-xs px-2 py-0.5 rounded-full ${getBadgeColor(suggestion.type)}`}>
                                                                {suggestion.type === 'keyword' ? 'Keyword' :
                                                                    suggestion.type === 'zipcode' ? 'ZIP Code' :
                                                                        suggestion.type === 'title' ? 'Title' :
                                                                            suggestion.subType || 'Location'}
                                                            </span>
                                                            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                                                                {suggestion.postType === 'all' ? 'All' : suggestion.postType}
                                                            </span>
                                                        </div>

                                                        {/* Preview Info */}
                                                        <div className="mt-1 text-sm text-gray-600">
                                                            {getPreviewText(suggestion)}
                                                        </div>

                                                        {/* Location info for title suggestions */}
                                                        {suggestion.type === 'title' && suggestion.preview?.location && (
                                                            <div className="mt-1 text-xs text-gray-500 flex items-center gap-1">
                                                                <FaMapMarkerAlt className="text-xs" />
                                                                <span>{suggestion.preview.location}</span>
                                                            </div>
                                                        )}

                                                        {/* Count badge */}
                                                        {suggestion.count > 0 && (
                                                            <div className="mt-1 text-xs text-gray-400">
                                                                {suggestion.count} matching post{suggestion.count > 1 ? 's' : ''}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}

                                        {/* View All Results Option */}
                                        <div className="sticky bottom-0 bg-white px-4 py-3 border-t border-gray-200">
                                            <button
                                                onClick={() => handleSearch(searchData.location)}
                                                className="w-full text-center text-blue-600 hover:text-blue-700 text-sm font-semibold py-2 hover:bg-blue-50 rounded-lg transition-colors"
                                            >
                                                See all results for "{searchData.location}" →
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Select */}
                            <div className="flex items-center px-6 w-full md:w-1/5 h-12 md:h-full border-b md:border-b-0 md:border-l border-gray-200 relative">
                                <select
                                    name="postType"
                                    value={searchData.postType}
                                    onChange={handleInputChange}
                                    className="w-full outline-none bg-transparent appearance-none cursor-pointer"
                                >
                                    <option value="all">All Types</option>
                                    <option value="sell">Products</option>
                                    <option value="job">Jobs</option>
                                    <option value="rent">Rentals</option>
                                </select>
                                <FaChevronDown className="absolute right-4 text-gray-500 pointer-events-none" />
                            </div>

                            {/* Button */}
                            <button
                                type="submit"
                                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white w-full md:w-auto h-12 md:h-full px-8 font-semibold rounded-b-2xl md:rounded-r-full hover:from-blue-700 hover:to-purple-700 transition-all flex items-center justify-center"
                            >
                                <FaSearch className="md:mr-2" />
                                <span className="md:hidden">Search</span>
                            </button>

                        </form>

                        {/* Popular Locations */}
                        <div className="mt-6 relative z-10">
                            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                                {popularLocations.map((location, index) => (
                                    <button
                                        key={index}
                                        onClick={() => handleSearch(location.displayName)}
                                        className="px-3 py-1.5 bg-black bg-opacity-30 text-white text-xs rounded-full hover:bg-opacity-50 transition-all duration-200 hover:scale-105"
                                    >
                                        {location.displayName}
                                    </button>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default HeroSection;