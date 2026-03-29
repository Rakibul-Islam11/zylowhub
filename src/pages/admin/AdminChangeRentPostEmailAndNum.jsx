import React, { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { FaSync, FaHistory, FaCheckSquare, FaSquare, FaBolt } from 'react-icons/fa';

const AdminChangeRentPostEmailAndNum = () => {
    const [rentPosts, setRentPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);
    const [stats, setStats] = useState({});
    const [lastUpdated, setLastUpdated] = useState(null);

    // পেজিনেশন স্টেট
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalPosts, setTotalPosts] = useState(0);

    // ✅ বাল্ক সিলেকশন স্টেট
    const [selectedPosts, setSelectedPosts] = useState(new Set());
    const [bulkEmail, setBulkEmail] = useState('');
    const [bulkPhone, setBulkPhone] = useState('');
    const [bulkLoading, setBulkLoading] = useState(false);
    const [bulkCount, setBulkCount] = useState(''); // কতটা পোস্ট সিলেক্ট করবে
    const [showBulkPanel, setShowBulkPanel] = useState(false);

    // এডভান্সড ফিল্টার স্টেট
    const [filters, setFilters] = useState({
        search: '',
        city: '',
        area: '',
        minPrice: '',
        maxPrice: '',
        bedrooms: '',
        status: '',
        isPremium: '',
        minRating: ''
    });

    const [showFilters, setShowFilters] = useState(false);
    const searchTimeoutRef = useRef(null);
    const [activeFiltersCount, setActiveFiltersCount] = useState(0);

    // রিফ্রেশ ফাংশন
    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        try {
            await fetchRentPosts(currentPage, filters, true);
            Swal.fire({
                icon: 'success',
                title: 'রিফ্রেশ সম্পন্ন!',
                text: 'পোস্টগুলো সফলভাবে রিফ্রেশ হয়েছে',
                timer: 1500,
                showConfirmButton: false,
                toast: true,
                position: 'top-end',
            });
            setLastUpdated(new Date());
        } catch (error) {
            console.error('Error refreshing data:', error);
            Swal.fire({
                icon: 'error',
                title: 'রিফ্রেশ ব্যর্থ!',
                text: 'ডাটা রিফ্রেশ করতে সমস্যা হয়েছে।',
                confirmButtonText: 'ঠিক আছে',
                confirmButtonColor: '#EF4444'
            });
        } finally {
            setRefreshing(false);
        }
    }, [currentPage, filters]);

    // ডাটা ফেচ ফাংশন
    const fetchRentPosts = useCallback(async (page = 1, currentFilters = filters, isRefreshing = false) => {
        if (!isRefreshing) setLoading(true);
        try {
            const activeFilters = {};
            Object.keys(currentFilters).forEach(key => {
                if (currentFilters[key] && currentFilters[key].toString().trim() !== '') {
                    activeFilters[key] = currentFilters[key];
                }
            });

            const params = new URLSearchParams({ page, limit: 15, ...activeFilters });
            if (isRefreshing) params.append('_t', Date.now());

            const response = await axios.get(`https://zilloway-server-with-ver.vercel.app/api/rent-post-num-em-change/get-all-rent-post?${params}`);

            if (response.data.success) {
                setRentPosts(response.data.data);
                setCurrentPage(response.data.pagination.currentPage);
                setTotalPages(response.data.pagination.totalPages);
                setTotalPosts(response.data.pagination.totalPosts);
                setStats(response.data.stats || {});
                setActiveFiltersCount(Object.keys(activeFilters).length);
                if (isRefreshing) setLastUpdated(new Date());
            }
        } catch (err) {
            setError(err.message);
            console.error('Error fetching rent posts:', err);
        } finally {
            if (!isRefreshing) setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchRentPosts(1, filters, false);
    }, []);

    // ✅ সিঙ্গেল পোস্ট সিলেক্ট/ডিসিলেক্ট
    const toggleSelectPost = (postId) => {
        setSelectedPosts(prev => {
            const newSet = new Set(prev);
            if (newSet.has(postId)) {
                newSet.delete(postId);
            } else {
                newSet.add(postId);
            }
            return newSet;
        });
    };

    // ✅ কারেন্ট পেজের সব পোস্ট সিলেক্ট/ডিসিলেক্ট
    const toggleSelectAll = () => {
        const currentPageIds = rentPosts.map(p => p._id);
        const allSelected = currentPageIds.every(id => selectedPosts.has(id));

        setSelectedPosts(prev => {
            const newSet = new Set(prev);
            if (allSelected) {
                currentPageIds.forEach(id => newSet.delete(id));
            } else {
                currentPageIds.forEach(id => newSet.add(id));
            }
            return newSet;
        });
    };

    // ✅ নির্দিষ্ট সংখ্যক পোস্ট সিলেক্ট (সার্ভার থেকে ID আনা)
    const handleSelectByCount = async () => {
        const count = parseInt(bulkCount);
        if (!count || count <= 0) {
            Swal.fire({ icon: 'warning', title: 'সঠিক সংখ্যা দিন', text: 'কতটি পোস্ট সিলেক্ট করবেন সেটি লিখুন।' });
            return;
        }

        try {
            setBulkLoading(true);
            const activeFilters = {};
            Object.keys(filters).forEach(key => {
                if (filters[key] && filters[key].toString().trim() !== '') {
                    activeFilters[key] = filters[key];
                }
            });

            const params = new URLSearchParams({ limit: count, page: 1, ...activeFilters });
            const response = await axios.get(`https://zilloway-server-with-ver.vercel.app/api/rent-post-num-em-change/get-post-ids?${params}`);

            if (response.data.success) {
                const ids = response.data.ids;
                setSelectedPosts(prev => {
                    const newSet = new Set(prev);
                    ids.forEach(id => newSet.add(id));
                    return newSet;
                });
                Swal.fire({
                    icon: 'success',
                    title: `${ids.length} টি পোস্ট সিলেক্ট হয়েছে!`,
                    timer: 1500,
                    showConfirmButton: false,
                    toast: true,
                    position: 'top-end'
                });
            }
        } catch (err) {
            Swal.fire({ icon: 'error', title: 'সমস্যা হয়েছে', text: err.message });
        } finally {
            setBulkLoading(false);
        }
    };

    // ✅ সিলেকশন ক্লিয়ার
    const clearSelection = () => {
        setSelectedPosts(new Set());
        setBulkEmail('');
        setBulkPhone('');
        setBulkCount('');
    };

    // ✅ বাল্ক আপডেট - ইমেইল ও ফোন একসাথে
    const handleBulkUpdate = async () => {
        if (selectedPosts.size === 0) {
            Swal.fire({ icon: 'warning', title: 'কোনো পোস্ট সিলেক্ট করা হয়নি!', text: 'আগে পোস্ট সিলেক্ট করুন।' });
            return;
        }
        if (!bulkEmail && !bulkPhone) {
            Swal.fire({ icon: 'warning', title: 'তথ্য দিন!', text: 'ইমেইল বা ফোন নাম্বার অন্তত একটি দিন।' });
            return;
        }

        const confirm = await Swal.fire({
            icon: 'question',
            title: 'নিশ্চিত করুন',
            html: `
                <div class="text-left">
                    <p class="mb-2"><strong>${selectedPosts.size} টি পোস্ট</strong> আপডেট হবে।</p>
                    ${bulkEmail ? `<p class="text-sm text-blue-600">📧 নতুন ইমেইল: <strong>${bulkEmail}</strong></p>` : ''}
                    ${bulkPhone ? `<p class="text-sm text-green-600">📞 নতুন ফোন: <strong>${bulkPhone}</strong></p>` : ''}
                </div>
            `,
            showCancelButton: true,
            confirmButtonText: 'হ্যাঁ, আপডেট করুন',
            cancelButtonText: 'বাতিল',
            confirmButtonColor: '#3B82F6',
            cancelButtonColor: '#6B7280'
        });

        if (!confirm.isConfirmed) return;

        setBulkLoading(true);
        try {
            const response = await axios.put(
                'https://zilloway-server-with-ver.vercel.app/api/rent-post-num-em-change/bulk-update',
                {
                    postIds: Array.from(selectedPosts),
                    email: bulkEmail || undefined,
                    phoneNumber: bulkPhone || undefined
                }
            );

            if (response.data.success) {
                Swal.fire({
                    icon: 'success',
                    title: '✅ সফল!',
                    html: `<p>${response.data.modifiedCount} টি পোস্ট সফলভাবে আপডেট হয়েছে।</p>`,
                    timer: 2000,
                    showConfirmButton: false
                });
                clearSelection();
                await fetchRentPosts(currentPage, filters, false);
                setLastUpdated(new Date());
            }
        } catch (err) {
            Swal.fire({ icon: 'error', title: '❌ ব্যর্থ!', text: err.response?.data?.message || err.message });
        } finally {
            setBulkLoading(false);
        }
    };

    // সিঙ্গেল আপডেট ফাংশন
    const handleEmailUpdate = async (postId, newEmail) => {
        try {
            await axios.put(`https://zilloway-server-with-ver.vercel.app/api/rent-post-num-em-change/update-email/${postId}`, { email: newEmail });
            await fetchRentPosts(currentPage, filters, false);
            Swal.fire({ icon: 'success', title: '✅ সফল!', text: 'ইমেইল আপডেট হয়েছে', timer: 1500, showConfirmButton: false, toast: true, position: 'top-end' });
            setLastUpdated(new Date());
        } catch (err) {
            Swal.fire({ icon: 'error', title: '❌ সমস্যা!', text: 'ইমেইল আপডেট করতে সমস্যা হয়েছে' });
        }
    };

    const handlePhoneUpdate = async (postId, newPhone) => {
        try {
            await axios.put(`https://zilloway-server-with-ver.vercel.app/api/rent-post-num-em-change/update-phone/${postId}`, { phoneNumber: newPhone });
            await fetchRentPosts(currentPage, filters, false);
            Swal.fire({ icon: 'success', title: '✅ সফল!', text: 'ফোন নাম্বার আপডেট হয়েছে', timer: 1500, showConfirmButton: false, toast: true, position: 'top-end' });
            setLastUpdated(new Date());
        } catch (err) {
            Swal.fire({ icon: 'error', title: '❌ সমস্যা!', text: 'ফোন নাম্বার আপডেট করতে সমস্যা হয়েছে' });
        }
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => {
            const newFilters = { ...prev, [name]: value };
            if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
            searchTimeoutRef.current = setTimeout(() => {
                setCurrentPage(1);
                fetchRentPosts(1, newFilters, false);
            }, 500);
            return newFilters;
        });
    };

    const resetFilters = () => {
        const emptyFilters = { search: '', city: '', area: '', minPrice: '', maxPrice: '', bedrooms: '', status: '', isPremium: '', minRating: '' };
        setFilters(emptyFilters);
        setCurrentPage(1);
        fetchRentPosts(1, emptyFilters, false);
        setShowFilters(false);
        setTimeout(() => handleRefresh(), 500);
    };

    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
        fetchRentPosts(newPage, filters, false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    useEffect(() => {
        return () => { if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current); };
    }, []);

    const currentPageAllSelected = rentPosts.length > 0 && rentPosts.every(p => selectedPosts.has(p._id));
    const currentPageSomeSelected = rentPosts.some(p => selectedPosts.has(p._id));

    if (loading && rentPosts.length === 0) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-gray-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto"></div>
                    <p className="mt-4 text-gray-600 text-lg">লোড হচ্ছে...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 max-w-7xl">

                {/* হেডার */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 sm:p-6 rounded-xl shadow-lg mb-4 sm:mb-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex-1">
                            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white flex items-center gap-2 flex-wrap">
                                <span className="text-2xl sm:text-3xl">📧📞</span>
                                <span>ইমেইল ও ফোন নাম্বার আপডেট</span>
                            </h1>
                            <p className="text-blue-100 text-sm sm:text-base mt-1">পোস্টের ইমেইল এবং ফোন নাম্বার আপডেট করুন</p>
                            {lastUpdated && (
                                <div className="hidden sm:flex items-center mt-2 text-xs text-blue-200">
                                    <FaHistory className="mr-1" />
                                    <span>সর্বশেষ আপডেট: {lastUpdated.toLocaleString('bn-BD')}</span>
                                </div>
                            )}
                        </div>
                        <div className="flex items-center gap-2 self-end sm:self-center flex-wrap">
                            <button
                                onClick={() => setShowBulkPanel(!showBulkPanel)}
                                className="flex items-center gap-2 px-4 py-2 bg-yellow-400 hover:bg-yellow-300 text-yellow-900 font-semibold rounded-lg transition-all"
                            >
                                <FaBolt className="text-sm" />
                                <span className="text-sm">বাল্ক আপডেট</span>
                                {selectedPosts.size > 0 && (
                                    <span className="bg-yellow-700 text-white text-xs px-2 py-0.5 rounded-full">{selectedPosts.size}</span>
                                )}
                            </button>
                            <button
                                onClick={handleRefresh}
                                disabled={refreshing}
                                className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <FaSync className={`text-sm ${refreshing ? 'animate-spin' : ''}`} />
                                <span className="text-sm font-medium">{refreshing ? 'রিফ্রেশ হচ্ছে...' : 'রিফ্রেশ'}</span>
                            </button>
                            {activeFiltersCount > 0 && (
                                <span className="inline-block bg-white/20 text-white px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium">
                                    {activeFiltersCount} টি ফিল্টার
                                </span>
                            )}
                        </div>
                    </div>
                    {lastUpdated && (
                        <div className="sm:hidden flex items-center mt-3 text-xs text-blue-200">
                            <FaHistory className="mr-1 shrink-0" />
                            <span className="truncate">সর্বশেষ আপডেট: {lastUpdated.toLocaleTimeString('bn-BD')}</span>
                        </div>
                    )}
                </div>

                {/* ✅ বাল্ক আপডেট প্যানেল */}
                {showBulkPanel && (
                    <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-300 rounded-xl p-4 sm:p-6 mb-4 sm:mb-6 shadow-md">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-base sm:text-lg font-bold text-yellow-800 flex items-center gap-2">
                                <FaBolt className="text-yellow-600" />
                                বাল্ক আপডেট প্যানেল
                            </h2>
                            <button onClick={() => setShowBulkPanel(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
                        </div>

                        {/* সিলেকশন অপশন */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                            {/* কারেন্ট পেজ সিলেক্ট */}
                            <div className="bg-white rounded-lg p-3 border border-yellow-200">
                                <p className="text-xs font-semibold text-gray-600 mb-2">📄 কারেন্ট পেজ</p>
                                <button
                                    onClick={toggleSelectAll}
                                    className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all
                                        ${currentPageAllSelected
                                            ? 'bg-blue-600 text-white'
                                            : currentPageSomeSelected
                                                ? 'bg-blue-100 text-blue-700 border border-blue-300'
                                                : 'bg-gray-100 text-gray-700 hover:bg-blue-50'}`}
                                >
                                    {currentPageAllSelected ? <FaCheckSquare /> : <FaSquare />}
                                    {currentPageAllSelected ? 'সব ডিসিলেক্ট' : 'সব সিলেক্ট'}
                                    <span className="text-xs">({rentPosts.length})</span>
                                </button>
                            </div>

                            {/* কাস্টম সংখ্যায় সিলেক্ট */}
                            <div className="bg-white rounded-lg p-3 border border-yellow-200">
                                <p className="text-xs font-semibold text-gray-600 mb-2">🔢 সংখ্যা দিয়ে সিলেক্ট</p>
                                <div className="flex gap-2">
                                    <input
                                        type="number"
                                        value={bulkCount}
                                        onChange={e => setBulkCount(e.target.value)}
                                        placeholder="যেমন: 50"
                                        className="flex-1 p-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-400"
                                        min="1"
                                        max={totalPosts}
                                    />
                                    <button
                                        onClick={handleSelectByCount}
                                        disabled={bulkLoading || !bulkCount}
                                        className="px-3 py-2 bg-yellow-500 text-white rounded-lg text-sm font-medium hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                    >
                                        {bulkLoading ? '...' : 'নাও'}
                                    </button>
                                </div>
                                <p className="text-xs text-gray-400 mt-1">সর্বোচ্চ: {totalPosts} পোস্ট</p>
                            </div>

                            {/* সিলেকশন তথ্য */}
                            <div className="bg-white rounded-lg p-3 border border-yellow-200">
                                <p className="text-xs font-semibold text-gray-600 mb-2">✅ সিলেক্টেড</p>
                                <div className="flex items-center justify-between">
                                    <span className="text-2xl font-bold text-blue-600">{selectedPosts.size}</span>
                                    <button
                                        onClick={clearSelection}
                                        disabled={selectedPosts.size === 0}
                                        className="text-xs text-red-500 hover:text-red-700 disabled:opacity-40 disabled:cursor-not-allowed underline"
                                    >
                                        ক্লিয়ার
                                    </button>
                                </div>
                                <p className="text-xs text-gray-400">মোট {totalPosts} এর মধ্যে</p>
                            </div>
                        </div>

                        {/* বাল্ক ইনপুট ফিল্ড */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">📧 নতুন ইমেইল (সব সিলেক্টেড পোস্টে)</label>
                                <input
                                    type="email"
                                    value={bulkEmail}
                                    onChange={e => setBulkEmail(e.target.value)}
                                    placeholder="নতুন ইমেইল লিখুন..."
                                    className="w-full p-2.5 text-sm border-2 border-yellow-300 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-500 bg-white"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">📞 নতুন ফোন নাম্বার (সব সিলেক্টেড পোস্টে)</label>
                                <input
                                    type="tel"
                                    value={bulkPhone}
                                    onChange={e => setBulkPhone(e.target.value)}
                                    placeholder="নতুন ফোন নাম্বার লিখুন..."
                                    className="w-full p-2.5 text-sm border-2 border-yellow-300 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-500 bg-white"
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-3 flex-wrap">
                            <button
                                onClick={handleBulkUpdate}
                                disabled={bulkLoading || selectedPosts.size === 0 || (!bulkEmail && !bulkPhone)}
                                className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm"
                            >
                                {bulkLoading ? (
                                    <><div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div> আপডেট হচ্ছে...</>
                                ) : (
                                    <><FaBolt /> {selectedPosts.size} টি পোস্ট আপডেট করুন</>
                                )}
                            </button>
                            <p className="text-xs text-gray-500">⚡ শুধু পরিবর্তন করতে চান তা লিখুন। খালি রাখলে সেটি পরিবর্তন হবে না।</p>
                        </div>
                    </div>
                )}

                {/* স্ট্যাটিস্টিক্স কার্ড */}
                {stats && (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4 sm:mb-6">
                        <div className="bg-white p-3 sm:p-4 rounded-xl shadow-sm border border-gray-100">
                            <p className="text-xs sm:text-sm text-gray-500">মোট পোস্ট</p>
                            <p className="text-xl sm:text-2xl font-bold text-gray-800">{totalPosts}</p>
                        </div>
                        <div className="bg-white p-3 sm:p-4 rounded-xl shadow-sm border border-gray-100">
                            <p className="text-xs sm:text-sm text-gray-500">সক্রিয়</p>
                            <p className="text-xl sm:text-2xl font-bold text-green-600">{stats.totalActive || 0}</p>
                        </div>
                        <div className="bg-white p-3 sm:p-4 rounded-xl shadow-sm border border-gray-100">
                            <p className="text-xs sm:text-sm text-gray-500">প্রিমিয়াম</p>
                            <p className="text-xl sm:text-2xl font-bold text-yellow-600">{stats.totalPremium || 0}</p>
                        </div>
                        <div className="bg-white p-3 sm:p-4 rounded-xl shadow-sm border border-gray-100">
                            <p className="text-xs sm:text-sm text-gray-500">গড় ভাড়া</p>
                            <p className="text-xl sm:text-2xl font-bold text-blue-600">৳{stats.avgRent?.toLocaleString() || 0}</p>
                        </div>
                    </div>
                )}

                {/* ফিল্টার টগল বাটন - মোবাইলে */}
                <div className="lg:hidden mb-4">
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="w-full bg-white p-3 sm:p-4 rounded-xl shadow-sm border border-gray-200 flex items-center justify-between"
                    >
                        <div className="flex items-center gap-2">
                            <span className="text-xl">🔍</span>
                            <span className="font-medium text-gray-700">ফিল্টার খুঁজুন</span>
                            {activeFiltersCount > 0 && (
                                <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full text-xs">{activeFiltersCount}</span>
                            )}
                        </div>
                        <svg className={`w-5 h-5 transform transition-transform ${showFilters ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>
                </div>

                {/* ফিল্টার সেকশন */}
                <div className={`bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-gray-100 mb-4 sm:mb-6 ${showFilters ? 'block' : 'hidden lg:block'}`}>
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4">
                        <h2 className="text-base sm:text-lg font-semibold text-gray-800 flex items-center gap-2">
                            <span className="text-xl">🔍</span>ফিল্টার করে খুঁজুন
                        </h2>
                        <button onClick={resetFilters} className="text-sm text-red-500 hover:text-red-700 flex items-center gap-1 self-end sm:self-auto">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                            সব ফিল্টার রিসেট
                        </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                        <div className="sm:col-span-2">
                            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">📝 কীওয়ার্ড সার্চ</label>
                            <input type="text" name="search" value={filters.search} onChange={handleFilterChange} placeholder="টাইটেল, বিবরণ, ইমেইল..." className="w-full p-2.5 sm:p-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
                        </div>
                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">🏙️ শহর</label>
                            <input type="text" name="city" value={filters.city} onChange={handleFilterChange} placeholder="যেমন: Chicago" className="w-full p-2.5 sm:p-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">🗺️ স্টেট</label>
                            <input type="text" name="area" value={filters.area} onChange={handleFilterChange} placeholder="যেমন: Illinois" className="w-full p-2.5 sm:p-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">🛏️ বেডরুম</label>
                            <select name="bedrooms" value={filters.bedrooms} onChange={handleFilterChange} className="w-full p-2.5 sm:p-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                                <option value="">সব</option>
                                <option value="1">১ বেডরুম</option>
                                <option value="2">২ বেডরুম</option>
                                <option value="3">৩ বেডরুম</option>
                                <option value="4">৪ বেডরুম</option>
                                <option value="5+">৫+ বেডরুম</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">💰 নূন্যতম মূল্য</label>
                            <input type="number" name="minPrice" value={filters.minPrice} onChange={handleFilterChange} placeholder="$" className="w-full p-2.5 sm:p-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">💰 সর্বোচ্চ মূল্য</label>
                            <input type="number" name="maxPrice" value={filters.maxPrice} onChange={handleFilterChange} placeholder="$" className="w-full p-2.5 sm:p-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">📊 স্ট্যাটাস</label>
                            <select name="status" value={filters.status} onChange={handleFilterChange} className="w-full p-2.5 sm:p-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                                <option value="">সব</option>
                                <option value="approved">✅ অনুমোদিত</option>
                                <option value="pending">⏳ পেন্ডিং</option>
                                <option value="rejected">❌ বাতিল</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">⭐ প্রিমিয়াম</label>
                            <select name="isPremium" value={filters.isPremium} onChange={handleFilterChange} className="w-full p-2.5 sm:p-3 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                                <option value="">সব</option>
                                <option value="true">শুধু প্রিমিয়াম</option>
                                <option value="false">নন-প্রিমিয়াম</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* পোস্ট গ্রিড */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                    {rentPosts.map(post => {
                        const primaryImage = post.photos?.find(photo => photo.isPrimary) || post.photos?.[0];
                        const isSelected = selectedPosts.has(post._id);

                        return (
                            <div
                                key={post._id}
                                className={`bg-white rounded-xl shadow-sm hover:shadow-md transition-all border-2 overflow-hidden relative
                                    ${isSelected ? 'border-blue-500 ring-2 ring-blue-300' : 'border-gray-100'}`}
                            >
                                {/* ✅ চেকবক্স ওভারলে */}
                                {showBulkPanel && (
                                    <div
                                        className="absolute top-3 left-3 z-10 cursor-pointer"
                                        onClick={() => toggleSelectPost(post._id)}
                                    >
                                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center shadow-md transition-all
                                            ${isSelected ? 'bg-blue-600 text-white' : 'bg-white/90 text-gray-400 border-2 border-gray-300 hover:border-blue-400'}`}>
                                            {isSelected ? <FaCheckSquare className="text-base" /> : <FaSquare className="text-base" />}
                                        </div>
                                    </div>
                                )}

                                {/* সিলেক্টেড ব্যাজ */}
                                {isSelected && showBulkPanel && (
                                    <div className="absolute top-0 left-0 right-0 bg-blue-600/10 h-full pointer-events-none z-0 rounded-xl"></div>
                                )}

                                {/* ছবি */}
                                <div
                                    className={`relative h-48 sm:h-52 bg-gray-100 ${showBulkPanel ? 'cursor-pointer' : ''}`}
                                    onClick={showBulkPanel ? () => toggleSelectPost(post._id) : undefined}
                                >
                                    {primaryImage ? (
                                        <img src={primaryImage.url} alt={post.postingTitle || 'Rent property'} className="w-full h-full object-cover" loading="lazy" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">কোন ছবি নেই</div>
                                    )}
                                    <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                                        {post.isPremium && <span className="bg-yellow-500 text-white px-2 py-1 rounded-lg text-xs font-semibold shadow-lg">⭐ প্রিমিয়াম</span>}
                                    </div>
                                    <div className="absolute top-2 right-2">
                                        <span className={`px-2 py-1 rounded-lg text-xs font-semibold shadow-lg ${post.status === 'approved' ? 'bg-green-500 text-white' : post.status === 'pending' ? 'bg-yellow-500 text-white' : 'bg-red-500 text-white'}`}>
                                            {post.status === 'approved' ? '✅ অনুমোদিত' : post.status === 'pending' ? '⏳ পেন্ডিং' : '❌ বাতিল'}
                                        </span>
                                    </div>
                                    {post.rating && (
                                        <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-1 rounded-lg text-xs">⭐ {post.rating}</div>
                                    )}
                                </div>

                                {/* কন্টেন্ট */}
                                <div className="p-4 sm:p-5">
                                    <h3 className="text-base sm:text-lg font-semibold mb-2 line-clamp-2 text-gray-800">{post.postingTitle || 'Untitled'}</h3>
                                    <p className="text-xs sm:text-sm text-gray-500 mb-2 flex items-center gap-1">
                                        <span>📍</span>
                                        <span className="truncate">{post.state?.city || ''}, {post.state?.state || ''}</span>
                                    </p>
                                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                                        <span className="text-lg sm:text-xl font-bold text-blue-600">${parseInt(post.monthlyRent)?.toLocaleString() || 'N/A'}</span>
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-xs bg-gray-100 px-2 py-1 rounded-lg">🛏️ {post.bedrooms}</span>
                                            <span className="text-xs bg-gray-100 px-2 py-1 rounded-lg">🚿 {post.bathrooms}</span>
                                        </div>
                                    </div>

                                    {/* কন্টাক্ট আপডেট - বাল্ক মোডে ডিম করে দেখানো */}
                                    <div className={`bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-3 sm:p-4 mt-2 transition-opacity ${showBulkPanel && isSelected ? 'opacity-50' : 'opacity-100'}`}>
                                        <h4 className="text-xs sm:text-sm font-semibold text-blue-800 mb-2 flex items-center gap-1">
                                            <span className="text-base">📋</span>
                                            {showBulkPanel && isSelected ? '✅ বাল্ক আপডেটে সিলেক্ট' : 'কন্টাক্ট আপডেট করুন'}
                                        </h4>
                                        {(!showBulkPanel || !isSelected) && (
                                            <>
                                                <div className="mb-3">
                                                    <label className="block text-xs font-medium text-blue-700 mb-1">📧 ইমেইল এড্রেস</label>
                                                    <input
                                                        type="email"
                                                        defaultValue={post.email || ''}
                                                        onBlur={(e) => handleEmailUpdate(post._id, e.target.value)}
                                                        className="w-full p-2 sm:p-2.5 text-sm border-2 border-blue-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 bg-white"
                                                        placeholder="ইমেইল লিখুন"
                                                    />
                                                    <p className="text-xs text-gray-500 mt-1 break-all">বর্তমান: {post.email || 'নেই'}</p>
                                                </div>
                                                <div className="mb-2">
                                                    <label className="block text-xs font-medium text-blue-700 mb-1">📞 ফোন নাম্বার</label>
                                                    <input
                                                        type="tel"
                                                        defaultValue={post.phoneNumber || ''}
                                                        onBlur={(e) => handlePhoneUpdate(post._id, e.target.value)}
                                                        className="w-full p-2 sm:p-2.5 text-sm border-2 border-blue-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 bg-white"
                                                        placeholder="ফোন নাম্বার লিখুন"
                                                    />
                                                    <p className="text-xs text-gray-500 mt-1 break-all">বর্তমান: {post.phoneNumber || 'নেই'}</p>
                                                </div>
                                                <p className="text-[10px] sm:text-xs text-blue-600 mt-2 border-t border-blue-200 pt-2">⚡ ইনপুট ফিল্ড থেকে ক্লিক আউট করলে স্বয়ংক্রিয়ভাবে সেভ হবে</p>
                                            </>
                                        )}
                                        {showBulkPanel && isSelected && (
                                            <div className="text-center py-2">
                                                <p className="text-sm text-blue-700 font-medium">বাল্ক প্যানেল থেকে আপডেট করুন</p>
                                                <button onClick={() => toggleSelectPost(post._id)} className="text-xs text-red-500 underline mt-1">ডিসিলেক্ট করুন</button>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 mt-3 pt-3 border-t border-gray-100">
                                        <span className="flex items-center gap-1">👁️ {post.views || 0}</span>
                                        <span className="flex items-center gap-1">❤️ {post.likes || 0}</span>
                                        <span className="text-[10px] sm:text-xs">📅 {post.createdAt ? new Date(post.createdAt).toLocaleDateString('bn-BD') : 'N/A'}</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* কোনো পোস্ট না থাকলে */}
                {rentPosts.length === 0 && !loading && (
                    <div className="text-center py-12 bg-white rounded-xl shadow-sm">
                        <div className="text-6xl mb-4">🏠</div>
                        <h3 className="text-lg sm:text-xl font-semibold text-gray-700 mb-2">কোনো পোস্ট পাওয়া যায়নি</h3>
                        <p className="text-sm text-gray-500">অনুগ্রহ করে ভিন্ন ফিল্টার ব্যবহার করে দেখুন</p>
                        <button onClick={handleRefresh} disabled={refreshing} className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2 mx-auto">
                            <FaSync className={refreshing ? 'animate-spin' : ''} />
                            {refreshing ? 'রিফ্রেশ হচ্ছে...' : 'রিফ্রেশ করুন'}
                        </button>
                    </div>
                )}

                {/* পেজিনেশন */}
                {totalPages > 1 && (
                    <div className="flex justify-center mt-6 sm:mt-8">
                        <nav className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                            <button onClick={() => handlePageChange(Math.max(currentPage - 1, 1))} disabled={currentPage === 1}
                                className={`px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-colors ${currentPage === 1 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'}`}>
                                পূর্ববর্তী
                            </button>
                            <span className="hidden sm:flex sm:items-center sm:gap-1.5">
                                {[...Array(totalPages).keys()].map(num => {
                                    const page = num + 1;
                                    if (page === 1 || page === totalPages || (page >= currentPage - 2 && page <= currentPage + 2)) {
                                        return (
                                            <button key={page} onClick={() => handlePageChange(page)}
                                                className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg text-sm font-medium ${currentPage === page ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'}`}>
                                                {page}
                                            </button>
                                        );
                                    } else if (page === currentPage - 3 || page === currentPage + 3) {
                                        return <span key={page} className="text-gray-500">...</span>;
                                    }
                                    return null;
                                })}
                            </span>
                            <span className="sm:hidden text-sm bg-white px-4 py-2 rounded-lg border border-gray-200">
                                পৃষ্ঠা {currentPage} / {totalPages}
                            </span>
                            <button onClick={() => handlePageChange(Math.min(currentPage + 1, totalPages))} disabled={currentPage === totalPages}
                                className={`px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-colors ${currentPage === totalPages ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'}`}>
                                পরবর্তী
                            </button>
                        </nav>
                    </div>
                )}

                {/* ফ্লোটিং বাল্ক অ্যাকশন বার - সিলেকশন থাকলে */}
                {selectedPosts.size > 0 && (
                    <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50 w-[95%] max-w-2xl">
                        <div className="bg-blue-700 text-white rounded-2xl shadow-2xl px-4 sm:px-6 py-3 sm:py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="bg-white/20 rounded-full px-3 py-1 text-sm font-bold">{selectedPosts.size}</div>
                                <span className="text-sm font-medium">টি পোস্ট সিলেক্ট করা হয়েছে</span>
                            </div>
                            <div className="flex gap-2 flex-wrap justify-center">
                                <button onClick={() => setShowBulkPanel(true)} className="px-4 py-2 bg-white text-blue-700 rounded-lg text-sm font-semibold hover:bg-blue-50 transition-all">
                                    ⚡ বাল্ক আপডেট
                                </button>
                                <button onClick={clearSelection} className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium transition-all">
                                    ✕ ক্লিয়ার
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminChangeRentPostEmailAndNum;