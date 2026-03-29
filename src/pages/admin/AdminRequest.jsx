import React, { useState, useEffect, useCallback } from 'react';
import {
    FaSearch,
    FaFilter,
    FaSync,
    FaCheck,
    FaTimes,
    FaUserShield,
    FaEnvelope,
    FaCalendar,
    FaUser,
    FaExclamationTriangle,
    FaTrash,
    FaUserSlash,
    FaUsers,
    FaBars,
    FaEllipsisV,
    FaHistory
} from 'react-icons/fa';
import Swal from 'sweetalert2';

const AdminRequest = () => {
    const [requests, setRequests] = useState([]);
    const [adminUsers, setAdminUsers] = useState([]);
    const [activeTab, setActiveTab] = useState('requests');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false); // রিফ্রেশিং স্টেট
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [filters, setFilters] = useState({
        status: ""
    });
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalRequests: 0,
        totalAdminUsers: 0,
        hasPrev: false,
        hasNext: false
    });
    const [statistics, setStatistics] = useState({});
    const [showFilters, setShowFilters] = useState(false);
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(null); // শেষ আপডেটের সময়

    // রিফ্রেশ ফাংশন
    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        try {
            // সব ডাটা রিফ্রেশ করুন (ক্যাশ বাইপাসের জন্য টাইমস্ট্যাম্প সহ)
            if (activeTab === 'requests') {
                await fetchAdminRequests(pagination.currentPage, true); // true = রিফ্রেশ মোড
            } else {
                await fetchAdminUsers(pagination.currentPage, true);
            }
            await fetchStatistics(true); // রিফ্রেশ স্ট্যাটিস্টিক্স

            // সফল মেসেজ দেখান (টোস্ট হিসেবে)
            Swal.fire({
                icon: 'success',
                title: 'Refreshed!',
                text: 'Data has been refreshed successfully.',
                timer: 1500,
                showConfirmButton: false,
                toast: true,
                position: 'top-end',
                customClass: {
                    popup: 'bg-green-50 text-green-800 border border-green-200'
                }
            });

            setLastUpdated(new Date());
        } catch (error) {
            console.error('Error refreshing data:', error);
            Swal.fire({
                icon: 'error',
                title: 'Refresh Failed!',
                text: 'Failed to refresh data. Please try again.',
                confirmButtonText: 'OK',
                confirmButtonColor: '#EF4444'
            });
        } finally {
            setRefreshing(false);
        }
    }, [activeTab, pagination.currentPage]);

    // Fetch admin requests from API (আপডেটেড)
    const fetchAdminRequests = async (page = 1, isRefreshing = false) => {
        if (!isRefreshing) {
            setLoading(true);
        }

        try {
            const queryParams = new URLSearchParams({
                page: page,
                limit: 10,
                search: searchTerm,
                ...filters
            });

            // রিফ্রেশের সময় ক্যাশ বাইপাস করতে টাইমস্ট্যাম্প যোগ করুন
            if (isRefreshing) {
                queryParams.append('_t', Date.now());
            }

            const response = await fetch(`https://zilloway-server-with-ver.vercel.app/api/get-all-admin-request/admin-requests?${queryParams.toString()}`);
            const data = await response.json();

            if (data.success) {
                setRequests(data.data.adminRequests);
                setPagination(prev => ({
                    ...prev,
                    currentPage: data.data.pagination.currentPage,
                    totalPages: data.data.pagination.totalPages,
                    totalRequests: data.data.pagination.totalRequests,
                    hasPrev: data.data.pagination.hasPrev,
                    hasNext: data.data.pagination.hasNext
                }));
                setStatistics(data.data.statistics);

                // রিফ্রেশ হলে লাস্ট আপডেট টাইম সেট করুন
                if (isRefreshing) {
                    setLastUpdated(new Date());
                }
            } else {
                setError(data.message || "Failed to fetch admin requests");

                // রিফ্রেশের সময় এরর দেখান
                if (isRefreshing) {
                    Swal.fire({
                        icon: 'error',
                        title: 'Error!',
                        text: data.message || "Failed to fetch admin requests",
                        confirmButtonText: 'OK'
                    });
                }
            }
        } catch (err) {
            console.error("Error fetching admin requests:", err);
            setError("Network error. Please try again.");

            // রিফ্রেশের সময় এরর দেখান
            if (isRefreshing) {
                Swal.fire({
                    icon: 'error',
                    title: 'Network Error!',
                    text: 'Please check your internet connection and try again.',
                    confirmButtonText: 'OK'
                });
            }
        } finally {
            if (!isRefreshing) {
                setLoading(false);
            }
            setShowFilters(false);
        }
    };

    // Fetch admin users (আপডেটেড)
    const fetchAdminUsers = async (page = 1, isRefreshing = false) => {
        if (!isRefreshing) {
            setLoading(true);
        }

        try {
            const queryParams = new URLSearchParams({
                page: page,
                limit: 10,
                search: searchTerm
            });

            // রিফ্রেশের সময় ক্যাশ বাইপাস করতে টাইমস্ট্যাম্প যোগ করুন
            if (isRefreshing) {
                queryParams.append('_t', Date.now());
            }

            const response = await fetch(`https://zilloway-server-with-ver.vercel.app/api/get-all-admin-request/admin-users?${queryParams.toString()}`);
            const data = await response.json();

            if (data.success) {
                setAdminUsers(data.data.adminUsers);
                setPagination(prev => ({
                    ...prev,
                    currentPage: data.data.pagination.currentPage,
                    totalPages: data.data.pagination.totalPages,
                    totalAdminUsers: data.data.pagination.totalAdminUsers,
                    hasPrev: data.data.pagination.hasPrev,
                    hasNext: data.data.pagination.hasNext
                }));

                // রিফ্রেশ হলে লাস্ট আপডেট টাইম সেট করুন
                if (isRefreshing) {
                    setLastUpdated(new Date());
                }
            } else {
                setError(data.message || "Failed to fetch admin users");

                // রিফ্রেশের সময় এরর দেখান
                if (isRefreshing) {
                    Swal.fire({
                        icon: 'error',
                        title: 'Error!',
                        text: data.message || "Failed to fetch admin users",
                        confirmButtonText: 'OK'
                    });
                }
            }
        } catch (err) {
            console.error("Error fetching admin users:", err);
            setError("Network error. Please try again.");

            // রিফ্রেশের সময় এরর দেখান
            if (isRefreshing) {
                Swal.fire({
                    icon: 'error',
                    title: 'Network Error!',
                    text: 'Please check your internet connection and try again.',
                    confirmButtonText: 'OK'
                });
            }
        } finally {
            if (!isRefreshing) {
                setLoading(false);
            }
        }
    };

    // Fetch statistics (আপডেটেড)
    const fetchStatistics = async (isRefreshing = false) => {
        try {
            let url = "https://zilloway-server-with-ver.vercel.app/api/get-all-admin-request/admin-requests-stats";

            // রিফ্রেশের সময় ক্যাশ বাইপাস করতে টাইমস্ট্যাম্প যোগ করুন
            if (isRefreshing) {
                url += `?_t=${Date.now()}`;
            }

            const response = await fetch(url);
            const data = await response.json();
            if (data.success) {
                setStatistics(data.data);
            }
        } catch (err) {
            console.error("Error fetching statistics:", err);
        }
    };

    useEffect(() => {
        if (activeTab === 'requests') {
            fetchAdminRequests();
        } else {
            fetchAdminUsers();
        }
        fetchStatistics();
    }, [activeTab]);

    // Handle search
    const handleSearch = (e) => {
        e.preventDefault();
        if (activeTab === 'requests') {
            fetchAdminRequests(1);
        } else {
            fetchAdminUsers(1);
        }
    };

    // Handle filter change
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    // Apply filters
    const applyFilters = () => {
        if (activeTab === 'requests') {
            fetchAdminRequests(1);
        }
    };

    // Reset filters
    const resetFilters = () => {
        setSearchTerm("");
        setFilters({ status: "" });
        if (activeTab === 'requests') {
            fetchAdminRequests(1);
        } else {
            fetchAdminUsers(1);
        }
    };

    // Handle approve/reject request (আপডেটেড)
    const handleRequestAction = async (requestId, action, userEmail) => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: action === 'approve'
                ? `You want to approve admin request for ${userEmail}?`
                : `You want to reject admin request for ${userEmail}?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: action === 'approve' ? '#10B981' : '#EF4444',
            cancelButtonColor: '#6B7280',
            confirmButtonText: action === 'approve' ? 'Yes, approve!' : 'Yes, reject!',
            cancelButtonText: 'Cancel'
        });

        if (!result.isConfirmed) {
            return;
        }

        let adminNotes = '';
        if (action === 'reject') {
            const { value } = await Swal.fire({
                title: 'Rejection Reason',
                input: 'textarea',
                inputLabel: `Please provide reason for rejecting ${userEmail}'s admin request:`,
                inputPlaceholder: 'Type your reason here...',
                showCancelButton: true,
                confirmButtonText: 'Submit',
                cancelButtonText: 'Cancel'
            });

            if (value === undefined) return;
            adminNotes = value || 'No reason provided';
        }

        try {
            const response = await fetch(`https://zilloway-server-with-ver.vercel.app/api/get-all-admin-request/admin-requests/${requestId}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    status: action === 'approve' ? 'approved' : 'rejected',
                    ...(action === 'reject' && { adminNotes })
                })
            });

            const data = await response.json();

            if (data.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'Success!',
                    text: `Admin request ${action === 'approve' ? 'approved' : 'rejected'} successfully`,
                    timer: 1500,
                    showConfirmButton: false
                });
                await handleRefresh();
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error!',
                    text: data.message,
                    confirmButtonText: 'OK'
                });
            }
        } catch (err) {
            console.error("Error updating request status:", err);
            Swal.fire({
                icon: 'error',
                title: 'Error!',
                text: 'Failed to update request status',
                confirmButtonText: 'OK'
            });
        }
    };

    // Handle remove admin privileges (Unadmin) (আপডেটেড)
    const handleRemoveAdmin = async (firebaseUid, userEmail) => {
        const result = await Swal.fire({
            title: 'Remove Admin Privileges?',
            text: `Are you sure you want to remove admin privileges from ${userEmail}?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#EF4444',
            cancelButtonColor: '#6B7280',
            confirmButtonText: 'Yes, remove!',
            cancelButtonText: 'Cancel'
        });

        if (!result.isConfirmed) {
            return;
        }

        const { value: adminNotes } = await Swal.fire({
            title: 'Reason for Removal',
            input: 'textarea',
            inputLabel: `Please provide reason for removing admin privileges from ${userEmail}:`,
            inputPlaceholder: 'Type your reason here...',
            showCancelButton: true,
            confirmButtonText: 'Submit',
            cancelButtonText: 'Cancel'
        });

        if (adminNotes === undefined) return;

        try {
            const response = await fetch(`https://zilloway-server-with-ver.vercel.app/api/get-all-admin-request/users/${firebaseUid}/remove-admin`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    adminNotes: adminNotes || 'No reason provided'
                })
            });

            const data = await response.json();

            if (data.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'Success!',
                    text: 'Admin privileges removed successfully',
                    timer: 1500,
                    showConfirmButton: false
                });
                await handleRefresh();
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error!',
                    text: data.message,
                    confirmButtonText: 'OK'
                });
            }
        } catch (err) {
            console.error("Error removing admin privileges:", err);
            Swal.fire({
                icon: 'error',
                title: 'Error!',
                text: 'Failed to remove admin privileges',
                confirmButtonText: 'OK'
            });
        }
    };

    // Handle delete request (আপডেটেড)
    const handleDeleteRequest = async (requestId, userEmail) => {
        const result = await Swal.fire({
            title: 'Delete Request?',
            text: `Are you sure you want to delete admin request from ${userEmail}?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#EF4444',
            cancelButtonColor: '#6B7280',
            confirmButtonText: 'Yes, delete!',
            cancelButtonText: 'Cancel'
        });

        if (!result.isConfirmed) {
            return;
        }

        try {
            const response = await fetch(`https://zilloway-server-with-ver.vercel.app/api/get-all-admin-request/admin-requests/${requestId}`, {
                method: 'DELETE'
            });

            const data = await response.json();

            if (data.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'Deleted!',
                    text: 'Admin request deleted successfully',
                    timer: 1500,
                    showConfirmButton: false
                });
                await handleRefresh();
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error!',
                    text: data.message,
                    confirmButtonText: 'OK'
                });
            }
        } catch (err) {
            console.error("Error deleting request:", err);
            Swal.fire({
                icon: 'error',
                title: 'Error!',
                text: 'Failed to delete admin request',
                confirmButtonText: 'OK'
            });
        }
    };

    // Format date
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Get status badge color
    const getStatusBadge = (status) => {
        const statusColors = {
            pending: "bg-yellow-100 text-yellow-800 border border-yellow-200",
            approved: "bg-green-100 text-green-800 border border-green-200",
            rejected: "bg-red-100 text-red-800 border border-red-200",
            revoked: "bg-gray-100 text-gray-800 border border-gray-200"
        };
        return statusColors[status] || "bg-gray-100 text-gray-800 border border-gray-200";
    };

    if (loading && requests.length === 0 && adminUsers.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <div className="text-center">
                    <FaSync className="animate-spin text-4xl text-blue-500 mx-auto mb-4" />
                    <p className="text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-3 sm:p-4 md:p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header with Mobile Menu Button and Refresh */}
                <div className="mb-6">
                    <div className="flex justify-between items-center mb-4">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Admin Management</h1>
                            <p className="text-gray-600 text-sm sm:text-base mt-1">Manage admin requests and existing administrators</p>

                            {/* Last Updated Time - Desktop */}
                            {lastUpdated && (
                                <div className="hidden sm:flex items-center mt-2 text-xs text-gray-500">
                                    <FaHistory className="mr-1" />
                                    <span>Last updated: {lastUpdated.toLocaleString()}</span>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-2">
                            {/* Refresh Button */}
                            <button
                                onClick={handleRefresh}
                                disabled={refreshing}
                                className={`flex items-center px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition ${refreshing ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                <FaSync className={`mr-1 ${refreshing ? 'animate-spin' : ''}`} />
                                <span className="hidden sm:inline">{refreshing ? 'Refreshing...' : 'Refresh'}</span>
                            </button>

                            <button
                                onClick={() => setShowMobileMenu(!showMobileMenu)}
                                className="lg:hidden p-2 rounded-lg bg-gray-100 hover:bg-gray-200"
                            >
                                <FaBars className="text-gray-700" />
                            </button>
                        </div>
                    </div>

                    {/* Last Updated Time - Mobile */}
                    {lastUpdated && (
                        <div className="sm:hidden flex items-center mt-2 text-xs text-gray-500">
                            <FaHistory className="mr-1" />
                            <span>Last updated: {lastUpdated.toLocaleTimeString()}</span>
                        </div>
                    )}

                    {/* Mobile Menu */}
                    {showMobileMenu && (
                        <div className="lg:hidden bg-white rounded-lg shadow-sm p-4 mb-4 border border-gray-200">
                            <div className="space-y-2">
                                <button
                                    onClick={() => {
                                        setActiveTab('requests');
                                        setShowMobileMenu(false);
                                    }}
                                    className={`w-full px-4 py-2 rounded-lg text-left ${activeTab === 'requests' ? 'bg-blue-50 text-blue-600' : 'text-gray-700'}`}
                                >
                                    <FaUserShield className="inline mr-2" />
                                    Admin Requests ({statistics.pendingRequests || 0})
                                </button>
                                <button
                                    onClick={() => {
                                        setActiveTab('admins');
                                        setShowMobileMenu(false);
                                    }}
                                    className={`w-full px-4 py-2 rounded-lg text-left ${activeTab === 'admins' ? 'bg-blue-50 text-blue-600' : 'text-gray-700'}`}
                                >
                                    <FaUsers className="inline mr-2" />
                                    Current Admins ({statistics.totalAdminUsers || 0})
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Statistics Cards - Mobile Responsive */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3 mb-6">
                    {[
                        { icon: FaUserShield, value: statistics.totalRequests || 0, label: "Total Requests", color: "blue" },
                        { icon: FaExclamationTriangle, value: statistics.pendingRequests || 0, label: "Pending", color: "yellow" },
                        { icon: FaCheck, value: statistics.approvedRequests || 0, label: "Approved", color: "green" },
                        { icon: FaTimes, value: statistics.rejectedRequests || 0, label: "Rejected", color: "red" },
                        { icon: FaUsers, value: statistics.totalAdminUsers || 0, label: "Current Admins", color: "purple" },
                        { icon: FaCalendar, value: statistics.recentRequests || 0, label: "Last 7 Days", color: "gray" }
                    ].map((stat, index) => (
                        <div key={index} className="bg-white p-3 sm:p-4 rounded-lg shadow-sm border border-gray-200">
                            <div className="flex items-center">
                                <div className={`p-2 rounded-lg mr-3 bg-${stat.color}-50`}>
                                    <stat.icon className={`text-${stat.color}-600 text-sm sm:text-base`} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-lg sm:text-xl font-bold text-gray-900 truncate">{stat.value}</p>
                                    <p className="text-xs sm:text-sm text-gray-500 truncate">{stat.label}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Desktop Tabs - Hidden on mobile */}
                <div className="hidden lg:block bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
                    <div className="border-b border-gray-200">
                        <nav className="-mb-px flex">
                            <button
                                onClick={() => setActiveTab('requests')}
                                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${activeTab === 'requests'
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                            >
                                <FaUserShield className="inline mr-2" />
                                Admin Requests ({statistics.pendingRequests || 0})
                            </button>
                            <button
                                onClick={() => setActiveTab('admins')}
                                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${activeTab === 'admins'
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                            >
                                <FaUsers className="inline mr-2" />
                                Current Admins ({statistics.totalAdminUsers || 0})
                            </button>
                        </nav>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
                    <div className="p-4 sm:p-6">
                        {/* Mobile Tab Indicators */}
                        <div className="lg:hidden flex mb-4 space-x-2">
                            <button
                                onClick={() => setActiveTab('requests')}
                                className={`flex-1 py-2 text-center rounded-lg font-medium text-sm ${activeTab === 'requests'
                                    ? 'bg-blue-500 text-white'
                                    : 'bg-gray-100 text-gray-700'
                                    }`}
                            >
                                <FaUserShield className="inline mr-2" />
                                Requests ({statistics.pendingRequests || 0})
                            </button>
                            <button
                                onClick={() => setActiveTab('admins')}
                                className={`flex-1 py-2 text-center rounded-lg font-medium text-sm ${activeTab === 'admins'
                                    ? 'bg-blue-500 text-white'
                                    : 'bg-gray-100 text-gray-700'
                                    }`}
                            >
                                <FaUsers className="inline mr-2" />
                                Admins ({statistics.totalAdminUsers || 0})
                            </button>
                        </div>

                        {/* Search */}
                        <div className="mb-4">
                            <form onSubmit={handleSearch} className="flex">
                                <div className="relative flex-1">
                                    <input
                                        type="text"
                                        placeholder={
                                            activeTab === 'requests'
                                                ? "Search admin requests..."
                                                : "Search admin users..."
                                        }
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                    <FaSearch className="absolute left-3 top-3 text-gray-400" />
                                </div>
                                <button
                                    type="submit"
                                    className="ml-2 px-3 sm:px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition text-sm sm:text-base"
                                >
                                    Search
                                </button>
                            </form>
                        </div>

                        {/* Filters - Mobile Toggle */}
                        {activeTab === 'requests' && (
                            <div className="mb-4">
                                <div className="flex justify-between items-center mb-2">
                                    <button
                                        onClick={() => setShowFilters(!showFilters)}
                                        className="flex items-center text-sm text-gray-600 hover:text-gray-900"
                                    >
                                        <FaFilter className="mr-1" />
                                        {showFilters ? 'Hide Filters' : 'Show Filters'}
                                    </button>
                                    {showFilters && (
                                        <button
                                            onClick={resetFilters}
                                            className="text-sm text-gray-600 hover:text-gray-900"
                                        >
                                            Reset All
                                        </button>
                                    )}
                                </div>

                                {showFilters && (
                                    <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Status
                                            </label>
                                            <select
                                                value={filters.status}
                                                onChange={(e) => handleFilterChange('status', e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                                            >
                                                <option value="">All Status</option>
                                                <option value="pending">Pending</option>
                                                <option value="approved">Approved</option>
                                                <option value="rejected">Rejected</option>
                                            </select>
                                        </div>
                                        <button
                                            onClick={applyFilters}
                                            className="w-full px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition text-sm font-medium"
                                        >
                                            Apply Filters
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Error Message */}
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">
                                {error}
                            </div>
                        )}

                        {/* Content based on active tab */}
                        {activeTab === 'requests' ? (
                            /* Requests List - Mobile Responsive */
                            <div className="space-y-4">
                                {requests.map((request) => (
                                    <div key={request._id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-sm transition">
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="flex items-center">
                                                <img
                                                    className="h-10 w-10 rounded-full"
                                                    src={request.photoURL || `https://ui-avatars.com/api/?name=${request.email}&background=random`}
                                                    alt=""
                                                />
                                                <div className="ml-3">
                                                    <div className="font-medium text-gray-900 text-sm">
                                                        {request.displayName || "No Name"}
                                                    </div>
                                                    <div className="text-xs text-gray-500 flex items-center">
                                                        <FaEnvelope className="mr-1" />
                                                        {request.email}
                                                    </div>
                                                </div>
                                            </div>
                                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(request.status)}`}>
                                                {request.status}
                                            </span>
                                        </div>

                                        <div className="mb-3">
                                            <div className="text-sm font-medium text-gray-700 mb-1">Reason:</div>
                                            <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                                                {request.reason}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 mb-3">
                                            <div>
                                                <FaCalendar className="inline mr-1" />
                                                {formatDate(request.requestedAt)}
                                            </div>
                                            {request.userData && (
                                                <>
                                                    <div>Role: {request.userData.role}</div>
                                                    <div>Profile: {request.userData.profileCompleted ? 'Completed' : 'Incomplete'}</div>
                                                    <div>Joined: {new Date(request.userData.createdAt).toLocaleDateString()}</div>
                                                </>
                                            )}
                                        </div>

                                        <div className="flex flex-wrap gap-2">
                                            {request.status === 'pending' && (
                                                <>
                                                    <button
                                                        onClick={() => handleRequestAction(request._id, 'approve', request.email)}
                                                        className="flex-1 px-3 py-2 bg-green-600 text-white rounded text-xs font-medium hover:bg-green-700 transition flex items-center justify-center"
                                                    >
                                                        <FaCheck className="mr-1" />
                                                        Approve
                                                    </button>
                                                    <button
                                                        onClick={() => handleRequestAction(request._id, 'reject', request.email)}
                                                        className="flex-1 px-3 py-2 bg-red-600 text-white rounded text-xs font-medium hover:bg-red-700 transition flex items-center justify-center"
                                                    >
                                                        <FaTimes className="mr-1" />
                                                        Reject
                                                    </button>
                                                </>
                                            )}
                                            <button
                                                onClick={() => handleDeleteRequest(request._id, request.email)}
                                                className="flex-1 px-3 py-2 bg-gray-600 text-white rounded text-xs font-medium hover:bg-gray-700 transition flex items-center justify-center"
                                            >
                                                <FaTrash className="mr-1" />
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                ))}

                                {/* Empty State for Requests */}
                                {requests.length === 0 && !loading && (
                                    <div className="text-center py-8">
                                        <FaUserShield className="mx-auto text-3xl text-gray-400 mb-3" />
                                        <p className="text-gray-500">No admin requests found</p>
                                        <p className="text-gray-400 text-sm mt-1">Try adjusting your search or filters</p>
                                        <button
                                            onClick={handleRefresh}
                                            disabled={refreshing}
                                            className="mt-4 inline-flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
                                        >
                                            <FaSync className={`mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                                            {refreshing ? 'Refreshing...' : 'Refresh'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            /* Admin Users List - Mobile Responsive */
                            <div className="space-y-4">
                                {adminUsers.map((user) => (
                                    <div key={user._id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-sm transition">
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="flex items-center">
                                                <img
                                                    className="h-10 w-10 rounded-full"
                                                    src={user.image || user.photoURL || `https://ui-avatars.com/api/?name=${user.email}&background=random`}
                                                    alt=""
                                                />
                                                <div className="ml-3">
                                                    <div className="font-medium text-gray-900 text-sm">
                                                        {user.displayName || "No Name"}
                                                    </div>
                                                    <div className="text-xs text-gray-500 flex items-center">
                                                        <FaEnvelope className="mr-1" />
                                                        {user.email}
                                                    </div>
                                                </div>
                                            </div>
                                            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 border border-green-200">
                                                {user.role || 'admin'}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 mb-3">
                                            <div>
                                                <FaCalendar className="inline mr-1" />
                                                {formatDate(user.updatedAt || user.createdAt)}
                                            </div>
                                            <div>Status: {user.status || 'active'}</div>
                                            <div>Verified: {user.isVerified ? 'Yes' : 'No'}</div>
                                            <div>Profile: {user.profileCompleted ? 'Completed' : 'Incomplete'}</div>
                                        </div>

                                        <button
                                            onClick={() => handleRemoveAdmin(user.firebaseUid, user.email)}
                                            className="w-full px-3 py-2 bg-red-600 text-white rounded text-xs font-medium hover:bg-red-700 transition flex items-center justify-center"
                                        >
                                            <FaUserSlash className="mr-1" />
                                            Remove Admin Privileges
                                        </button>
                                    </div>
                                ))}

                                {/* Empty State for Admin Users */}
                                {adminUsers.length === 0 && !loading && (
                                    <div className="text-center py-8">
                                        <FaUsers className="mx-auto text-3xl text-gray-400 mb-3" />
                                        <p className="text-gray-500">No admin users found</p>
                                        <p className="text-gray-400 text-sm mt-1">All admin users will appear here</p>
                                        <button
                                            onClick={handleRefresh}
                                            disabled={refreshing}
                                            className="mt-4 inline-flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
                                        >
                                            <FaSync className={`mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                                            {refreshing ? 'Refreshing...' : 'Refresh'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Pagination - Mobile Responsive */}
                    {(pagination.totalPages > 1) && (
                        <div className="bg-white px-4 sm:px-6 py-4 border-t border-gray-200">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
                                <div className="text-xs sm:text-sm text-gray-700 text-center sm:text-left">
                                    <div className="font-medium">Page {pagination.currentPage} of {pagination.totalPages}</div>
                                    <div className="text-gray-500">
                                        {activeTab === 'requests' ? pagination.totalRequests : pagination.totalAdminUsers} total
                                        {activeTab === 'requests' ? ' requests' : ' admin users'}
                                    </div>
                                </div>
                                <div className="flex justify-center space-x-2">
                                    <button
                                        onClick={() => activeTab === 'requests' ? fetchAdminRequests(pagination.currentPage - 1) : fetchAdminUsers(pagination.currentPage - 1)}
                                        disabled={!pagination.hasPrev}
                                        className={`px-3 py-2 rounded-lg border text-sm font-medium ${pagination.hasPrev
                                            ? "bg-white text-gray-700 hover:bg-gray-50 border-gray-300"
                                            : "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                                            }`}
                                    >
                                        Previous
                                    </button>
                                    <button
                                        onClick={() => activeTab === 'requests' ? fetchAdminRequests(pagination.currentPage + 1) : fetchAdminUsers(pagination.currentPage + 1)}
                                        disabled={!pagination.hasNext}
                                        className={`px-3 py-2 rounded-lg border text-sm font-medium ${pagination.hasNext
                                            ? "bg-white text-gray-700 hover:bg-gray-50 border-gray-300"
                                            : "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                                            }`}
                                    >
                                        Next
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Loading for pagination */}
                {loading && (requests.length > 0 || adminUsers.length > 0) && (
                    <div className="text-center py-4">
                        <FaSync className="animate-spin text-blue-500 mx-auto" />
                        <p className="text-gray-500 text-sm mt-2">Loading more...</p>
                    </div>
                )}

                {/* Mobile Bottom Navigation */}
                <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-2 shadow-lg">
                    <div className="flex justify-around">
                        <button
                            onClick={() => setActiveTab('requests')}
                            className={`flex flex-col items-center p-2 ${activeTab === 'requests' ? 'text-blue-500' : 'text-gray-500'}`}
                        >
                            <FaUserShield />
                            <span className="text-xs mt-1">Requests</span>
                        </button>
                        <button
                            onClick={() => setActiveTab('admins')}
                            className={`flex flex-col items-center p-2 ${activeTab === 'admins' ? 'text-blue-500' : 'text-gray-500'}`}
                        >
                            <FaUsers />
                            <span className="text-xs mt-1">Admins</span>
                        </button>
                    </div>
                </div>
                <div className="lg:hidden pb-16"></div> {/* Spacer for bottom nav */}
            </div>
        </div>
    );
};

export default AdminRequest;