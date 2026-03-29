import React, { useState, useEffect, useContext, useMemo } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { FaStar, FaBookmark, FaRegBookmark, FaTimes, FaSlidersH, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import { HiOutlineLocationMarker } from "react-icons/hi";
import { MdKeyboardArrowRight, MdSort } from "react-icons/md";
import { CiSearch, CiCalendar } from "react-icons/ci";
import axios from "axios";
import { authContext } from '../../all-contextApi/auth-context/AuthProviderFirebase';

// ==================== FILTER PANEL COMPONENT ====================
const FilterPanel = ({ filters, setFilters, results, onClose, isMobile }) => {
    const allPostTypes = [...new Set(results.map(r => r.postType).filter(Boolean))];
    const allConditions = [...new Set(results.map(r => r.condition).filter(Boolean))];
    const allJobTypes = [...new Set(results.map(r => r.jobType).filter(Boolean))];
    const allHousingTypes = [...new Set(results.map(r => r.housingType).filter(Boolean))];

    const prices = results.map(r => r.price || r.monthlyRent || r.salaryRange?.min || 0).filter(p => p > 0);
    const maxPrice = prices.length > 0 ? Math.ceil(Math.max(...prices) / 100) * 100 : 10000;

    const [openSections, setOpenSections] = useState({
        type: true, price: true, condition: true, property: true, salary: true
    });

    const toggle = (key) => setOpenSections(p => ({ ...p, [key]: !p[key] }));

    const Section = ({ id, title, children }) => (
        <div className="border-b border-gray-100 last:border-0">
            <button
                onClick={() => toggle(id)}
                className="w-full flex items-center justify-between py-3 px-1 text-sm font-semibold text-gray-700 hover:text-blue-600 transition-colors"
            >
                <span>{title}</span>
                {openSections[id] ? <FaChevronUp className="text-xs text-gray-400" /> : <FaChevronDown className="text-xs text-gray-400" />}
            </button>
            {openSections[id] && <div className="pb-3 px-1">{children}</div>}
        </div>
    );

    const activeCount = [
        filters.postType !== 'all',
        filters.minPrice > 0,
        filters.maxPrice < maxPrice,
        filters.condition !== 'all',
        filters.jobType !== 'all',
        filters.housingType !== 'all',
        filters.bedrooms !== 'any',
        filters.sortBy !== 'relevance',
    ].filter(Boolean).length;

    return (
        <div className={`bg-white ${isMobile ? 'h-full overflow-y-auto' : 'rounded-2xl border border-gray-200 shadow-sm sticky top-24'}`}>
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
                <div className="flex items-center gap-2">
                    <FaSlidersH className="text-blue-600 text-sm" />
                    <span className="font-bold text-gray-800 text-sm">Filters</span>
                    {activeCount > 0 && (
                        <span className="w-5 h-5 bg-blue-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">{activeCount}</span>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    {activeCount > 0 && (
                        <button
                            onClick={() => setFilters({
                                postType: 'all', minPrice: 0, maxPrice, condition: 'all',
                                jobType: 'all', housingType: 'all', bedrooms: 'any', sortBy: 'relevance'
                            })}
                            className="text-xs text-red-500 hover:text-red-700 font-medium"
                        >
                            Clear all
                        </button>
                    )}
                    {isMobile && (
                        <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200">
                            <FaTimes className="text-xs text-gray-600" />
                        </button>
                    )}
                </div>
            </div>

            <div className="p-3">
                {/* Sort By */}
                <Section id="sort" title="Sort By">
                    <div className="space-y-1.5">
                        {[
                            { v: 'relevance', l: 'Most Relevant' },
                            { v: 'price_asc', l: 'Price: Low to High' },
                            { v: 'price_desc', l: 'Price: High to Low' },
                            { v: 'newest', l: 'Newest First' },
                            { v: 'oldest', l: 'Oldest First' },
                            { v: 'views', l: 'Most Viewed' },
                        ].map(({ v, l }) => (
                            <label key={v} className="flex items-center gap-2 cursor-pointer group">
                                <input
                                    type="radio"
                                    name="sortBy"
                                    value={v}
                                    checked={filters.sortBy === v}
                                    onChange={() => setFilters(p => ({ ...p, sortBy: v }))}
                                    className="w-3.5 h-3.5 accent-blue-600"
                                />
                                <span className={`text-xs ${filters.sortBy === v ? 'text-blue-600 font-semibold' : 'text-gray-600 group-hover:text-gray-800'}`}>{l}</span>
                            </label>
                        ))}
                    </div>
                </Section>

                {/* Post Type */}
                {allPostTypes.length > 1 && (
                    <Section id="type" title="Category">
                        <div className="space-y-1.5">
                            {['all', ...allPostTypes].map(t => (
                                <label key={t} className="flex items-center gap-2 cursor-pointer group">
                                    <input
                                        type="radio"
                                        name="postType"
                                        value={t}
                                        checked={filters.postType === t}
                                        onChange={() => setFilters(p => ({ ...p, postType: t }))}
                                        className="w-3.5 h-3.5 accent-blue-600"
                                    />
                                    <span className={`text-xs capitalize ${filters.postType === t ? 'text-blue-600 font-semibold' : 'text-gray-600 group-hover:text-gray-800'}`}>
                                        {t === 'all' ? 'All Categories' : t === 'sell' ? 'Products' : t === 'rent' ? 'Rentals' : 'Jobs'}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </Section>
                )}

                {/* Price Range */}
                {prices.length > 0 && (
                    <Section id="price" title="Price Range">
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <div className="flex-1">
                                    <label className="text-[10px] text-gray-400 font-medium mb-1 block">Min $</label>
                                    <input
                                        type="number"
                                        value={filters.minPrice}
                                        onChange={e => setFilters(p => ({ ...p, minPrice: Number(e.target.value) || 0 }))}
                                        min={0}
                                        max={filters.maxPrice}
                                        className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                                        placeholder="0"
                                    />
                                </div>
                                <span className="text-gray-300 text-sm mt-4">—</span>
                                <div className="flex-1">
                                    <label className="text-[10px] text-gray-400 font-medium mb-1 block">Max $</label>
                                    <input
                                        type="number"
                                        value={filters.maxPrice}
                                        onChange={e => setFilters(p => ({ ...p, maxPrice: Number(e.target.value) || maxPrice }))}
                                        min={filters.minPrice}
                                        className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                                        placeholder={maxPrice}
                                    />
                                </div>
                            </div>
                            {/* Slider */}
                            <div className="space-y-1">
                                <input
                                    type="range"
                                    min={0}
                                    max={maxPrice}
                                    value={filters.maxPrice}
                                    onChange={e => setFilters(p => ({ ...p, maxPrice: Number(e.target.value) }))}
                                    className="w-full h-1.5 accent-blue-600 cursor-pointer"
                                />
                                <div className="flex justify-between text-[10px] text-gray-400">
                                    <span>$0</span>
                                    <span>${maxPrice.toLocaleString()}</span>
                                </div>
                            </div>
                        </div>
                    </Section>
                )}

                {/* Condition (Sell) */}
                {allConditions.length > 0 && (
                    <Section id="condition" title="Condition">
                        <div className="space-y-1.5">
                            {['all', ...allConditions].map(c => (
                                <label key={c} className="flex items-center gap-2 cursor-pointer group">
                                    <input
                                        type="radio"
                                        name="condition"
                                        value={c}
                                        checked={filters.condition === c}
                                        onChange={() => setFilters(p => ({ ...p, condition: c }))}
                                        className="w-3.5 h-3.5 accent-blue-600"
                                    />
                                    <span className={`text-xs capitalize ${filters.condition === c ? 'text-blue-600 font-semibold' : 'text-gray-600'}`}>
                                        {c === 'all' ? 'All Conditions' : c}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </Section>
                )}

                {/* Housing Type (Rent) */}
                {allHousingTypes.length > 0 && (
                    <Section id="property" title="Property Type">
                        <div className="space-y-1.5">
                            {['all', ...allHousingTypes].map(h => (
                                <label key={h} className="flex items-center gap-2 cursor-pointer group">
                                    <input
                                        type="radio"
                                        name="housingType"
                                        value={h}
                                        checked={filters.housingType === h}
                                        onChange={() => setFilters(p => ({ ...p, housingType: h }))}
                                        className="w-3.5 h-3.5 accent-blue-600"
                                    />
                                    <span className={`text-xs capitalize ${filters.housingType === h ? 'text-blue-600 font-semibold' : 'text-gray-600'}`}>
                                        {h === 'all' ? 'All Types' : h}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </Section>
                )}

                {/* Bedrooms (Rent) */}
                {results.some(r => r.postType === 'rent' && r.bedrooms) && (
                    <Section id="bedrooms" title="Bedrooms">
                        <div className="flex flex-wrap gap-2">
                            {['any', '1', '2', '3', '4+'].map(b => (
                                <button
                                    key={b}
                                    onClick={() => setFilters(p => ({ ...p, bedrooms: b }))}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${filters.bedrooms === b ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'}`}
                                >
                                    {b === 'any' ? 'Any' : `${b} bed`}
                                </button>
                            ))}
                        </div>
                    </Section>
                )}

                {/* Job Type */}
                {allJobTypes.length > 0 && (
                    <Section id="salary" title="Job Type">
                        <div className="space-y-1.5">
                            {['all', ...allJobTypes].map(j => (
                                <label key={j} className="flex items-center gap-2 cursor-pointer group">
                                    <input
                                        type="radio"
                                        name="jobType"
                                        value={j}
                                        checked={filters.jobType === j}
                                        onChange={() => setFilters(p => ({ ...p, jobType: j }))}
                                        className="w-3.5 h-3.5 accent-blue-600"
                                    />
                                    <span className={`text-xs capitalize ${filters.jobType === j ? 'text-blue-600 font-semibold' : 'text-gray-600'}`}>
                                        {j === 'all' ? 'All Types' : j}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </Section>
                )}
            </div>

            {isMobile && (
                <div className="sticky bottom-0 p-4 bg-white border-t border-gray-100">
                    <button
                        onClick={onClose}
                        className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold text-sm hover:bg-blue-700 transition-colors"
                    >
                        Show Results
                    </button>
                </div>
            )}
        </div>
    );
};

// ==================== ACTIVE FILTER CHIPS ====================
const ActiveFilterChips = ({ filters, setFilters, defaultFilters }) => {
    const chips = [];
    if (filters.postType !== 'all') chips.push({ key: 'postType', label: filters.postType === 'sell' ? 'Products' : filters.postType === 'rent' ? 'Rentals' : 'Jobs' });
    if (filters.minPrice > 0) chips.push({ key: 'minPrice', label: `Min $${filters.minPrice}` });
    if (filters.maxPrice < defaultFilters.maxPrice) chips.push({ key: 'maxPrice', label: `Max $${filters.maxPrice}` });
    if (filters.condition !== 'all') chips.push({ key: 'condition', label: filters.condition });
    if (filters.housingType !== 'all') chips.push({ key: 'housingType', label: filters.housingType });
    if (filters.bedrooms !== 'any') chips.push({ key: 'bedrooms', label: `${filters.bedrooms} bed` });
    if (filters.jobType !== 'all') chips.push({ key: 'jobType', label: filters.jobType });
    if (filters.sortBy !== 'relevance') chips.push({ key: 'sortBy', label: filters.sortBy.replace('_', ': ') });

    if (chips.length === 0) return null;

    return (
        <div className="flex flex-wrap gap-2 mb-4">
            {chips.map(chip => (
                <span key={chip.key} className="flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-full border border-blue-200">
                    {chip.label}
                    <button
                        onClick={() => setFilters(p => ({ ...p, [chip.key]: defaultFilters[chip.key] }))}
                        className="hover:text-red-500 transition-colors"
                    >
                        <FaTimes className="text-[9px]" />
                    </button>
                </span>
            ))}
            <button
                onClick={() => setFilters(defaultFilters)}
                className="px-3 py-1 text-xs text-red-500 hover:text-red-700 font-medium underline"
            >
                Clear all
            </button>
        </div>
    );
};

// ==================== MAIN COMPONENT ====================
const HeroSearchResult = () => {
    const navigate = useNavigate();
    const params = useParams();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const { user } = useContext(authContext);

    const formatUrlSegment = (text) => {
        if (!text) return 'unknown';
        return text.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '').replace(/--+/g, '-').replace(/^-+|-+$/g, '');
    };

    const slugToText = (slug) => {
        if (!slug) return '';
        return slug.replace(/-/g, ' ').split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    };

    const slug = params.keyword || '';
    const searchText = slugToText(slug);

    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [savedPosts, setSavedPosts] = useState(new Set());
    const [savingPost, setSavingPost] = useState(null);
    const [showMobileFilter, setShowMobileFilter] = useState(false);

    const [searchInfo, setSearchInfo] = useState({
        postType: queryParams.get('type') || 'all',
        page: parseInt(queryParams.get('page')) || 1,
        limit: 20
    });

    const [pagination, setPagination] = useState({
        currentPage: 1, totalPages: 1, totalResults: 0, hasNext: false, hasPrev: false
    });

    // ==================== FILTERS STATE ====================
    const defaultFilters = useMemo(() => ({
        postType: 'all',
        minPrice: 0,
        maxPrice: 999999,
        condition: 'all',
        jobType: 'all',
        housingType: 'all',
        bedrooms: 'any',
        sortBy: 'relevance',
    }), []);

    const [filters, setFilters] = useState(defaultFilters);

    // ==================== CLIENT-SIDE FILTERING + SORTING ====================
    const filteredAndSorted = useMemo(() => {
        let data = [...results];

        // Post type filter
        if (filters.postType !== 'all') {
            data = data.filter(r => r.postType === filters.postType);
        }

        // Price filter
        data = data.filter(r => {
            const price = r.price || r.monthlyRent || r.salaryRange?.min || 0;
            return price >= filters.minPrice && price <= filters.maxPrice;
        });

        // Condition filter (sell)
        if (filters.condition !== 'all') {
            data = data.filter(r => r.condition === filters.condition);
        }

        // Housing type filter (rent)
        if (filters.housingType !== 'all') {
            data = data.filter(r => r.housingType === filters.housingType);
        }

        // Bedrooms filter (rent)
        if (filters.bedrooms !== 'any') {
            data = data.filter(r => {
                if (!r.bedrooms) return false;
                if (filters.bedrooms === '4+') return Number(r.bedrooms) >= 4;
                return String(r.bedrooms) === filters.bedrooms;
            });
        }

        // Job type filter
        if (filters.jobType !== 'all') {
            data = data.filter(r => r.jobType === filters.jobType);
        }

        // Sorting
        data.sort((a, b) => {
            const getP = (r) => r.price || r.monthlyRent || r.salaryRange?.min || 0;
            switch (filters.sortBy) {
                case 'price_asc': return getP(a) - getP(b);
                case 'price_desc': return getP(b) - getP(a);
                case 'newest': return new Date(b.createdAt) - new Date(a.createdAt);
                case 'oldest': return new Date(a.createdAt) - new Date(b.createdAt);
                case 'views': return (b.views || 0) - (a.views || 0);
                default: return 0;
            }
        });

        return data;
    }, [results, filters]);

    // ==================== DATA FETCHING ====================
    useEffect(() => {
        if (user?.uid) fetchSavedPosts();
    }, [user]);

    const fetchSavedPosts = async () => {
        try {
            const response = await axios.get(`https://zilloway-server-with-ver.vercel.app/api/bookmark/user-saved-posts/${user.uid}`);
            if (response.data.success) setSavedPosts(new Set(response.data.data.map(p => p.postId)));
        } catch { }
    };

    const handleSavePost = async (postId, postType, e) => {
        e.stopPropagation();
        if (!user) { navigate('/sign-in'); return; }
        setSavingPost(postId);
        try {
            if (savedPosts.has(postId)) {
                await axios.delete(`https://zilloway-server-with-ver.vercel.app/api/bookmark/remove-saved-post`, { data: { userId: user.uid, postId, postType } });
                setSavedPosts(p => { const s = new Set(p); s.delete(postId); return s; });
            } else {
                await axios.post(`https://zilloway-server-with-ver.vercel.app/api/bookmark/save-post`, { userId: user.uid, postId, postType });
                setSavedPosts(p => new Set(p.add(postId)));
            }
        } catch { }
        finally { setSavingPost(null); }
    };

    const fetchSearchResults = async (page = searchInfo.page) => {
        if (!searchText) { setError("No search term provided"); setLoading(false); return; }
        setLoading(true); setError("");
        try {
            const response = await fetch("https://zilloway-server-with-ver.vercel.app/api/main-search-box/hero-search", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ location: searchText, postType: searchInfo.postType, page, limit: searchInfo.limit }),
            });
            const result = await response.json();
            if (result.success) {
                setResults(result.data.results || []);
                setPagination({
                    currentPage: result.data.currentPage || 1, totalPages: result.data.totalPages || 1,
                    totalResults: result.data.totalResults || 0, hasNext: result.data.hasNext || false, hasPrev: result.data.hasPrev || false
                });
            } else { setError(result.message || "No results found"); setResults([]); }
        } catch { setError("Network error."); setResults([]); }
        finally { setLoading(false); }
    };

    useEffect(() => { if (searchText) fetchSearchResults(searchInfo.page); }, [searchText, searchInfo.postType]);

    const handlePageChange = (newPage) => {
        setSearchInfo(p => ({ ...p, page: newPage }));
        fetchSearchResults(newPage);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // ==================== UTILITIES ====================
    const getStateAndCityFromPost = (post) => {
        let state = 'unknown', city = 'unknown';
        if (post.postType === 'sell' && post.location && typeof post.location === 'object') {
            city = formatUrlSegment(post.location.city || 'unknown');
            state = formatUrlSegment(post.location.state || 'unknown');
        } else if (post.postType === 'rent' && post.state && typeof post.state === 'object') {
            state = formatUrlSegment(post.state.state || 'unknown');
            city = formatUrlSegment(post.state.city || 'unknown');
        } else if (post.postType === 'job' && post.location && typeof post.location === 'object') {
            state = formatUrlSegment(post.location.state || 'unknown');
            city = formatUrlSegment(post.location.city || 'unknown');
        }
        return { state, city };
    };

    const handlePostClick = (post) => {
        const { state, city } = getStateAndCityFromPost(post);
        switch (post.postType) {
            case 'sell': navigate(`/sell-product/${city}/${post._id}`); break;
            case 'rent': navigate(`/rent/${state}/${city}/${post._id}`); break;
            case 'job': navigate(`/job/${state}/${city}/${post._id}`); break;
        }
    };

    const getPrimaryImage = (item) => {
        if (item.images?.length > 0) { const p = item.images.find(i => i.isPrimary); return p?.url || item.images[0].url; }
        if (item.photos?.length > 0) { const p = item.photos.find(i => i.isPrimary); return p?.url || item.photos[0].url; }
        return null;
    };

    const getLocationText = (item) => {
        if (item.postType === 'rent' && item.state) return item.state.city || item.state.state || "Unknown";
        if (item.location && typeof item.location === 'object') return item.location.city || item.location.state || "Unknown";
        return "Unknown";
    };

    const getBrandText = (item) => {
        switch (item.postType) {
            case 'sell': return item.brand || item.category || "Product";
            case 'rent': return item.housingType || "Property";
            case 'job': return item.category?.name || item.category || "Position";
            default: return "General";
        }
    };

    const getPriceDisplay = (item) => {
        if (item.postType === 'sell' && item.price) return { amount: `$${Number(item.price).toLocaleString()}`, suffix: '' };
        if (item.postType === 'rent' && item.monthlyRent) return { amount: `$${Number(item.monthlyRent).toLocaleString()}`, suffix: '/mo' };
        if (item.postType === 'job' && item.salaryRange) return { amount: `$${Number(item.salaryRange.min).toLocaleString()}`, suffix: '+' };
        return { amount: 'N/A', suffix: '' };
    };

    const getTimeAgo = (dateString) => {
        if (!dateString) return "Recently";
        const diff = Math.ceil((Date.now() - new Date(dateString)) / (1000 * 60 * 60 * 24));
        if (diff === 1) return "1 day ago";
        if (diff < 7) return `${diff} days ago`;
        if (diff < 30) return `${Math.ceil(diff / 7)} weeks ago`;
        return `${Math.ceil(diff / 30)} months ago`;
    };

    const getPostTypeBadge = (type) => {
        const map = { sell: { label: 'Product', color: 'bg-green-100 text-green-700' }, rent: { label: 'Rental', color: 'bg-blue-100 text-blue-700' }, job: { label: 'Job', color: 'bg-purple-100 text-purple-700' } };
        return map[type] || { label: type, color: 'bg-gray-100 text-gray-700' };
    };

    const renderPagination = () => {
        const pages = [];
        const { currentPage, totalPages } = pagination;
        const max = 5;
        let start = Math.max(1, currentPage - Math.floor(max / 2));
        let end = Math.min(totalPages, start + max - 1);
        if (end - start + 1 < max) start = Math.max(1, end - max + 1);

        if (currentPage > 1) pages.push(<button key="prev" onClick={() => handlePageChange(currentPage - 1)} className="px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm transition-colors">Prev</button>);
        for (let i = start; i <= end; i++) pages.push(<button key={i} onClick={() => handlePageChange(i)} className={`w-9 h-9 border rounded-lg text-sm font-medium transition-colors ${currentPage === i ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 hover:bg-gray-50'}`}>{i}</button>);
        if (currentPage < totalPages) pages.push(<button key="next" onClick={() => handlePageChange(currentPage + 1)} className="px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm transition-colors">Next</button>);
        return pages;
    };

    // ==================== LOADING / ERROR ====================
    if (loading) return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center">
                <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600 font-medium">Searching for "<span className="text-blue-600">{searchText}</span>"</p>
            </div>
        </div>
    );

    if (error && results.length === 0) return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
            <div className="bg-white rounded-2xl p-10 text-center max-w-md shadow-sm border border-gray-200">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">No Results Found</h3>
                <p className="text-gray-500 mb-6">No matches for "<span className="font-semibold text-gray-700">{searchText}</span>"</p>
                <button onClick={() => navigate('/')} className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors">Back to Home</button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Mobile Filter Drawer */}
            {showMobileFilter && (
                <div className="fixed inset-0 z-50 md:hidden">
                    <div className="absolute inset-0 bg-black/50" onClick={() => setShowMobileFilter(false)} />
                    <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl">
                        <FilterPanel
                            filters={filters}
                            setFilters={setFilters}
                            results={results}
                            onClose={() => setShowMobileFilter(false)}
                            isMobile={true}
                        />
                    </div>
                </div>
            )}

            <div className="max-w-7xl mx-auto px-4 py-6 md:py-8">
                {/* Page Header */}
                <div className="mb-6">
                    <div className="flex items-start justify-between flex-wrap gap-3">
                        <div>
                            <h1 className="text-xl md:text-2xl font-bold text-gray-800">
                                Results for "<span className="text-blue-600">{searchText}</span>"
                            </h1>
                            <p className="text-gray-500 text-sm mt-1">
                                <span className="font-semibold text-gray-700">{filteredAndSorted.length}</span> of {pagination.totalResults} listings
                                {filteredAndSorted.length !== results.length && (
                                    <span className="ml-2 text-blue-600 font-medium">(filtered)</span>
                                )}
                            </p>
                        </div>

                        {/* Mobile filter button */}
                        <button
                            onClick={() => setShowMobileFilter(true)}
                            className="md:hidden flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 shadow-sm hover:border-blue-300 transition-all"
                        >
                            <FaSlidersH className="text-blue-600" />
                            <span>Filters</span>
                            {Object.entries(filters).filter(([k, v]) => v !== defaultFilters[k]).length > 0 && (
                                <span className="w-5 h-5 bg-blue-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                                    {Object.entries(filters).filter(([k, v]) => v !== defaultFilters[k]).length}
                                </span>
                            )}
                        </button>
                    </div>

                    {/* Active Filter Chips */}
                    <div className="mt-3">
                        <ActiveFilterChips filters={filters} setFilters={setFilters} defaultFilters={defaultFilters} />
                    </div>
                </div>

                {/* Main Layout */}
                <div className="flex gap-6">
                    {/* Desktop Sidebar Filter */}
                    <aside className="hidden md:block w-56 lg:w-64 flex-shrink-0">
                        <FilterPanel
                            filters={filters}
                            setFilters={setFilters}
                            results={results}
                            onClose={() => { }}
                            isMobile={false}
                        />
                    </aside>

                    {/* Results */}
                    <main className="flex-1 min-w-0">
                        {filteredAndSorted.length === 0 ? (
                            <div className="bg-white rounded-2xl p-12 text-center border border-gray-200">
                                <div className="text-5xl mb-4">🎯</div>
                                <h3 className="text-lg font-bold text-gray-800 mb-2">No matches with these filters</h3>
                                <p className="text-gray-500 text-sm mb-4">Try adjusting or clearing your filters</p>
                                <button onClick={() => setFilters(defaultFilters)} className="px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors">
                                    Clear Filters
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {filteredAndSorted.map((item, index) => {
                                        const img = getPrimaryImage(item);
                                        const loc = getLocationText(item);
                                        const brand = getBrandText(item);
                                        const { amount, suffix } = getPriceDisplay(item);
                                        const isSaved = savedPosts.has(item._id);
                                        const badge = getPostTypeBadge(item.postType);

                                        return (
                                            <div
                                                key={item._id || index}
                                                onClick={() => handlePostClick(item)}
                                                className="bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all duration-300 overflow-hidden cursor-pointer group relative"
                                            >
                                                {/* Save button */}
                                                <button
                                                    onClick={(e) => handleSavePost(item._id, item.postType, e)}
                                                    disabled={savingPost === item._id}
                                                    className={`absolute top-3 right-3 z-20 w-8 h-8 flex items-center justify-center rounded-full shadow-lg transition-all ${isSaved ? 'bg-blue-600 text-white' : 'bg-white/90 text-gray-500 hover:text-blue-600'}`}
                                                >
                                                    {savingPost === item._id
                                                        ? <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                                        : isSaved ? <FaBookmark className="text-xs" /> : <FaRegBookmark className="text-xs" />}
                                                </button>

                                                {/* Premium Badge */}
                                                {item?.paymentInfo?.amount > 0 && (
                                                    <div className="absolute top-3 left-3 z-10 bg-gradient-to-r from-amber-400 to-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">PREMIUM</div>
                                                )}

                                                {/* Image */}
                                                <div className="relative h-44 overflow-hidden bg-gray-100">
                                                    {img ? (
                                                        <img src={img} alt={item.productName || item.postingTitle || item.jobTitle} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-3xl text-gray-300">
                                                            {item.postType === 'rent' ? '🏠' : item.postType === 'job' ? '💼' : '📦'}
                                                        </div>
                                                    )}
                                                    {/* Post type badge */}
                                                    <span className={`absolute bottom-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-full ${badge.color}`}>{badge.label}</span>
                                                    {/* Condition */}
                                                    {item.condition && (
                                                        <span className="absolute bottom-2 right-2 text-[10px] font-medium px-2 py-0.5 rounded-full bg-white/90 text-gray-700 capitalize">{item.condition}</span>
                                                    )}
                                                </div>

                                                {/* Content */}
                                                <div className="p-4">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <span className="text-[11px] text-gray-400 font-medium uppercase tracking-wide truncate">{brand}</span>
                                                        <span className="flex items-center gap-1 text-[11px] text-gray-400 flex-shrink-0 ml-2">
                                                            <HiOutlineLocationMarker className="text-gray-400" />
                                                            <span className="truncate max-w-[70px]">{loc}</span>
                                                        </span>
                                                    </div>

                                                    <h3 className="font-semibold text-gray-800 text-sm mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors leading-snug">
                                                        {item.productName || item.postingTitle || item.jobTitle || 'No Title'}
                                                    </h3>

                                                    {/* Rent extra info */}
                                                    {item.postType === 'rent' && (
                                                        <div className="flex items-center gap-2 text-[11px] text-gray-500 mb-2">
                                                            {item.bedrooms && <span>🛏 {item.bedrooms}bd</span>}
                                                            {item.bathrooms && <span>🚿 {item.bathrooms}ba</span>}
                                                        </div>
                                                    )}

                                                    <div className="flex items-end justify-between mt-2">
                                                        <div>
                                                            <span className="text-xl font-bold text-gray-900">{amount}</span>
                                                            {suffix && <span className="text-xs text-gray-400 ml-0.5">{suffix}</span>}
                                                        </div>
                                                        <div className="flex items-center gap-1 text-[11px] text-gray-400">
                                                            <CiCalendar className="text-sm" />
                                                            <span>{getTimeAgo(item.createdAt)}</span>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                                                        <div className="flex items-center gap-1 text-[11px] text-gray-400">
                                                            <CiSearch className="text-sm" />
                                                            <span>{item.views || 0} views</span>
                                                        </div>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); handlePostClick(item); }}
                                                            className="flex items-center gap-1 text-xs text-blue-600 font-semibold hover:text-blue-700 transition-colors"
                                                        >
                                                            View
                                                            <MdKeyboardArrowRight className="text-base group-hover:translate-x-0.5 transition-transform" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Pagination */}
                                {pagination.totalPages > 1 && (
                                    <div className="flex justify-center items-center gap-2 mt-8 mb-4">
                                        {renderPagination()}
                                    </div>
                                )}
                            </>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default HeroSearchResult;