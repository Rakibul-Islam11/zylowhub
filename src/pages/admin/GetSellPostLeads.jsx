import { useState, useEffect } from "react";
import axios from "axios";
import {
    FaEye,
    FaEnvelope,
    FaPhone,
    FaCalendar,
    FaDollarSign,
    FaTag,
    FaUser,
    FaShoppingCart,
    FaFilter,
    FaSearch,
    FaSync,
    FaCheckCircle,
    FaClock,
    FaTimesCircle,
    FaExclamationCircle,
    FaArrowLeft,
    FaArrowRight,
    FaTh,
    FaList,
    FaThLarge,
    FaBuilding,
    FaMapMarkerAlt,
    FaStar
} from "react-icons/fa";

const GetSellPostLeads = () => {
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalLeads: 0,
        hasNext: false,
        hasPrev: false
    });
    const [filters, setFilters] = useState({
        status: "all",
        search: ""
    });
    const [selectedLead, setSelectedLead] = useState(null);
    const [detailModal, setDetailModal] = useState(false);

    // ✅ NEW: View Mode State
    const [viewMode, setViewMode] = useState("grid"); // "grid", "list", "compact"

    useEffect(() => {
        fetchLeads();
    }, [pagination.currentPage, filters.status, viewMode]);

    const fetchLeads = async () => {
        try {
            setLoading(true);
            setError("");

            // ✅ Adjust limit based on view mode
            const adjustedLimit = viewMode === "grid" ? 9 : viewMode === "list" ? 8 : 12;

            const response = await axios.get(
                `https://zilloway-server-with-ver.vercel.app/api/get-sell-lead-for-admin/get-all-chat-leads`,
                {
                    params: {
                        page: pagination.currentPage,
                        limit: adjustedLimit,
                        status: filters.status
                    }
                }
            );

            if (response.data.success) {
                setLeads(response.data.data);
                setPagination(response.data.pagination);
            } else {
                setError("Failed to fetch leads");
            }
        } catch (error) {
            console.error("Error fetching leads:", error);
            setError("Failed to load leads");
        } finally {
            setLoading(false);
        }
    };

    const handleStatusFilter = (status) => {
        setFilters(prev => ({ ...prev, status }));
        setPagination(prev => ({ ...prev, currentPage: 1 }));
    };

    const handleSearch = (e) => {
        setFilters(prev => ({ ...prev, search: e.target.value }));
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= pagination.totalPages) {
            setPagination(prev => ({ ...prev, currentPage: newPage }));
        }
    };

    const updateLeadStatus = async (leadId, newStatus) => {
        try {
            const response = await axios.put(
                `https://zilloway-server-with-ver.vercel.app/api/get-sell-lead-for-admin/update-lead-status/${leadId}`,
                { status: newStatus }
            );

            if (response.data.success) {
                // Update local state
                setLeads(prev => prev.map(lead =>
                    lead._id === leadId ? { ...lead, status: newStatus, updatedAt: new Date() } : lead
                ));

                if (selectedLead && selectedLead._id === leadId) {
                    setSelectedLead(prev => ({ ...prev, status: newStatus, updatedAt: new Date() }));
                }
            }
        } catch (error) {
            console.error("Error updating lead status:", error);
            alert("Failed to update lead status");
        }
    };

    const markAsRead = async (leadId) => {
        try {
            const response = await axios.put(
                `https://zilloway-server-with-ver.vercel.app/api/get-sell-lead-for-admin/update-lead-status/${leadId}`,
                { isRead: true }
            );

            if (response.data.success) {
                setLeads(prev => prev.map(lead =>
                    lead._id === leadId ? { ...lead, isRead: true, updatedAt: new Date() } : lead
                ));

                if (selectedLead && selectedLead._id === leadId) {
                    setSelectedLead(prev => ({ ...prev, isRead: true, updatedAt: new Date() }));
                }
            }
        } catch (error) {
            console.error("Error marking lead as read:", error);
        }
    };

    const openLeadDetails = (lead) => {
        setSelectedLead(lead);
        setDetailModal(true);

        // Mark as read when opened
        if (!lead.isRead) {
            markAsRead(lead._id);
        }
    };

    const closeLeadDetails = () => {
        setDetailModal(false);
        setSelectedLead(null);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-US').format(price);
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            new: { color: "bg-blue-100 text-blue-800 border border-blue-200", icon: FaExclamationCircle, label: "New" },
            contacted: { color: "bg-yellow-100 text-yellow-800 border border-yellow-200", icon: FaClock, label: "Contacted" },
            converted: { color: "bg-green-100 text-green-800 border border-green-200", icon: FaCheckCircle, label: "Converted" },
            closed: { color: "bg-gray-100 text-gray-800 border border-gray-200", icon: FaTimesCircle, label: "Closed" }
        };

        const config = statusConfig[status] || statusConfig.new;
        const IconComponent = config.icon;

        return (
            <span className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center space-x-1 ${config.color}`}>
                <IconComponent className="text-xs" />
                <span>{config.label}</span>
            </span>
        );
    };

    // ✅ NEW: View Mode Toggle Buttons
    const ViewModeToggle = () => (
        <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
            <button
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded-md transition-colors ${viewMode === "grid"
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                    }`}
                title="Grid View"
            >
                <FaTh />
            </button>
            <button
                onClick={() => setViewMode("list")}
                className={`p-2 rounded-md transition-colors ${viewMode === "list"
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                    }`}
                title="List View"
            >
                <FaList />
            </button>
            <button
                onClick={() => setViewMode("compact")}
                className={`p-2 rounded-md transition-colors ${viewMode === "compact"
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                    }`}
                title="Compact View"
            >
                <FaThLarge />
            </button>
        </div>
    );

    // ✅ NEW: Grid View Component
    const GridViewCard = ({ lead }) => (
        <div
            key={lead._id}
            className={`bg-white rounded-xl shadow-sm border-2 transition-all duration-200 hover:shadow-md cursor-pointer ${!lead.isRead ? "border-blue-400 bg-blue-50" : "border-gray-200"
                }`}
            onClick={() => openLeadDetails(lead)}
        >
            <div className="p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 text-lg mb-1 line-clamp-2">
                            {lead.postTitle}
                        </h3>
                        <div className="flex items-center space-x-2 mb-2">
                            {getStatusBadge(lead.status)}
                            {!lead.isRead && (
                                <span className="bg-red-500 text-white px-2 py-1 rounded-full text-xs font-semibold">
                                    New
                                </span>
                            )}
                        </div>
                    </div>
                    {lead.postImage && (
                        <img
                            src={lead.postImage}
                            alt={lead.postTitle}
                            className="w-16 h-16 object-cover rounded-lg ml-4"
                        />
                    )}
                </div>

                {/* Price */}
                {lead.postPrice && (
                    <div className="flex items-center space-x-2 mb-3">
                        <FaDollarSign className="text-green-600" />
                        <span className="text-lg font-bold text-gray-900">
                            {formatPrice(lead.postPrice)}
                        </span>
                    </div>
                )}

                {/* Visitor Info */}
                <div className="space-y-2 mb-4">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <FaUser className="text-blue-500" />
                        <span className="font-medium">{lead.visitorName}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <FaEnvelope className="text-purple-500" />
                        <span className="truncate">{lead.visitorEmail}</span>
                    </div>
                </div>

                {/* First Message */}
                <div className="mb-4">
                    <p className="text-sm text-gray-700 line-clamp-2 bg-gray-50 p-3 rounded-lg">
                        "{lead.firstMessage}"
                    </p>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center space-x-1">
                        <FaCalendar />
                        <span>{formatDate(lead.createdAt)}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                        <FaEye />
                        <span>View Details</span>
                    </div>
                </div>
            </div>
        </div>
    );

    // ✅ NEW: List View Component
    const ListViewCard = ({ lead }) => (
        <div
            key={lead._id}
            className={`bg-white rounded-xl shadow-sm border-2 transition-all duration-200 hover:shadow-md cursor-pointer ${!lead.isRead ? "border-blue-400 bg-blue-50" : "border-gray-200"
                }`}
            onClick={() => openLeadDetails(lead)}
        >
            <div className="flex flex-col md:flex-row">
                {/* Image */}
                <div className="md:w-1/4 p-4">
                    {lead.postImage ? (
                        <img
                            src={lead.postImage}
                            alt={lead.postTitle}
                            className="w-full h-32 object-cover rounded-lg"
                        />
                    ) : (
                        <div className="w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center">
                            <FaShoppingCart className="text-2xl text-gray-400" />
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="md:w-3/4 p-4">
                    <div className="flex flex-col h-full">
                        {/* Header */}
                        <div className="flex justify-between items-start mb-3">
                            <div className="flex-1">
                                <h3 className="font-semibold text-gray-900 text-lg mb-2">
                                    {lead.postTitle}
                                </h3>
                                <div className="flex items-center space-x-2 mb-2">
                                    {getStatusBadge(lead.status)}
                                    {!lead.isRead && (
                                        <span className="bg-red-500 text-white px-2 py-1 rounded-full text-xs font-semibold">
                                            New
                                        </span>
                                    )}
                                </div>
                            </div>
                            {lead.postPrice && (
                                <div className="flex items-center space-x-1 text-green-600 font-bold text-lg">
                                    <FaDollarSign />
                                    <span>{formatPrice(lead.postPrice)}</span>
                                </div>
                            )}
                        </div>

                        {/* Visitor Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                            <div className="space-y-2">
                                <div className="flex items-center space-x-2 text-sm text-gray-600">
                                    <FaUser className="text-blue-500" />
                                    <span className="font-medium">{lead.visitorName}</span>
                                </div>
                                <div className="flex items-center space-x-2 text-sm text-gray-600">
                                    <FaEnvelope className="text-purple-500" />
                                    <span className="truncate">{lead.visitorEmail}</span>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center space-x-2 text-sm text-gray-600">
                                    <FaUser className="text-green-500" />
                                    <span className="font-medium">{lead.ownerName}</span>
                                </div>
                                <div className="flex items-center space-x-2 text-sm text-gray-600">
                                    <FaEnvelope className="text-orange-500" />
                                    <span className="truncate">{lead.ownerEmail}</span>
                                </div>
                            </div>
                        </div>

                        {/* First Message */}
                        <div className="mb-3">
                            <p className="text-sm text-gray-700 line-clamp-2 bg-gray-50 p-3 rounded-lg">
                                "{lead.firstMessage}"
                            </p>
                        </div>

                        {/* Footer */}
                        <div className="flex justify-between items-center text-xs text-gray-500">
                            <div className="flex items-center space-x-1">
                                <FaCalendar />
                                <span>{formatDate(lead.createdAt)}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                                <FaEye />
                                <span>View Details</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    // ✅ NEW: Compact View Component
    const CompactViewCard = ({ lead }) => (
        <div
            key={lead._id}
            className={`bg-white rounded-lg shadow-sm border transition-all duration-200 hover:shadow-md cursor-pointer ${!lead.isRead ? "border-blue-300 bg-blue-50" : "border-gray-200"
                }`}
            onClick={() => openLeadDetails(lead)}
        >
            <div className="flex items-center p-3">
                {/* Image */}
                <div className="w-12 h-12 shrink-0 mr-3">
                    {lead.postImage ? (
                        <img
                            src={lead.postImage}
                            alt={lead.postTitle}
                            className="w-full h-full object-cover rounded-lg"
                        />
                    ) : (
                        <div className="w-full h-full bg-gray-100 rounded-lg flex items-center justify-center">
                            <FaShoppingCart className="text-gray-400" />
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                        <h4 className="font-medium text-gray-900 text-sm line-clamp-1">
                            {lead.postTitle}
                        </h4>
                        <div className="flex items-center space-x-1 ml-2">
                            {getStatusBadge(lead.status)}
                            {!lead.isRead && (
                                <span className="bg-red-500 text-white w-2 h-2 rounded-full"></span>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                        <span className="truncate">{lead.visitorName}</span>
                        {lead.postPrice && (
                            <span className="font-semibold text-green-600">
                                ${formatPrice(lead.postPrice)}
                            </span>
                        )}
                    </div>

                    <p className="text-xs text-gray-500 line-clamp-1">
                        "{lead.firstMessage}"
                    </p>

                    <div className="flex justify-between items-center text-xs text-gray-400 mt-1">
                        <span>{formatDate(lead.createdAt)}</span>
                        <span className="flex items-center">
                            <FaEye className="mr-1" />
                            View
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );

    // ✅ NEW: Render Leads based on View Mode
    const renderLeads = () => {
        const filteredLeads = leads.filter(lead => {
            if (!filters.search) return true;

            const searchLower = filters.search.toLowerCase();
            return (
                lead.postTitle?.toLowerCase().includes(searchLower) ||
                lead.ownerEmail?.toLowerCase().includes(searchLower) ||
                lead.visitorEmail?.toLowerCase().includes(searchLower) ||
                lead.visitorName?.toLowerCase().includes(searchLower) ||
                lead.firstMessage?.toLowerCase().includes(searchLower)
            );
        });

        if (viewMode === "grid") {
            return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {filteredLeads.map((lead) => (
                        <GridViewCard key={lead._id} lead={lead} />
                    ))}
                </div>
            );
        } else if (viewMode === "list") {
            return (
                <div className="space-y-4 mb-8">
                    {filteredLeads.map((lead) => (
                        <ListViewCard key={lead._id} lead={lead} />
                    ))}
                </div>
            );
        } else if (viewMode === "compact") {
            return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
                    {filteredLeads.map((lead) => (
                        <CompactViewCard key={lead._id} lead={lead} />
                    ))}
                </div>
            );
        }
    };

    // ✅ NEW: Loading Skeleton based on View Mode
    const LoadingSkeleton = () => (
        <div className={`${viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" :
            viewMode === "list" ? "space-y-4" :
                "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
            }`}>
            {[...Array(8)].map((_, index) => (
                <div key={index} className={`bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden animate-pulse ${viewMode === "list" ? "flex flex-col md:flex-row" : ""}`}>
                    <div className={`${viewMode === "grid" ? "h-48" :
                        viewMode === "list" ? "md:w-1/4 h-32" :
                            "w-12 h-12"
                        } bg-gray-200`}></div>
                    <div className={`${viewMode === "grid" ? "p-6 space-y-3" :
                        viewMode === "list" ? "md:w-3/4 p-4 space-y-3" :
                            "flex-1 p-3 space-y-2"
                        }`}>
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        <div className="flex justify-between">
                            <div className="h-3 bg-gray-200 rounded w-16"></div>
                            <div className="h-3 bg-gray-200 rounded w-16"></div>
                            <div className="h-3 bg-gray-200 rounded w-16"></div>
                        </div>
                        <div className="h-8 bg-gray-200 rounded"></div>
                    </div>
                </div>
            ))}
        </div>
    );

    if (loading && leads.length === 0) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-gray-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600 text-lg">Loading leads...</p>
                </div>
            </div>
        );
    }

    if (error && leads.length === 0) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-gray-50">
                <div className="text-center max-w-md">
                    <div className="text-red-500 text-6xl mb-4">⚠️</div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">Failed to Load Leads</h2>
                    <p className="text-gray-600 mb-6">{error}</p>
                    <button
                        onClick={fetchLeads}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">
                                Sell Post Leads
                            </h1>
                            <p className="text-gray-600">
                                Manage and track all chat leads from your sell posts
                            </p>
                        </div>
                        <div className="flex items-center space-x-4 mt-4 md:mt-0">
                            {/* View Mode Toggle */}
                            <div className="flex items-center space-x-2">
                                <span className="text-sm text-gray-600 hidden sm:block">View:</span>
                                <ViewModeToggle />
                            </div>

                            <div className="bg-white rounded-lg shadow-sm border border-gray-200 px-4 py-2">
                                <div className="text-sm text-gray-500">Total Leads</div>
                                <div className="text-2xl font-bold text-blue-600">{pagination.totalLeads}</div>
                            </div>
                            <button
                                onClick={fetchLeads}
                                className="bg-white hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg border border-gray-200 shadow-sm transition-colors duration-200 flex items-center space-x-2"
                            >
                                <FaSync className="text-sm" />
                                <span>Refresh</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                        {/* Search */}
                        <div className="lg:w-1/3">
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <FaSearch className="text-gray-400" />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Search leads..."
                                    value={filters.search}
                                    onChange={handleSearch}
                                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                />
                            </div>
                        </div>

                        {/* Status Filter */}
                        <div className="flex flex-wrap gap-2">
                            <button
                                onClick={() => handleStatusFilter("all")}
                                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${filters.status === "all"
                                    ? "bg-blue-600 text-white shadow-md"
                                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                    }`}
                            >
                                All Leads
                            </button>
                            <button
                                onClick={() => handleStatusFilter("new")}
                                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center space-x-2 ${filters.status === "new"
                                    ? "bg-blue-600 text-white shadow-md"
                                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                    }`}
                            >
                                <FaExclamationCircle />
                                <span>New</span>
                            </button>
                            <button
                                onClick={() => handleStatusFilter("contacted")}
                                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center space-x-2 ${filters.status === "contacted"
                                    ? "bg-yellow-600 text-white shadow-md"
                                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                    }`}
                            >
                                <FaClock />
                                <span>Contacted</span>
                            </button>
                            <button
                                onClick={() => handleStatusFilter("converted")}
                                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center space-x-2 ${filters.status === "converted"
                                    ? "bg-green-600 text-white shadow-md"
                                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                    }`}
                            >
                                <FaCheckCircle />
                                <span>Converted</span>
                            </button>
                            <button
                                onClick={() => handleStatusFilter("closed")}
                                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center space-x-2 ${filters.status === "closed"
                                    ? "bg-gray-600 text-white shadow-md"
                                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                    }`}
                            >
                                <FaTimesCircle />
                                <span>Closed</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Leads Display - Dynamic based on View Mode */}
                {loading ? (
                    <LoadingSkeleton />
                ) : (
                    <>
                        {leads.length === 0 ? (
                            <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-200">
                                <div className="text-gray-400 text-6xl mb-4">
                                    {filters.search || filters.status !== "all" ? "🔍" : "📝"}
                                </div>
                                <h3 className="text-xl font-semibold text-gray-700 mb-2">
                                    {filters.search || filters.status !== "all" ? "No matching leads found" : "No leads yet"}
                                </h3>
                                <p className="text-gray-500 max-w-md mx-auto">
                                    {filters.search
                                        ? `No leads found matching "${filters.search}". Try a different search term.`
                                        : filters.status !== "all"
                                            ? `No ${filters.status} leads found.`
                                            : "When visitors start chats on your sell posts, they will appear here."}
                                </p>
                            </div>
                        ) : (
                            renderLeads()
                        )}

                        {/* Pagination */}
                        {pagination.totalPages > 1 && (
                            <div className="flex items-center justify-between bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                                <div className="text-sm text-gray-600">
                                    Showing {((pagination.currentPage - 1) * pagination.totalLeads) + 1} to{" "}
                                    {Math.min(pagination.currentPage * pagination.totalLeads, pagination.totalLeads)} of{" "}
                                    {pagination.totalLeads} leads
                                </div>
                                <div className="flex items-center space-x-2">
                                    <button
                                        onClick={() => handlePageChange(pagination.currentPage - 1)}
                                        disabled={!pagination.hasPrev}
                                        className={`p-2 rounded-lg transition-all duration-200 ${pagination.hasPrev
                                            ? "bg-gray-100 hover:bg-gray-200 text-gray-700"
                                            : "bg-gray-50 text-gray-400 cursor-not-allowed"
                                            }`}
                                    >
                                        <FaArrowLeft />
                                    </button>

                                    <div className="flex items-center space-x-1">
                                        {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                                            const pageNum = i + 1;
                                            return (
                                                <button
                                                    key={pageNum}
                                                    onClick={() => handlePageChange(pageNum)}
                                                    className={`w-10 h-10 rounded-lg font-medium transition-all duration-200 ${pagination.currentPage === pageNum
                                                        ? "bg-blue-600 text-white shadow-md"
                                                        : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                                                        }`}
                                                >
                                                    {pageNum}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    <button
                                        onClick={() => handlePageChange(pagination.currentPage + 1)}
                                        disabled={!pagination.hasNext}
                                        className={`p-2 rounded-lg transition-all duration-200 ${pagination.hasNext
                                            ? "bg-gray-100 hover:bg-gray-200 text-gray-700"
                                            : "bg-gray-50 text-gray-400 cursor-not-allowed"
                                            }`}
                                    >
                                        <FaArrowRight />
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* Lead Detail Modal (unchanged) */}
                {detailModal && selectedLead && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                            {/* ... existing modal content ... */}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default GetSellPostLeads;