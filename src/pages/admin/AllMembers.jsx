import { useState, useEffect, useMemo, useCallback } from "react";
import {
    FaSearch,
    FaFilter,
    FaSync,
    FaUser,
    FaEnvelope,
    FaCalendar,
    FaCheck,
    FaTimes,
    FaCrown,
    FaBan,
    FaUserShield,
    FaUserCheck,
    FaTh,
    FaList,
    FaThLarge,
    FaEye,
    FaEdit,
    FaPhone,
    FaMapMarkerAlt,
    FaCaretDown,
    FaDownload,
    FaPrint,
    FaEllipsisV,
    FaTrash,
    FaStar,
    FaClock,
    FaChartLine,
    FaExclamationTriangle,
    FaShieldAlt,
    FaSort,
    FaSortUp,
    FaSortDown
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";

const AllMembers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [filters, setFilters] = useState({
        status: "",
        role: "",
        isBanned: "",
        verification: ""
    });
    const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' });
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalUsers: 0,
        pageSize: 10
    });
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [showFilters, setShowFilters] = useState(false);
    const [viewMode, setViewMode] = useState("table");
    const [statsLoading, setStatsLoading] = useState(true);
    const [userActions, setUserActions] = useState({});

    // Responsive breakpoints
    const [windowWidth, setWindowWidth] = useState(window.innerWidth);
    const isMobile = windowWidth < 768;
    const isTablet = windowWidth >= 768 && windowWidth < 1024;

    useEffect(() => {
        const handleResize = () => setWindowWidth(window.innerWidth);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Fetch users with optimized loading
    const fetchUsers = useCallback(async (page = 1) => {
        try {
            setLoading(true);
            const queryParams = new URLSearchParams({
                page,
                limit: viewMode === "table" ? 10 : viewMode === "card" ? (isMobile ? 4 : 8) : 12,
                search: searchTerm,
                sort: sortConfig.key,
                order: sortConfig.direction,
                ...filters
            }).toString();

            const response = await fetch(`https://zilloway-server-with-ver.vercel.app/api/get-all-members-for-admin/get-all-users?${queryParams}`);
            const data = await response.json();

            if (data.success) {
                setUsers(data.data.users);
                setPagination(data.data.pagination);
                setError("");
            } else {
                setError(data.message || "Failed to fetch users");
            }
        } catch (err) {
            console.error("Error fetching users:", err);
            setError("Network error. Please try again.");
        } finally {
            setLoading(false);
        }
    }, [searchTerm, filters, sortConfig, viewMode, isMobile]);

    // Fetch statistics
    const fetchStatistics = useCallback(async () => {
        try {
            setStatsLoading(true);
            const response = await fetch("https://zilloway-server-with-ver.vercel.app/api/get-all-members-for-admin/user-statistics");
            const data = await response.json();
            if (data.success) {
                setStatistics(data.data);
            }
        } catch (err) {
            console.error("Error fetching statistics:", err);
        } finally {
            setStatsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUsers();
        fetchStatistics();
    }, [fetchUsers, fetchStatistics]);

    // Statistics data
    const [statistics, setStatistics] = useState({
        totalUsers: 0,
        activeUsers: 0,
        verifiedUsers: 0,
        premiumUsers: 0,
        adminUsers: 0,
        bannedUsers: 0,
        newToday: 0,
        onlineNow: 0
    });

    // Handle search with debounce
    const handleSearch = useCallback((e) => {
        e.preventDefault();
        fetchUsers(1);
    }, [fetchUsers]);

    // Handle filter change
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    // Apply filters
    const applyFilters = () => {
        setShowFilters(false);
        fetchUsers(1);
    };

    // Reset filters
    const resetFilters = () => {
        setSearchTerm("");
        setFilters({ status: "", role: "", isBanned: "", verification: "" });
        setSortConfig({ key: 'createdAt', direction: 'desc' });
        fetchUsers(1);
    };

    // Handle sort
    const handleSort = (key) => {
        setSortConfig(prev => ({
            key,
            direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
        }));
    };

    // Handle user selection
    const toggleUserSelection = (userId) => {
        setSelectedUsers(prev =>
            prev.includes(userId)
                ? prev.filter(id => id !== userId)
                : [...prev, userId]
        );
    };

    const selectAllUsers = () => {
        if (selectedUsers.length === users.length) {
            setSelectedUsers([]);
        } else {
            setSelectedUsers(users.map(user => user._id));
        }
    };

    // Bulk actions
    const handleBulkAction = async (action) => {
        if (selectedUsers.length === 0) {
            alert("Please select users first");
            return;
        }

        const confirmMessage = {
            ban: `Ban ${selectedUsers.length} selected user(s)?`,
            unban: `Unban ${selectedUsers.length} selected user(s)?`,
            delete: `Delete ${selectedUsers.length} selected user(s)? This action cannot be undone.`
        }[action];

        if (!window.confirm(confirmMessage)) return;

        try {
            const response = await fetch(`https://zilloway-server-with-ver.vercel.app/api/get-all-members-for-admin/bulk-action`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userIds: selectedUsers, action })
            });

            const data = await response.json();
            if (data.success) {
                alert(`Successfully performed ${action} on ${selectedUsers.length} user(s)`);
                setSelectedUsers([]);
                fetchUsers();
                fetchStatistics();
            }
        } catch (err) {
            console.error("Bulk action error:", err);
            alert('Failed to perform bulk action');
        }
    };

    // Export data
    const exportData = (format) => {
        const dataToExport = users.map(user => ({
            Name: user.displayName || 'N/A',
            Email: user.email,
            Role: user.role,
            Status: user.status,
            Verified: user.isVerified ? 'Yes' : 'No',
            Banned: user.isBanned ? 'Yes' : 'No',
            'Joined Date': new Date(user.createdAt).toLocaleDateString()
        }));

        if (format === 'csv') {
            const csvContent = [
                Object.keys(dataToExport[0]).join(','),
                ...dataToExport.map(row => Object.values(row).join(','))
            ].join('\n');

            const blob = new Blob([csvContent], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `users-${new Date().toISOString().split('T')[0]}.csv`;
            a.click();
        }
    };

    // View mode responsive adjustments
    const getViewModeConfig = () => {
        if (isMobile) return { mode: "compact", cols: 1 };
        if (isTablet) return { mode: viewMode === "table" ? "compact" : viewMode, cols: viewMode === "card" ? 2 : 1 };
        return { mode: viewMode, cols: viewMode === "card" ? 4 : viewMode === "compact" ? 3 : 1 };
    };

    const viewConfig = getViewModeConfig();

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

    // Badge color functions
    const getStatusBadge = (status) => {
        const config = {
            active: "bg-emerald-100 text-emerald-800 border border-emerald-200",
            inactive: "bg-slate-100 text-slate-800 border border-slate-200",
            suspended: "bg-amber-100 text-amber-800 border border-amber-200",
            pending: "bg-cyan-100 text-cyan-800 border border-cyan-200"
        };
        return config[status] || "bg-gray-100 text-gray-800 border border-gray-200";
    };

    const getRoleBadge = (role) => {
        const config = {
            admin: "bg-gradient-to-r from-purple-100 to-purple-50 text-purple-800 border border-purple-200",
            agent: "bg-gradient-to-r from-blue-100 to-blue-50 text-blue-800 border border-blue-200",
            user: "bg-gradient-to-r from-gray-100 to-gray-50 text-gray-800 border border-gray-200",
            premium: "bg-gradient-to-r from-amber-100 to-amber-50 text-amber-800 border border-amber-200"
        };
        return config[role] || "bg-gray-100 text-gray-800 border border-gray-200";
    };

    // Enhanced statistics cards
    const StatsCard = ({ icon: Icon, value, label, color, trend }) => (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300 border border-gray-100"
        >
            <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-2xl bg-gradient-to-br ${color} shadow-sm`}>
                    <Icon className="text-white text-xl" />
                </div>
                {trend && (
                    <span className={`text-sm font-semibold px-2 py-1 rounded-full ${trend > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                        {trend > 0 ? `+${trend}%` : `${trend}%`}
                    </span>
                )}
            </div>
            <h3 className="text-3xl font-bold text-gray-900 mb-1">{value}</h3>
            <p className="text-gray-600 font-medium">{label}</p>
        </motion.div>
    );

    // Enhanced user card
    const UserCard = ({ user }) => (
        <motion.div
            whileHover={{ y: -4, scale: 1.02 }}
            className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 border border-gray-100 group"
        >
            {/* Card Header with Gradient */}
            <div className="relative h-32 bg-gradient-to-r from-blue-500 to-purple-600">
                <div className="absolute top-4 right-4">
                    <input
                        type="checkbox"
                        checked={selectedUsers.includes(user._id)}
                        onChange={() => toggleUserSelection(user._id)}
                        className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                </div>
                <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2">
                    <img
                        src={user.image || user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName || user.email}&background=6366f1&color=fff&bold=true`}
                        alt={user.displayName}
                        className="w-16 h-16 rounded-full border-4 border-white shadow-lg"
                    />
                </div>
            </div>

            {/* Card Body */}
            <div className="pt-10 px-6 pb-6">
                <div className="text-center mb-4">
                    <h3 className="font-bold text-gray-900 text-lg mb-1">{user.displayName || "Anonymous User"}</h3>
                    <p className="text-gray-600 text-sm flex items-center justify-center">
                        <FaEnvelope className="mr-1.5 text-xs" />
                        {user.email}
                    </p>
                </div>

                {/* Status Indicators */}
                <div className="flex justify-center gap-2 mb-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(user.status)}`}>
                        {user.status || "active"}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getRoleBadge(user.role)}`}>
                        {user.role || "user"}
                    </span>
                </div>

                {/* Verification & Ban Status */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="text-center p-2 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-center mb-1">
                            {user.isVerified ? (
                                <FaCheck className="text-emerald-500" />
                            ) : (
                                <FaTimes className="text-rose-500" />
                            )}
                        </div>
                        <span className="text-xs text-gray-600">Verified</span>
                    </div>
                    <div className="text-center p-2 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-center mb-1">
                            {user.isBanned ? (
                                <FaBan className="text-rose-500" />
                            ) : (
                                <FaCheck className="text-emerald-500" />
                            )}
                        </div>
                        <span className="text-xs text-gray-600">Status</span>
                    </div>
                </div>

                {/* User Info */}
                <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-600">
                        <FaCalendar className="mr-2 text-gray-400" />
                        <span>Joined: {formatDate(user.createdAt)}</span>
                    </div>
                    {user.phoneNumber && (
                        <div className="flex items-center text-sm text-gray-600">
                            <FaPhone className="mr-2 text-gray-400" />
                            <span>{user.phoneNumber}</span>
                        </div>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                    <select
                        value={user.role || "user"}
                        onChange={(e) => handleRoleChange(user._id, user.email, e.target.value)}
                        className="flex-1 text-sm border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                        <option value="agent">Agent</option>
                        <option value="premium">Premium</option>
                    </select>
                    <button
                        onClick={() => setUserActions(prev => ({ ...prev, [user._id]: !prev[user._id] }))}
                        className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg"
                    >
                        <FaEllipsisV />
                    </button>
                </div>

                {/* Dropdown Actions */}
                <AnimatePresence>
                    {userActions[user._id] && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-2 border-t border-gray-100 pt-2"
                        >
                            <div className="space-y-1">
                                <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg flex items-center">
                                    <FaEye className="mr-2" /> View Details
                                </button>
                                <button
                                    onClick={() => handleBanUser(user._id, user.email, user.isBanned)}
                                    className={`w-full text-left px-3 py-2 text-sm rounded-lg flex items-center ${user.isBanned ? 'text-emerald-700 hover:bg-emerald-50' : 'text-rose-700 hover:bg-rose-50'}`}
                                >
                                    <FaBan className="mr-2" />
                                    {user.isBanned ? 'Unban User' : 'Ban User'}
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    );

    // Loading skeleton
    const LoadingSkeleton = () => (
        <div className="space-y-4">
            {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl shadow p-6 animate-pulse">
                    <div className="flex items-center space-x-4">
                        <div className="rounded-full bg-gray-200 h-12 w-12"></div>
                        <div className="flex-1 space-y-3">
                            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );

    // Main render
    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-6"
                >
                    <div>
                        <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
                            User Management
                        </h1>
                        <p className="text-gray-600">
                            Manage all platform users with advanced controls and analytics
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        {/* View Mode Toggle */}
                        <div className="flex items-center bg-white rounded-xl shadow-sm p-1">
                            <button
                                onClick={() => setViewMode("table")}
                                className={`p-2 rounded-lg transition-all ${viewMode === "table" ? "bg-blue-500 text-white shadow" : "text-gray-600 hover:text-gray-900"}`}
                            >
                                <FaList />
                            </button>
                            <button
                                onClick={() => setViewMode("card")}
                                className={`p-2 rounded-lg transition-all ${viewMode === "card" ? "bg-blue-500 text-white shadow" : "text-gray-600 hover:text-gray-900"}`}
                            >
                                <FaTh />
                            </button>
                            <button
                                onClick={() => setViewMode("compact")}
                                className={`p-2 rounded-lg transition-all ${viewMode === "compact" ? "bg-blue-500 text-white shadow" : "text-gray-600 hover:text-gray-900"}`}
                            >
                                <FaThLarge />
                            </button>
                        </div>

                        {/* Export & Refresh */}
                        <div className="flex gap-2">
                            <button
                                onClick={() => exportData('csv')}
                                className="px-4 py-2 bg-white text-gray-700 rounded-xl shadow hover:shadow-md transition flex items-center gap-2"
                            >
                                <FaDownload /> Export
                            </button>
                            <button
                                onClick={() => { fetchUsers(); fetchStatistics(); }}
                                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl shadow hover:shadow-lg transition flex items-center gap-2"
                            >
                                <FaSync className={loading ? "animate-spin" : ""} /> Refresh
                            </button>
                        </div>
                    </div>
                </motion.div>

                {/* Statistics Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 mb-8">
                    <StatsCard
                        icon={FaUser}
                        value={statistics.totalUsers}
                        label="Total Users"
                        color="from-blue-500 to-blue-600"
                        trend={2.5}
                    />
                    <StatsCard
                        icon={FaUserCheck}
                        value={statistics.activeUsers}
                        label="Active Users"
                        color="from-emerald-500 to-emerald-600"
                        trend={1.8}
                    />
                    <StatsCard
                        icon={FaShieldAlt}
                        value={statistics.verifiedUsers}
                        label="Verified"
                        color="from-purple-500 to-purple-600"
                        trend={3.2}
                    />
                    <StatsCard
                        icon={FaCrown}
                        value={statistics.premiumUsers}
                        label="Premium"
                        color="from-amber-500 to-amber-600"
                        trend={4.1}
                    />
                    <StatsCard
                        icon={FaBan}
                        value={statistics.bannedUsers}
                        label="Banned Users"
                        color="from-rose-500 to-rose-600"
                        trend={-0.5}
                    />
                </div>

                {/* Search and Filters Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl shadow-xl mb-8 overflow-hidden"
                >
                    <div className="p-6">
                        <div className="flex flex-col lg:flex-row gap-4">
                            {/* Search Bar */}
                            <div className="flex-1">
                                <div className="relative">
                                    <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Search users by name, email, or ID..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && handleSearch(e)}
                                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                    />
                                </div>
                            </div>

                            {/* Filter Toggle for Mobile */}
                            <div className="lg:hidden">
                                <button
                                    onClick={() => setShowFilters(!showFilters)}
                                    className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl flex items-center justify-center gap-2"
                                >
                                    <FaFilter /> Filters
                                </button>
                            </div>

                            {/* Filter Buttons (Desktop) */}
                            <div className="hidden lg:flex gap-3">
                                <button
                                    onClick={applyFilters}
                                    className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl hover:shadow-lg transition flex items-center gap-2"
                                >
                                    <FaFilter /> Apply Filters
                                </button>
                                <button
                                    onClick={resetFilters}
                                    className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition"
                                >
                                    Clear All
                                </button>
                            </div>
                        </div>

                        {/* Advanced Filters (Collapsible) */}
                        <AnimatePresence>
                            {(showFilters || !isMobile) && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="mt-6 pt-6 border-t border-gray-100"
                                >
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                User Status
                                            </label>
                                            <select
                                                value={filters.status}
                                                onChange={(e) => handleFilterChange('status', e.target.value)}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="">All Status</option>
                                                <option value="active">Active</option>
                                                <option value="inactive">Inactive</option>
                                                <option value="suspended">Suspended</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                User Role
                                            </label>
                                            <select
                                                value={filters.role}
                                                onChange={(e) => handleFilterChange('role', e.target.value)}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="">All Roles</option>
                                                <option value="user">Regular User</option>
                                                <option value="admin">Administrator</option>
                                                <option value="agent">Agent</option>
                                                <option value="premium">Premium</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Verification Status
                                            </label>
                                            <select
                                                value={filters.verification}
                                                onChange={(e) => handleFilterChange('verification', e.target.value)}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="">All</option>
                                                <option value="verified">Verified Only</option>
                                                <option value="unverified">Unverified Only</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Ban Status
                                            </label>
                                            <select
                                                value={filters.isBanned}
                                                onChange={(e) => handleFilterChange('isBanned', e.target.value)}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="">All Users</option>
                                                <option value="false">Active Only</option>
                                                <option value="true">Banned Only</option>
                                            </select>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </motion.div>

                {/* Bulk Actions */}
                {selectedUsers.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl shadow border border-blue-100"
                    >
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-blue-100 rounded-lg">
                                    <FaUser className="text-blue-600" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900">
                                        {selectedUsers.length} user(s) selected
                                    </h3>
                                    <p className="text-sm text-gray-600">
                                        Perform bulk actions on selected users
                                    </p>
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <button
                                    onClick={() => handleBulkAction('ban')}
                                    className="px-4 py-2 bg-rose-500 text-white rounded-xl hover:bg-rose-600 transition flex items-center gap-2"
                                >
                                    <FaBan /> Ban Selected
                                </button>
                                <button
                                    onClick={() => handleBulkAction('unban')}
                                    className="px-4 py-2 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition flex items-center gap-2"
                                >
                                    <FaCheck /> Unban Selected
                                </button>
                                <button
                                    onClick={() => setSelectedUsers([])}
                                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition"
                                >
                                    Clear Selection
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Error Display */}
                {error && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="mb-6 p-4 bg-gradient-to-r from-rose-50 to-pink-50 border border-rose-200 rounded-2xl shadow"
                    >
                        <div className="flex items-center gap-3">
                            <FaExclamationTriangle className="text-rose-500 text-xl" />
                            <div>
                                <h3 className="font-semibold text-rose-800">Error Loading Data</h3>
                                <p className="text-rose-600">{error}</p>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Users Grid/Table */}
                {loading ? (
                    <LoadingSkeleton />
                ) : users.length > 0 ? (
                    <div className={`${viewConfig.mode === 'table' ? '' : `grid grid-cols-1 ${viewConfig.cols > 1 ? `md:grid-cols-2` : ''} ${viewConfig.cols > 2 ? 'lg:grid-cols-3 xl:grid-cols-4' : ''} gap-6`}`}>
                        {viewConfig.mode === 'table' ? (
                            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                                            <tr>
                                                <th className="px-6 py-4">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedUsers.length === users.length}
                                                        onChange={selectAllUsers}
                                                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                    />
                                                </th>
                                                {['Name', 'Email', 'Role', 'Status', 'Verified', 'Actions'].map((col) => (
                                                    <th key={col} className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                                        {col}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {users.map((user) => (
                                                <tr key={user._id} className="hover:bg-gray-50 transition">
                                                    <td className="px-6 py-4">
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedUsers.includes(user._id)}
                                                            onChange={() => toggleUserSelection(user._id)}
                                                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                        />
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center">
                                                            <img
                                                                className="h-10 w-10 rounded-full"
                                                                src={user.image || user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName || user.email}`}
                                                                alt=""
                                                            />
                                                            <div className="ml-4">
                                                                <div className="text-sm font-medium text-gray-900">
                                                                    {user.displayName || 'Anonymous'}
                                                                </div>
                                                                <div className="text-sm text-gray-500">
                                                                    ID: {user.firebaseUid?.substring(0, 8)}...
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-gray-900">
                                                        {user.email}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${getRoleBadge(user.role)}`}>
                                                            {user.role}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(user.status)}`}>
                                                            {user.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {user.isVerified ? (
                                                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                                                                <FaCheck className="mr-1" /> Verified
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800">
                                                                <FaTimes className="mr-1" /> Unverified
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm font-medium">
                                                        <div className="flex space-x-2">
                                                            <select
                                                                value={user.role}
                                                                onChange={(e) => handleRoleChange(user._id, user.email, e.target.value)}
                                                                className="text-sm border border-gray-300 rounded-lg px-3 py-1 focus:ring-2 focus:ring-blue-500"
                                                            >
                                                                <option value="user">User</option>
                                                                <option value="admin">Admin</option>
                                                                <option value="agent">Agent</option>
                                                            </select>
                                                            <button
                                                                onClick={() => handleBanUser(user._id, user.email, user.isBanned)}
                                                                className={`px-3 py-1 rounded-lg text-sm ${user.isBanned ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-rose-500 hover:bg-rose-600'} text-white transition`}
                                                            >
                                                                {user.isBanned ? 'Unban' : 'Ban'}
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ) : (
                            users.map((user) => <UserCard key={user._id} user={user} />)
                        )}
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-16"
                    >
                        <div className="mx-auto w-24 h-24 bg-gradient-to-br from-gray-200 to-gray-300 rounded-full flex items-center justify-center mb-6">
                            <FaUser className="text-gray-400 text-3xl" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">No Users Found</h3>
                        <p className="text-gray-600 mb-6">Try adjusting your search criteria or filters</p>
                        <button
                            onClick={resetFilters}
                            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:shadow-lg transition"
                        >
                            Clear All Filters
                        </button>
                    </motion.div>
                )}

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-8 bg-white rounded-2xl shadow p-6"
                    >
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div className="text-sm text-gray-600">
                                Showing page {pagination.currentPage} of {pagination.totalPages} •{" "}
                                <span className="font-semibold text-gray-900">{pagination.totalUsers}</span> total users
                            </div>
                            <div className="flex items-center space-x-2">
                                <button
                                    onClick={() => fetchUsers(pagination.currentPage - 1)}
                                    disabled={!pagination.hasPrev}
                                    className={`px-4 py-2 rounded-xl transition ${pagination.hasPrev
                                        ? "bg-gradient-to-r from-gray-100 to-gray-50 text-gray-700 hover:from-gray-200 hover:to-gray-100 shadow"
                                        : "bg-gray-100 text-gray-400 cursor-not-allowed"
                                        }`}
                                >
                                    Previous
                                </button>
                                <div className="flex items-center space-x-1">
                                    {[...Array(Math.min(5, pagination.totalPages))].map((_, i) => {
                                        const pageNum = Math.max(1, Math.min(
                                            pagination.totalPages - 4,
                                            pagination.currentPage - 2
                                        )) + i;
                                        return (
                                            <button
                                                key={pageNum}
                                                onClick={() => fetchUsers(pageNum)}
                                                className={`w-10 h-10 rounded-xl transition ${pagination.currentPage === pageNum
                                                    ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow"
                                                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                                    }`}
                                            >
                                                {pageNum}
                                            </button>
                                        );
                                    })}
                                </div>
                                <button
                                    onClick={() => fetchUsers(pagination.currentPage + 1)}
                                    disabled={!pagination.hasNext}
                                    className={`px-4 py-2 rounded-xl transition ${pagination.hasNext
                                        ? "bg-gradient-to-r from-gray-100 to-gray-50 text-gray-700 hover:from-gray-200 hover:to-gray-100 shadow"
                                        : "bg-gray-100 text-gray-400 cursor-not-allowed"
                                        }`}
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default AllMembers;