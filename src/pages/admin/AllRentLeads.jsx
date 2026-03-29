import { useState, useEffect, useContext } from 'react';
import { authContext } from '../../all-contextApi/auth-context/AuthProviderFirebase';
import axios from 'axios';
import Swal from 'sweetalert2';

const AllRentLeads = () => {
    const { isAdmin } = useContext(authContext);
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false); // রিফ্রেশিং স্টেট
    const [stats, setStats] = useState(null);
    const [filters, setFilters] = useState({
        leadType: 'all',
        search: '',
        startDate: '',
        endDate: ''
    });
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalLeads: 0
    });
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(null); // শেষ আপডেটের সময়

    useEffect(() => {
        if (isAdmin()) {
            fetchLeads();
            fetchStats();
        }
    }, [isAdmin, filters, pagination.currentPage]);

    // রিফ্রেশ ফাংশন
    const handleRefresh = async () => {
        setRefreshing(true);
        try {
            // সব ডাটা রিফ্রেশ করুন
            await Promise.all([
                fetchLeads(true), // true = রিফ্রেশ মোড
                fetchStats(true)
            ]);

            // সফল মেসেজ দেখান
            Swal.fire({
                icon: 'success',
                title: 'Refreshed!',
                text: 'Data has been refreshed successfully.',
                timer: 1500,
                showConfirmButton: false,
                toast: true,
                position: 'top-end'
            });

            setLastUpdated(new Date());
        } catch (error) {
            console.error('Error refreshing data:', error);
            Swal.fire({
                icon: 'error',
                title: 'Refresh Failed',
                text: 'Failed to refresh data. Please try again.',
                confirmButtonText: 'OK'
            });
        } finally {
            setRefreshing(false);
        }
    };

    // fetchLeads ফাংশন আপডেট করুন
    const fetchLeads = async (isRefreshing = false) => {
        try {
            if (!isRefreshing) {
                setLoading(true);
            }

            const params = {
                page: pagination.currentPage,
                limit: 10,
                ...(filters.leadType !== 'all' && { leadType: filters.leadType }),
                ...(filters.search && { search: filters.search }),
                ...(filters.startDate && { startDate: filters.startDate }),
                ...(filters.endDate && { endDate: filters.endDate }),
                ...(isRefreshing && { refresh: true }) // রিফ্রেশ প্যারামিটার
            };

            const response = await axios.get('https://zilloway-server-with-ver.vercel.app/api/get-all-rent-leads/leads', { params });

            if (response.data.success) {
                setLeads(response.data.data.leads);
                setPagination(response.data.data.pagination);
            }
        } catch (error) {
            console.error('Error fetching leads:', error);
            if (!isRefreshing) {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'Failed to load leads',
                    confirmButtonText: 'OK'
                });
            }
        } finally {
            if (!isRefreshing) {
                setLoading(false);
            }
        }
    };

    // fetchStats ফাংশন আপডেট করুন
    const fetchStats = async (isRefreshing = false) => {
        try {
            const response = await axios.get('https://zilloway-server-with-ver.vercel.app/api/get-all-rent-leads/leads-stats');
            if (response.data.success) {
                setStats(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const deleteLead = async (leadId) => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: "You won't be able to revert this!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!'
        });

        if (result.isConfirmed) {
            try {
                const response = await axios.delete(`https://zilloway-server-with-ver.vercel.app/api/get-all-rent-leads/leads/${leadId}`);

                if (response.data.success) {
                    Swal.fire({
                        icon: 'success',
                        title: 'Deleted!',
                        text: 'Lead has been deleted.',
                        confirmButtonText: 'OK'
                    });
                    fetchLeads();
                    fetchStats();
                }
            } catch (error) {
                console.error('Error deleting lead:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'Failed to delete lead',
                    confirmButtonText: 'OK'
                });
            }
        }
    };

    const showMessage = (message, senderName) => {
        Swal.fire({
            title: `Message from ${senderName}`,
            text: message,
            confirmButtonText: 'OK',
            width: window.innerWidth < 768 ? '90%' : '600px',
            customClass: {
                popup: 'rounded-lg',
                title: 'text-lg font-semibold',
                htmlContainer: 'text-left'
            }
        });
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const handleFilterChange = (filterType, value) => {
        setFilters(prev => ({
            ...prev,
            [filterType]: value
        }));
        setPagination(prev => ({ ...prev, currentPage: 1 }));
    };

    const handlePageChange = (newPage) => {
        setPagination(prev => ({ ...prev, currentPage: newPage }));
    };

    const clearFilters = () => {
        setFilters({
            leadType: 'all',
            search: '',
            startDate: '',
            endDate: ''
        });
        setPagination(prev => ({ ...prev, currentPage: 1 }));
    };

    // Check if user is admin
    if (!isAdmin()) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="text-center max-w-md w-full">
                    <svg className="w-16 h-16 mx-auto text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-4">Access Denied</h2>
                    <p className="text-gray-600 mt-2 text-sm md:text-base">You need admin privileges to access this page.</p>
                </div>
            </div>
        );
    }

    if (loading && leads.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-4 md:py-8 mb-20 md:mb-0">
            {/* Mobile Header with Menu Button and Refresh */}
            <div className="lg:hidden bg-white shadow-sm border-b sticky top-0 z-10">
                <div className="px-4 py-3 flex items-center justify-between">
                    <button
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
                    <h1 className="text-lg font-semibold text-gray-900">Rent Leads</h1>
                    <button
                        onClick={handleRefresh}
                        disabled={refreshing}
                        className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 disabled:opacity-50"
                    >
                        <svg
                            className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                            />
                        </svg>
                    </button>
                </div>
                {/* Last Updated Time - Mobile */}
                {lastUpdated && (
                    <div className="px-4 pb-2 text-xs text-gray-500 text-right">
                        Last updated: {lastUpdated.toLocaleTimeString()}
                    </div>
                )}
            </div>

            <div className="container mx-auto px-4">
                {/* Header for Desktop with Refresh Button and Last Updated */}
                <div className="hidden lg:flex lg:items-center lg:justify-between mb-6 md:mb-8">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">All Rent Post Leads (Admin)</h1>
                        <p className="text-gray-600 mt-1 md:mt-2 text-sm md:text-base">Manage all leads from all users in the system</p>
                    </div>
                    <div className="flex items-center space-x-4">
                        {lastUpdated && (
                            <div className="text-sm text-gray-500">
                                Last updated: {lastUpdated.toLocaleString()}
                            </div>
                        )}
                        <button
                            onClick={handleRefresh}
                            disabled={refreshing}
                            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <svg
                                className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`}
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                />
                            </svg>
                            {refreshing ? 'Refreshing...' : 'Refresh Data'}
                        </button>
                    </div>
                </div>

                {/* Stats Cards - Responsive Grid */}
                {stats && (
                    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 lg:gap-4 mb-6 md:mb-8">
                        <div className="bg-white rounded-lg shadow p-4 md:p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-blue-100 rounded-lg">
                                    <svg className="w-5 h-5 md:w-6 md:h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                </div>
                                <div className="ml-3 md:ml-4">
                                    <p className="text-xs md:text-sm font-medium text-gray-600">Total Leads</p>
                                    <p className="text-lg md:text-2xl font-bold text-gray-900">{stats.totalLeads}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow p-4 md:p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-green-100 rounded-lg">
                                    <svg className="w-5 h-5 md:w-6 md:h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <div className="ml-3 md:ml-4">
                                    <p className="text-xs md:text-sm font-medium text-gray-600">Schedule Visits</p>
                                    <p className="text-lg md:text-2xl font-bold text-gray-900">{stats.scheduleVisits}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow p-4 md:p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-yellow-100 rounded-lg">
                                    <svg className="w-5 h-5 md:w-6 md:h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <div className="ml-3 md:ml-4">
                                    <p className="text-xs md:text-sm font-medium text-gray-600">New Leads</p>
                                    <p className="text-lg md:text-2xl font-bold text-gray-900">{stats.newLeads}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow p-4 md:p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-purple-100 rounded-lg">
                                    <svg className="w-5 h-5 md:w-6 md:h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <div className="ml-3 md:ml-4">
                                    <p className="text-xs md:text-sm font-medium text-gray-600">Recent (7 days)</p>
                                    <p className="text-lg md:text-2xl font-bold text-gray-900">{stats.recentLeads}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Mobile Filter Sidebar */}
                <div className={`lg:hidden fixed inset-0 z-50 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out`}>
                    <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setIsSidebarOpen(false)}></div>
                    <div className="relative w-80 max-w-full bg-white h-full overflow-y-auto shadow-xl">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-gray-900">Filters</h2>
                                <button
                                    onClick={() => setIsSidebarOpen(false)}
                                    className="p-2 rounded-md text-gray-400 hover:text-gray-500"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Lead Type</label>
                                    <select
                                        value={filters.leadType}
                                        onChange={(e) => handleFilterChange('leadType', e.target.value)}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="all">All Types</option>
                                        <option value="schedule_visit">Schedule Visits</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                                    <input
                                        type="date"
                                        value={filters.startDate}
                                        onChange={(e) => handleFilterChange('startDate', e.target.value)}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                                    <input
                                        type="date"
                                        value={filters.endDate}
                                        onChange={(e) => handleFilterChange('endDate', e.target.value)}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
                                    <input
                                        type="text"
                                        placeholder="Search names, emails, properties..."
                                        value={filters.search}
                                        onChange={(e) => handleFilterChange('search', e.target.value)}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>

                            <div className="mt-6 space-y-3">
                                <button
                                    onClick={clearFilters}
                                    className="w-full px-4 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-md hover:bg-gray-50"
                                >
                                    Clear All Filters
                                </button>
                                <button
                                    onClick={() => setIsSidebarOpen(false)}
                                    className="w-full px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700"
                                >
                                    Apply Filters
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Desktop Advanced Filters */}
                <div className="hidden lg:block bg-white rounded-lg shadow mb-6 p-4 md:p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Lead Type</label>
                            <select
                                value={filters.leadType}
                                onChange={(e) => handleFilterChange('leadType', e.target.value)}
                                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="all">All Types</option>
                                <option value="schedule_visit">Schedule Visits</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                            <input
                                type="date"
                                value={filters.startDate}
                                onChange={(e) => handleFilterChange('startDate', e.target.value)}
                                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                            <input
                                type="date"
                                value={filters.endDate}
                                onChange={(e) => handleFilterChange('endDate', e.target.value)}
                                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
                            <input
                                type="text"
                                placeholder="Search names, emails, properties..."
                                value={filters.search}
                                onChange={(e) => handleFilterChange('search', e.target.value)}
                                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>
                    <div className="flex justify-between items-center">
                        <button
                            onClick={clearFilters}
                            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-md"
                        >
                            Clear All Filters
                        </button>
                        <div className="text-sm text-gray-500">
                            Showing {pagination.totalLeads} total leads
                        </div>
                    </div>
                </div>

                {/* Mobile Filter Button and Refresh Row */}
                <div className="lg:hidden mb-4 flex gap-2">
                    <button
                        onClick={() => setIsSidebarOpen(true)}
                        className="flex-1 px-4 py-3 bg-white border border-gray-300 rounded-lg shadow-sm flex items-center justify-between hover:bg-gray-50"
                    >
                        <div className="flex items-center">
                            <svg className="w-5 h-5 text-gray-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                            </svg>
                            <span className="text-sm font-medium text-gray-700">Filter & Search</span>
                        </div>
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </button>

                    <button
                        onClick={handleRefresh}
                        disabled={refreshing}
                        className="px-4 py-3 bg-blue-600 text-white rounded-lg shadow-sm hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                        <svg
                            className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                            />
                        </svg>
                    </button>
                </div>

                {/* Leads Table */}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    {leads.length === 0 ? (
                        <div className="text-center py-8 md:py-12">
                            <svg className="w-12 h-12 md:w-16 md:h-16 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <h3 className="mt-4 text-base md:text-lg font-medium text-gray-900">No leads found</h3>
                            <p className="mt-1 md:mt-2 text-gray-500 text-sm md:text-base">No leads match your current filters.</p>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                {/* Mobile Card View */}
                                <div className="lg:hidden divide-y divide-gray-200">
                                    {leads.map((lead) => (
                                        <div key={lead._id} className="p-4 hover:bg-gray-50">
                                            <div className="space-y-3">
                                                <div>
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <h3 className="text-sm font-semibold text-gray-900">{lead.senderName}</h3>
                                                            <p className="text-xs text-gray-500 mt-1">{lead.senderEmail}</p>
                                                        </div>
                                                        <button
                                                            onClick={() => deleteLead(lead._id)}
                                                            className="text-red-600 hover:text-red-900"
                                                        >
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                            </svg>
                                                        </button>
                                                    </div>

                                                    {lead.senderPhone && (
                                                        <p className="text-xs text-gray-600 mt-1">Phone: {lead.senderPhone}</p>
                                                    )}
                                                </div>

                                                <div className="bg-gray-50 p-3 rounded-lg">
                                                    <p className="text-xs font-medium text-gray-700 mb-1">Property Info:</p>
                                                    <p className="text-sm text-gray-900 font-medium">{lead.postTitle}</p>
                                                    <p className="text-xs text-gray-600 mt-1">{lead.postAddress}</p>
                                                    <a
                                                        href={lead.postUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-xs text-blue-600 hover:text-blue-800 mt-1 inline-block"
                                                    >
                                                        View Property
                                                    </a>
                                                </div>

                                                {lead.scheduleDate && (
                                                    <div className="flex items-center text-sm text-gray-600">
                                                        <svg className="w-4 h-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                        </svg>
                                                        <span>{new Date(lead.scheduleDate).toLocaleDateString()} at {lead.scheduleTime}</span>
                                                    </div>
                                                )}

                                                <div className="flex items-center text-sm text-gray-600">
                                                    <svg className="w-4 h-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                    </svg>
                                                    <span>{formatDate(lead.createdAt)}</span>
                                                </div>

                                                <div className="flex items-center justify-between text-sm">
                                                    <div className="text-xs text-gray-500">
                                                        Owner: {lead.postOwnerEmail}
                                                    </div>
                                                </div>

                                                {lead.senderMessage && (
                                                    <div className="pt-3 border-t border-gray-200">
                                                        <button
                                                            onClick={() => showMessage(lead.senderMessage, lead.senderName)}
                                                            className="w-full px-3 py-2 text-sm text-blue-600 hover:text-blue-800 border border-blue-300 rounded hover:bg-blue-50 transition-colors flex items-center justify-center"
                                                        >
                                                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                                                            </svg>
                                                            View Message
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Desktop Table View */}
                                <table className="hidden lg:table min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Visitor Info
                                            </th>
                                            <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Property Owner
                                            </th>
                                            <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Property
                                            </th>
                                            <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Schedule
                                            </th>
                                            <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Date
                                            </th>
                                            <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {leads.map((lead) => (
                                            <tr key={lead._id} className="hover:bg-gray-50">
                                                <td className="px-4 md:px-6 py-4">
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {lead.senderName}
                                                        </div>
                                                        <div className="text-sm text-gray-500">
                                                            {lead.senderEmail}
                                                        </div>
                                                        {lead.senderPhone && (
                                                            <div className="text-sm text-gray-500">
                                                                {lead.senderPhone}
                                                            </div>
                                                        )}
                                                        {lead.senderMessage && (
                                                            <div className="mt-2">
                                                                <div className="text-xs text-gray-500 mb-1">Message Preview:</div>
                                                                <div className="text-sm text-gray-700 bg-gray-50 p-2 rounded border border-gray-200">
                                                                    {lead.senderMessage.length > 100
                                                                        ? `${lead.senderMessage.substring(0, 100)}...`
                                                                        : lead.senderMessage
                                                                    }
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900">
                                                        {lead.postOwnerEmail}
                                                    </div>
                                                </td>
                                                <td className="px-4 md:px-6 py-4">
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {lead.postTitle}
                                                        </div>
                                                        <div className="text-sm text-gray-500">
                                                            {lead.postAddress}
                                                        </div>
                                                        <a
                                                            href={lead.postUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-sm text-blue-600 hover:text-blue-800"
                                                        >
                                                            View Property
                                                        </a>
                                                    </div>
                                                </td>
                                                <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                                                    {lead.scheduleDate && (
                                                        <div>
                                                            <div className="text-sm text-gray-900">
                                                                {new Date(lead.scheduleDate).toLocaleDateString()}
                                                            </div>
                                                            <div className="text-sm text-gray-500">
                                                                {lead.scheduleTime}
                                                            </div>
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {formatDate(lead.createdAt)}
                                                </td>
                                                <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                                    {lead.senderMessage && (
                                                        <button
                                                            onClick={() => showMessage(lead.senderMessage, lead.senderName)}
                                                            className="text-blue-600 hover:text-blue-900 px-3 py-1 border border-blue-300 rounded hover:bg-blue-50 transition-colors text-xs md:text-sm"
                                                        >
                                                            View Message
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => deleteLead(lead._id)}
                                                        className="text-red-600 hover:text-red-900 px-3 py-1 border border-red-300 rounded hover:bg-red-50 transition-colors text-xs md:text-sm"
                                                    >
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination - Responsive */}
                            {pagination.totalPages > 1 && (
                                <div className="bg-white px-3 md:px-4 py-3 flex items-center justify-between border-t border-gray-200">
                                    <div className="flex flex-1 justify-between sm:hidden">
                                        <button
                                            onClick={() => handlePageChange(pagination.currentPage - 1)}
                                            disabled={pagination.currentPage === 1}
                                            className="relative inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Previous
                                        </button>
                                        <div className="flex items-center">
                                            <span className="text-sm text-gray-700 mx-3">
                                                Page {pagination.currentPage} of {pagination.totalPages}
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => handlePageChange(pagination.currentPage + 1)}
                                            disabled={pagination.currentPage === pagination.totalPages}
                                            className="relative inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Next
                                        </button>
                                    </div>

                                    <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                                        <div>
                                            <p className="text-sm text-gray-700">
                                                Showing <span className="font-medium">{(pagination.currentPage - 1) * 10 + 1}</span> to{' '}
                                                <span className="font-medium">
                                                    {Math.min(pagination.currentPage * 10, pagination.totalLeads)}
                                                </span>{' '}
                                                of <span className="font-medium">{pagination.totalLeads}</span> results
                                            </p>
                                        </div>
                                        <div>
                                            <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                                                <button
                                                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                                                    disabled={pagination.currentPage === 1}
                                                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    <span className="sr-only">Previous</span>
                                                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                                                    </svg>
                                                </button>
                                                {[...Array(Math.min(5, pagination.totalPages))].map((_, index) => {
                                                    let pageNum;
                                                    if (pagination.totalPages <= 5) {
                                                        pageNum = index + 1;
                                                    } else if (pagination.currentPage <= 3) {
                                                        pageNum = index + 1;
                                                    } else if (pagination.currentPage >= pagination.totalPages - 2) {
                                                        pageNum = pagination.totalPages - 4 + index;
                                                    } else {
                                                        pageNum = pagination.currentPage - 2 + index;
                                                    }

                                                    return (
                                                        <button
                                                            key={pageNum}
                                                            onClick={() => handlePageChange(pageNum)}
                                                            className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${pagination.currentPage === pageNum
                                                                ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                                                                : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                                                                }`}
                                                        >
                                                            {pageNum}
                                                        </button>
                                                    );
                                                })}
                                                <button
                                                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                                                    disabled={pagination.currentPage === pagination.totalPages}
                                                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    <span className="sr-only">Next</span>
                                                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                                                    </svg>
                                                </button>
                                            </nav>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Mobile Summary */}
                <div className="lg:hidden mt-4 text-center text-sm text-gray-500">
                    Showing {Math.min(pagination.currentPage * 10, pagination.totalLeads)} of {pagination.totalLeads} leads
                </div>
            </div>
        </div>
    );
};

export default AllRentLeads;