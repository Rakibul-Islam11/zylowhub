import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import {
    FaSearch,
    FaFilter,
    FaSync,
    FaEye,
    FaCheck,
    FaTimes,
    FaTh,
    FaList,
    FaThLarge,
    FaUser,
    FaEnvelope,
    FaCreditCard,
    FaCalendar,
    FaMoneyBillWave,
    FaReceipt,
    FaImage,
    FaDownload,
    FaChevronLeft,
    FaChevronRight,
    FaStepBackward,
    FaStepForward,
    FaBars,
    FaEllipsisV
} from "react-icons/fa";

const GetAllPayment = () => {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState(null);

    // ✅ Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    // ✅ View Mode State - Mobile default to card view
    const [viewMode, setViewMode] = useState(() => {
        // Check screen size on initial load
        if (typeof window !== 'undefined') {
            return window.innerWidth < 768 ? "card" : "table";
        }
        return "table";
    });

    // ✅ Selection State
    const [selectedPayments, setSelectedPayments] = useState([]);
    const [isAllSelected, setIsAllSelected] = useState(false);

    // ✅ Refresh Loading State
    const [refreshing, setRefreshing] = useState(false);

    // ✅ Mobile State
    const [showFilters, setShowFilters] = useState(false);
    const [showActions, setShowActions] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    // Advanced Filters State
    const [filters, setFilters] = useState({
        status: "all",
        paymentMethod: "all",
        serviceType: "all",
        dateRange: "all"
    });

    // Search State
    const [searchTerm, setSearchTerm] = useState("");

    // Stats State
    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0,
        methods: { binance: 0, redpay: 0, voucher: 0 },
        services: { sell: 0, rent: 0, job: 0 },
        screenshots: { withScreenshots: 0, withoutScreenshots: 0 }
    });

    // Check screen size on mount and resize
    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
            if (window.innerWidth < 768) {
                setShowFilters(false);
                setShowActions(false);
            }
        };

        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    useEffect(() => {
        fetchStatistics();
        fetchPayments();
    }, [currentPage, itemsPerPage, filters, searchTerm]);

    // Reset selection when payments change
    useEffect(() => {
        setSelectedPayments([]);
        setIsAllSelected(false);
    }, [payments]);

    const fetchPayments = async () => {
        try {
            setLoading(true);

            // Build query parameters
            const params = new URLSearchParams({
                page: currentPage,
                limit: itemsPerPage
            });

            // Add filters if not "all"
            if (filters.status !== "all") params.append('status', filters.status);
            if (filters.paymentMethod !== "all") params.append('paymentMethod', filters.paymentMethod);
            if (filters.serviceType !== "all") params.append('serviceType', filters.serviceType);
            if (filters.dateRange !== "all") params.append('dateRange', filters.dateRange);
            if (searchTerm) params.append('search', searchTerm);

            const response = await fetch(
                `https://zilloway-server-with-ver.vercel.app/api/get-all-payment-report-for-admin/get-all-reports?${params}`
            );
            const data = await response.json();

            if (data.success) {
                setPayments(data.data);
                setTotalPages(data.pagination.totalPages);
                setTotalItems(data.pagination.totalItems);
            } else {
                throw new Error(data.message);
            }
        } catch (error) {
            console.error("Error fetching payments:", error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Failed to fetch payment data',
                confirmButtonColor: '#EF4444'
            });
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const fetchStatistics = async () => {
        try {
            const response = await fetch(
                'https://zilloway-server-with-ver.vercel.app/api/get-all-payment-report-for-admin/statistics'
            );
            const data = await response.json();

            if (data.success) {
                setStats(data.data);
            }
        } catch (error) {
            console.error("Error fetching statistics:", error);
        }
    };

    // ✅ Refresh Function
    const handleRefresh = async () => {
        setRefreshing(true);

        // Show loading toast
        const toast = Swal.mixin({
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
            didOpen: (toast) => {
                toast.addEventListener('mouseenter', Swal.stopTimer)
                toast.addEventListener('mouseleave', Swal.resumeTimer)
            }
        });

        toast.fire({
            icon: 'info',
            title: 'Refreshing data...'
        });

        try {
            // Refresh both payments and statistics
            await Promise.all([
                fetchPayments(),
                fetchStatistics()
            ]);

            // Show success message
            toast.fire({
                icon: 'success',
                title: 'Data refreshed successfully!'
            });

        } catch (error) {
            console.error("Error refreshing data:", error);
            toast.fire({
                icon: 'error',
                title: 'Failed to refresh data'
            });
        }
    };

    // ✅ Selection Functions
    const handleSelectPayment = (paymentId) => {
        setSelectedPayments(prev => {
            if (prev.includes(paymentId)) {
                return prev.filter(id => id !== paymentId);
            } else {
                return [...prev, paymentId];
            }
        });
    };

    const handleSelectAll = () => {
        if (isAllSelected) {
            setSelectedPayments([]);
        } else {
            const allIds = payments.map(payment => payment._id);
            setSelectedPayments(allIds);
        }
        setIsAllSelected(!isAllSelected);
    };

    const isPaymentSelected = (paymentId) => {
        return selectedPayments.includes(paymentId);
    };

    // ✅ Bulk Actions Functions
    const handleBulkStatusUpdate = async (newStatus) => {
        if (selectedPayments.length === 0) {
            Swal.fire({
                icon: 'warning',
                title: 'No payments selected',
                text: 'Please select at least one payment to update',
                confirmButtonColor: '#EF4444'
            });
            return;
        }

        try {
            const result = await Swal.fire({
                title: 'Are you sure?',
                text: `Change status of ${selectedPayments.length} payment(s) to ${newStatus}?`,
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#10B981',
                cancelButtonColor: '#EF4444',
                confirmButtonText: `Yes, update ${selectedPayments.length} payment(s)!`
            });

            if (result.isConfirmed) {
                // Update all selected payments
                const updatePromises = selectedPayments.map(paymentId =>
                    fetch(`https://zilloway-server-with-ver.vercel.app/api/get-all-payment-report-for-admin/update-status/${paymentId}`, {
                        method: 'PATCH',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ status: newStatus })
                    })
                );

                const responses = await Promise.all(updatePromises);
                const results = await Promise.all(responses.map(res => res.json()));

                const successfulUpdates = results.filter(result => result.success).length;

                Swal.fire({
                    icon: 'success',
                    title: 'Bulk Update Complete!',
                    text: `Successfully updated ${successfulUpdates} out of ${selectedPayments.length} payments to ${newStatus}`,
                    timer: 2000,
                    showConfirmButton: false
                });

                // Refresh data
                fetchPayments();
                fetchStatistics();
                setSelectedPayments([]);
                setIsAllSelected(false);
            }
        } catch (error) {
            console.error("Error in bulk status update:", error);
            Swal.fire({
                icon: 'error',
                title: 'Bulk Update Failed',
                text: 'Failed to update some payments',
                confirmButtonColor: '#EF4444'
            });
        }
    };

    // ✅ Pagination Functions
    const goToPage = (pageNumber) => {
        if (pageNumber >= 1 && pageNumber <= totalPages) {
            setCurrentPage(pageNumber);
        }
    };

    const handleItemsPerPageChange = (e) => {
        const newItemsPerPage = parseInt(e.target.value);
        setItemsPerPage(newItemsPerPage);
        setCurrentPage(1);
    };

    // Generate page numbers for pagination
    const getPageNumbers = () => {
        if (isMobile) {
            // Show fewer pages on mobile
            const pageNumbers = [];
            if (totalPages <= 3) {
                for (let i = 1; i <= totalPages; i++) {
                    pageNumbers.push(i);
                }
            } else {
                if (currentPage === 1) {
                    pageNumbers.push(1, 2, 3);
                } else if (currentPage === totalPages) {
                    pageNumbers.push(totalPages - 2, totalPages - 1, totalPages);
                } else {
                    pageNumbers.push(currentPage - 1, currentPage, currentPage + 1);
                }
            }
            return pageNumbers;
        }

        const pageNumbers = [];
        const maxVisiblePages = isMobile ? 3 : 5;

        let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pageNumbers.push(i);
        }

        return pageNumbers;
    };

    const handleStatusUpdate = async (paymentId, newStatus) => {
        try {
            const result = await Swal.fire({
                title: 'Are you sure?',
                text: `Change status to ${newStatus}?`,
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#10B981',
                cancelButtonColor: '#EF4444',
                confirmButtonText: 'Yes, update it!'
            });

            if (result.isConfirmed) {
                const response = await fetch(`https://zilloway-server-with-ver.vercel.app/api/get-all-payment-report-for-admin/update-status/${paymentId}`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ status: newStatus })
                });

                const data = await response.json();

                if (data.success) {
                    Swal.fire({
                        icon: 'success',
                        title: 'Updated!',
                        text: `Status changed to ${newStatus}`,
                        timer: 1500,
                        showConfirmButton: false
                    });

                    // Refresh both payments and statistics
                    fetchPayments();
                    fetchStatistics();
                } else {
                    throw new Error(data.message);
                }
            }
        } catch (error) {
            console.error("Error updating status:", error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Failed to update status',
                confirmButtonColor: '#EF4444'
            });
        }
    };

    const handleFilterChange = (filterType, value) => {
        setFilters(prev => ({
            ...prev,
            [filterType]: value
        }));
        setCurrentPage(1);
        if (isMobile) setShowFilters(false);
    };

    const clearAllFilters = () => {
        setFilters({
            status: "all",
            paymentMethod: "all",
            serviceType: "all",
            dateRange: "all"
        });
        setSearchTerm("");
        setCurrentPage(1);
        if (isMobile) setShowFilters(false);
    };

    // Screenshot Viewer Functions
    const openImageModal = (imageUrl) => {
        setSelectedImage(imageUrl);
    };

    const closeImageModal = () => {
        setSelectedImage(null);
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            pending: { color: 'bg-yellow-100 text-yellow-800 border-yellow-300', label: 'Pending' },
            approved: { color: 'bg-green-100 text-green-800 border-green-300', label: 'Approved' },
            rejected: { color: 'bg-red-100 text-red-800 border-red-300', label: 'Rejected' }
        };

        const config = statusConfig[status] || statusConfig.pending;
        return (
            <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${config.color}`}>
                {isMobile ? config.label.charAt(0) : config.label}
            </span>
        );
    };

    const getMethodBadge = (method) => {
        const methodConfig = {
            Binance: { color: 'bg-yellow-100 text-yellow-800 border-yellow-300', icon: '💰' },
            'RED.PAY': { color: 'bg-red-100 text-red-800 border-red-300', icon: '🔴' },
            VOUCHER: { color: 'bg-blue-100 text-blue-800 border-blue-300', icon: '🎫' }
        };

        const config = methodConfig[method] || { color: 'bg-gray-100 text-gray-800 border-gray-300', icon: '💳' };
        return (
            <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${config.color}`}>
                {isMobile ? config.icon : `${config.icon} ${method}`}
            </span>
        );
    };

    const getServiceBadge = (serviceType) => {
        const serviceConfig = {
            sell: { color: 'bg-purple-100 text-purple-800 border-purple-300', icon: '🛍️', label: 'Sell Post' },
            rent: { color: 'bg-indigo-100 text-indigo-800 border-indigo-300', icon: '🏠', label: 'Rent Post' },
            job: { color: 'bg-cyan-100 text-cyan-800 border-cyan-300', icon: '💼', label: 'Job Post' }
        };

        const config = serviceConfig[serviceType] || { color: 'bg-gray-100 text-gray-800 border-gray-300', icon: '📝', label: serviceType };
        return (
            <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${config.color}`}>
                {isMobile ? config.icon : `${config.icon} ${config.label}`}
            </span>
        );
    };

    const formatDate = (dateString) => {
        if (isMobile) {
            return new Date(dateString).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        }
        return new Date(dateString).toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatShortDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
        });
    };

    // ✅ Bulk Actions Component - Mobile Optimized
    const BulkActions = () => {
        if (selectedPayments.length === 0) return null;

        return (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 ">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex items-center gap-2 mb-2 sm:mb-0">
                        <div className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-semibold">
                            {selectedPayments.length} selected
                        </div>
                        <button
                            onClick={() => {
                                setSelectedPayments([]);
                                setIsAllSelected(false);
                            }}
                            className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                        >
                            Clear
                        </button>
                    </div>

                    <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                        <button
                            onClick={() => handleBulkStatusUpdate('approved')}
                            className="flex-1 sm:flex-none bg-green-500 hover:bg-green-600 text-white px-3 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1"
                        >
                            <FaCheck className="text-xs" />
                            <span className="sm:inline">Approve All</span>
                        </button>
                        <button
                            onClick={() => handleBulkStatusUpdate('rejected')}
                            className="flex-1 sm:flex-none bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1"
                        >
                            <FaTimes className="text-xs" />
                            <span className="sm:inline">Reject All</span>
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    // ✅ Mobile Filter Panel
    const MobileFilterPanel = () => (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 md:hidden">
            <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl max-h-[85vh] overflow-y-auto">
                <div className="p-4 border-b">
                    <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold">Filters</h3>
                        <button
                            onClick={() => setShowFilters(false)}
                            className="text-gray-500 text-2xl"
                        >
                            ×
                        </button>
                    </div>
                </div>

                <div className="p-4 space-y-4">
                    {/* Search */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Search
                        </label>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search..."
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                        />
                    </div>

                    {/* Status Filter */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Status
                        </label>
                        <select
                            value={filters.status}
                            onChange={(e) => handleFilterChange('status', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                        >
                            <option value="all">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                        </select>
                    </div>

                    {/* Payment Method Filter */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Payment Method
                        </label>
                        <select
                            value={filters.paymentMethod}
                            onChange={(e) => handleFilterChange('paymentMethod', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                        >
                            <option value="all">All Methods</option>
                            <option value="Binance">Binance</option>
                            <option value="RED.PAY">RED.PAY</option>
                            <option value="VOUCHER">Voucher</option>
                        </select>
                    </div>

                    {/* Service Type Filter */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Service Type
                        </label>
                        <select
                            value={filters.serviceType}
                            onChange={(e) => handleFilterChange('serviceType', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                        >
                            <option value="all">All Services</option>
                            <option value="sell">Sell Post</option>
                            <option value="rent">Rent Post</option>
                            <option value="job">Job Post</option>
                        </select>
                    </div>

                    {/* Date Range Filter */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Date Range
                        </label>
                        <select
                            value={filters.dateRange}
                            onChange={(e) => handleFilterChange('dateRange', e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                        >
                            <option value="all">All Time</option>
                            <option value="today">Today</option>
                            <option value="week">Last 7 Days</option>
                            <option value="month">Last 30 Days</option>
                        </select>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 pt-4">
                        <button
                            onClick={clearAllFilters}
                            className="flex-1 bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-semibold"
                        >
                            Clear All
                        </button>
                        <button
                            onClick={() => setShowFilters(false)}
                            className="flex-1 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold"
                        >
                            Apply Filters
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );

    // ✅ Mobile Actions Menu
    const MobileActionsMenu = () => (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 md:hidden">
            <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl">
                <div className="p-4 border-b">
                    <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold">Actions</h3>
                        <button
                            onClick={() => setShowActions(false)}
                            className="text-gray-500 text-2xl"
                        >
                            ×
                        </button>
                    </div>
                </div>

                <div className="p-4">
                    <div className="space-y-2">
                        <button
                            onClick={handleRefresh}
                            className="w-full bg-blue-500 hover:bg-blue-600 text-white px-4 py-3 rounded-lg text-sm font-semibold flex items-center justify-center gap-2"
                        >
                            <FaSync className={`text-sm ${refreshing ? 'animate-spin' : ''}`} />
                            Refresh Data
                        </button>
                        <button
                            onClick={clearAllFilters}
                            className="w-full bg-gray-500 hover:bg-gray-600 text-white px-4 py-3 rounded-lg text-sm font-semibold"
                        >
                            Clear All Filters
                        </button>
                        <button
                            onClick={() => {
                                setShowActions(false);
                                setSelectedPayments([]);
                                setIsAllSelected(false);
                            }}
                            className="w-full border border-blue-500 text-blue-500 hover:bg-blue-50 px-4 py-3 rounded-lg text-sm font-semibold"
                        >
                            Clear Selection
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );

    // ✅ Mobile Stats Overview
    const MobileStats = () => (
        <div className="grid grid-cols-2 gap-2 mb-4">
            <div className="bg-white rounded-xl shadow-sm p-3">
                <div className="flex items-center justify-between">
                    <span className="text-yellow-600 text-sm">Pending</span>
                    <span className="font-bold text-lg">{stats.pending}</span>
                </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-3">
                <div className="flex items-center justify-between">
                    <span className="text-green-600 text-sm">Approved</span>
                    <span className="font-bold text-lg">{stats.approved}</span>
                </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-3">
                <div className="flex items-center justify-between">
                    <span className="text-red-600 text-sm">Rejected</span>
                    <span className="font-bold text-lg">{stats.rejected}</span>
                </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-3">
                <div className="flex items-center justify-between">
                    <span className="text-blue-600 text-sm">Total</span>
                    <span className="font-bold text-lg">{stats.total}</span>
                </div>
            </div>
        </div>
    );

    // ✅ Pagination Controls Component - Mobile Optimized
    const PaginationControls = () => (
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 bg-white rounded-xl shadow-sm p-3">
            <div className="flex items-center gap-2 w-full sm:w-auto justify-between">
                <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-600">Show:</span>
                    <select
                        value={itemsPerPage}
                        onChange={handleItemsPerPageChange}
                        className="border border-gray-300 rounded-lg px-2 py-1 text-xs focus:ring-1 focus:ring-blue-500"
                    >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        {!isMobile && <option value={50}>50</option>}
                    </select>
                </div>

                <div className="text-xs text-gray-600 sm:hidden">
                    {currentPage}/{totalPages}
                </div>
            </div>

            <div className="flex items-center gap-1">
                {/* First Page */}
                <button
                    onClick={() => goToPage(1)}
                    disabled={currentPage === 1}
                    className={`p-2 rounded-lg ${currentPage === 1
                        ? "text-gray-400 cursor-not-allowed"
                        : "text-gray-600 hover:bg-gray-100"
                        }`}
                >
                    <FaStepBackward className="text-sm" />
                </button>

                {/* Previous Page */}
                <button
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className={`p-2 rounded-lg ${currentPage === 1
                        ? "text-gray-400 cursor-not-allowed"
                        : "text-gray-600 hover:bg-gray-100"
                        }`}
                >
                    <FaChevronLeft className="text-sm" />
                </button>

                {/* Page Numbers */}
                <div className="flex gap-1">
                    {getPageNumbers().map(pageNumber => (
                        <button
                            key={pageNumber}
                            onClick={() => goToPage(pageNumber)}
                            className={`w-7 h-7 rounded-lg text-xs font-semibold ${currentPage === pageNumber
                                ? "bg-blue-500 text-white"
                                : "text-gray-600 hover:bg-gray-100"
                                }`}
                        >
                            {pageNumber}
                        </button>
                    ))}
                </div>

                {/* Next Page */}
                <button
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className={`p-2 rounded-lg ${currentPage === totalPages
                        ? "text-gray-400 cursor-not-allowed"
                        : "text-gray-600 hover:bg-gray-100"
                        }`}
                >
                    <FaChevronRight className="text-sm" />
                </button>

                {/* Last Page */}
                <button
                    onClick={() => goToPage(totalPages)}
                    disabled={currentPage === totalPages}
                    className={`p-2 rounded-lg ${currentPage === totalPages
                        ? "text-gray-400 cursor-not-allowed"
                        : "text-gray-600 hover:bg-gray-100"
                        }`}
                >
                    <FaStepForward className="text-sm" />
                </button>
            </div>

            <div className="text-xs text-gray-600 hidden sm:block">
                Page {currentPage} of {totalPages} • Total: {totalItems}
            </div>
        </div>
    );

    // ✅ Card View Component - Mobile Optimized
    const CardView = ({ payment }) => (
        <div key={payment._id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow relative">
            {/* Selection Checkbox */}
            <div className="absolute top-3 left-3 z-10">
                <input
                    type="checkbox"
                    checked={isPaymentSelected(payment._id)}
                    onChange={() => handleSelectPayment(payment._id)}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                />
            </div>

            {/* Card Header */}
            <div className="p-3 border-b border-gray-200">
                <div className="flex justify-between items-start">
                    <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                            {payment.userName?.charAt(0) || 'U'}
                        </div>
                        <div className="min-w-0 flex-1">
                            <h3 className="font-semibold text-gray-800 text-sm truncate">
                                {payment.userName || 'Unknown User'}
                            </h3>
                            <p className="text-xs text-gray-500 truncate">{payment.userEmail}</p>
                        </div>
                    </div>
                    <div className="text-right">
                        {getStatusBadge(payment.status)}
                    </div>
                </div>
            </div>

            {/* Card Body */}
            <div className="p-3 space-y-2">
                {/* Service and Payment Method */}
                <div className="flex justify-between items-center">
                    {getServiceBadge(payment.serviceType)}
                    {getMethodBadge(payment.paymentMethod)}
                </div>

                {/* Amount */}
                <div className="text-center py-1">
                    <p className="text-xl font-bold text-green-600">
                        ${payment.amount}
                    </p>
                </div>

                {/* Transaction ID */}
                <div className="text-center">
                    <p className="text-xs text-gray-600 font-mono truncate">
                        Txn: {payment.transactionId}
                    </p>
                </div>

                {/* Date */}
                <div className="text-center">
                    <p className="text-xs text-gray-500">
                        {formatDate(payment.createdAt)}
                    </p>
                </div>

                {/* Screenshot */}
                <div className="text-center">
                    {payment.screenshot?.url ? (
                        <div className="flex flex-col items-center space-y-1">
                            <div
                                className="cursor-pointer border border-gray-300 rounded-lg overflow-hidden"
                                onClick={() => openImageModal(payment.screenshot.url)}
                            >
                                <img
                                    src={payment.screenshot.url}
                                    alt="Payment Screenshot"
                                    className="w-24 h-16 object-cover"
                                />
                            </div>
                            <button
                                onClick={() => openImageModal(payment.screenshot.url)}
                                className="text-blue-600 hover:text-blue-800 text-xs flex items-center"
                            >
                                <FaEye className="mr-1" />
                                View
                            </button>
                        </div>
                    ) : payment.paymentMethod === "VOUCHER" ? (
                        <span className="text-gray-400 text-xs">No screenshot</span>
                    ) : (
                        <span className="text-red-400 text-xs">No screenshot</span>
                    )}
                </div>
            </div>

            {/* Card Footer - Actions */}
            <div className="p-3 border-t border-gray-200 bg-gray-50">
                <div className="flex space-x-2">
                    {payment.status === 'pending' && (
                        <>
                            <button
                                onClick={() => handleStatusUpdate(payment._id, 'approved')}
                                className="flex-1 bg-green-500 hover:bg-green-600 text-white px-2 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1"
                            >
                                <FaCheck className="text-xs" />
                                Approve
                            </button>
                            <button
                                onClick={() => handleStatusUpdate(payment._id, 'rejected')}
                                className="flex-1 bg-red-500 hover:bg-red-600 text-white px-2 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1"
                            >
                                <FaTimes className="text-xs" />
                                Reject
                            </button>
                        </>
                    )}
                    {payment.status === 'approved' && (
                        <button
                            onClick={() => handleStatusUpdate(payment._id, 'rejected')}
                            className="flex-1 bg-red-500 hover:bg-red-600 text-white px-2 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1"
                        >
                            <FaTimes className="text-xs" />
                            Reject
                        </button>
                    )}
                    {payment.status === 'rejected' && (
                        <button
                            onClick={() => handleStatusUpdate(payment._id, 'approved')}
                            className="flex-1 bg-green-500 hover:bg-green-600 text-white px-2 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1"
                        >
                            <FaCheck className="text-xs" />
                            Approve
                        </button>
                    )}
                </div>
            </div>
        </div>
    );

    // ✅ Mobile Table View (Simplified)
    const MobileTableView = () => (
        <div className="space-y-3">
            {payments.map((payment) => (
                <div key={payment._id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-3">
                    <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={isPaymentSelected(payment._id)}
                                onChange={() => handleSelectPayment(payment._id)}
                                className="w-4 h-4 text-blue-600"
                            />
                            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-sm">
                                {payment.userName?.charAt(0) || 'U'}
                            </div>
                            <div>
                                <h4 className="font-semibold text-sm">{payment.userName}</h4>
                                <p className="text-xs text-gray-500">{getServiceBadge(payment.serviceType)}</p>
                            </div>
                        </div>
                        {getStatusBadge(payment.status)}
                    </div>

                    <div className="grid grid-cols-2 gap-2 mb-3">
                        <div>
                            <p className="text-xs text-gray-500">Amount</p>
                            <p className="font-bold text-green-600">${payment.amount}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Method</p>
                            <p className="text-sm">{getMethodBadge(payment.paymentMethod)}</p>
                        </div>
                    </div>

                    <div className="flex justify-between items-center border-t pt-2">
                        <div className="text-xs text-gray-500">
                            {formatShortDate(payment.createdAt)}
                        </div>
                        <div className="flex gap-1">
                            {payment.screenshot?.url && (
                                <button
                                    onClick={() => openImageModal(payment.screenshot.url)}
                                    className="p-1 text-blue-600"
                                    title="View"
                                >
                                    <FaEye className="text-xs" />
                                </button>
                            )}
                            {payment.status === 'pending' && (
                                <>
                                    <button
                                        onClick={() => handleStatusUpdate(payment._id, 'approved')}
                                        className="p-1 text-green-600"
                                        title="Approve"
                                    >
                                        <FaCheck className="text-xs" />
                                    </button>
                                    <button
                                        onClick={() => handleStatusUpdate(payment._id, 'rejected')}
                                        className="p-1 text-red-600"
                                        title="Reject"
                                    >
                                        <FaTimes className="text-xs" />
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                    <p className="text-gray-600 text-sm">Loading payment data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-2 sm:p-4">
            <div className="max-w-7xl mx-auto">
                {/* Mobile Header */}
                <div className="bg-white rounded-xl shadow-sm p-3 mb-3">
                    <div className="flex justify-between items-center mb-3">
                        <div>
                            <h1 className="text-lg font-bold text-gray-800">Payment Requests</h1>
                            <p className="text-xs text-gray-600">Total: {stats.total}</p>
                        </div>

                        {/* Mobile Actions Button */}
                        <button
                            onClick={() => setShowActions(true)}
                            className="p-2 text-gray-600 hover:text-gray-800"
                        >
                            <FaEllipsisV />
                        </button>
                    </div>

                    {/* Mobile Quick Stats */}
                    <MobileStats />

                    {/* Mobile Search and Filter Row */}
                    <div className="flex gap-2">
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search..."
                                className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm"
                            />
                            <FaSearch className="absolute left-3 top-3 text-gray-400 text-sm" />
                        </div>
                        <button
                            onClick={() => setShowFilters(true)}
                            className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 rounded-lg flex items-center gap-1"
                        >
                            <FaFilter className="text-sm" />
                            <span className="text-xs">Filters</span>
                        </button>
                    </div>
                </div>

                {/* Desktop Header (Hidden on Mobile) */}
                <div className="hidden md:block bg-white rounded-xl shadow-sm p-4 mb-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
                                All Payment Requests
                            </h1>
                            <p className="text-gray-600">
                                Manage and review all payment submissions from users
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={handleRefresh}
                                disabled={refreshing}
                                className={`bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 ${refreshing ? 'opacity-50' : ''}`}
                            >
                                <FaSync className={`text-xs ${refreshing ? 'animate-spin' : ''}`} />
                                Refresh
                            </button>
                            <button
                                onClick={clearAllFilters}
                                className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-semibold"
                            >
                                Clear Filters
                            </button>
                        </div>
                    </div>
                </div>

                {/* Desktop Statistics Dashboard */}
                <div className="hidden md:grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    {/* Status Stats */}
                    <div className="bg-white rounded-xl shadow-sm p-4">
                        <h3 className="font-semibold text-gray-800 mb-3">Status Overview</h3>
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <span className="text-yellow-600">Pending</span>
                                <span className="font-semibold">{stats.pending}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-green-600">Approved</span>
                                <span className="font-semibold">{stats.approved}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-red-600">Rejected</span>
                                <span className="font-semibold">{stats.rejected}</span>
                            </div>
                        </div>
                    </div>

                    {/* Payment Method Stats */}
                    <div className="bg-white rounded-xl shadow-sm p-4">
                        <h3 className="font-semibold text-gray-800 mb-3">Payment Methods</h3>
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <span className="text-yellow-600">Binance</span>
                                <span className="font-semibold">{stats.methods.binance}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-red-600">RED.PAY</span>
                                <span className="font-semibold">{stats.methods.redpay}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-blue-600">Voucher</span>
                                <span className="font-semibold">{stats.methods.voucher}</span>
                            </div>
                        </div>
                    </div>

                    {/* Service Type Stats */}
                    <div className="bg-white rounded-xl shadow-sm p-4">
                        <h3 className="font-semibold text-gray-800 mb-3">Service Types</h3>
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <span className="text-purple-600">Sell Post</span>
                                <span className="font-semibold">{stats.services.sell}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-indigo-600">Rent Post</span>
                                <span className="font-semibold">{stats.services.rent}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-cyan-600">Job Post</span>
                                <span className="font-semibold">{stats.services.job}</span>
                            </div>
                        </div>
                    </div>

                    {/* Screenshot Stats */}
                    <div className="bg-white rounded-xl shadow-sm p-4">
                        <h3 className="font-semibold text-gray-800 mb-3">Screenshots</h3>
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <span className="text-green-600">With Screenshots</span>
                                <span className="font-semibold">{stats.screenshots.withScreenshots}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-600">Without Screenshots</span>
                                <span className="font-semibold">{stats.screenshots.withoutScreenshots}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Desktop Filters */}
                <div className="hidden md:block bg-white rounded-xl shadow-sm p-4 mb-4">
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                        {/* Search */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Search
                            </label>
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search by name, email, transaction..."
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        {/* Status Filter */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Status
                            </label>
                            <select
                                value={filters.status}
                                onChange={(e) => handleFilterChange('status', e.target.value)}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="all">All Status</option>
                                <option value="pending">Pending</option>
                                <option value="approved">Approved</option>
                                <option value="rejected">Rejected</option>
                            </select>
                        </div>

                        {/* Payment Method Filter */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Payment Method
                            </label>
                            <select
                                value={filters.paymentMethod}
                                onChange={(e) => handleFilterChange('paymentMethod', e.target.value)}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="all">All Methods</option>
                                <option value="Binance">Binance</option>
                                <option value="RED.PAY">RED.PAY</option>
                                <option value="VOUCHER">Voucher</option>
                            </select>
                        </div>

                        {/* Service Type Filter */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Service Type
                            </label>
                            <select
                                value={filters.serviceType}
                                onChange={(e) => handleFilterChange('serviceType', e.target.value)}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="all">All Services</option>
                                <option value="sell">Sell Post</option>
                                <option value="rent">Rent Post</option>
                                <option value="job">Job Post</option>
                            </select>
                        </div>

                        {/* Date Range Filter */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Date Range
                            </label>
                            <select
                                value={filters.dateRange}
                                onChange={(e) => handleFilterChange('dateRange', e.target.value)}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="all">All Time</option>
                                <option value="today">Today</option>
                                <option value="week">Last 7 Days</option>
                                <option value="month">Last 30 Days</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Bulk Actions */}
                <BulkActions />

                {/* Results Count */}
                <div className="bg-white rounded-xl shadow-sm p-3 mb-3 text-xs text-gray-600">
                    <div className="flex justify-between items-center">
                        <span>
                            Showing {payments.length} of {totalItems} payments
                            {selectedPayments.length > 0 && ` • ${selectedPayments.length} selected`}
                        </span>
                        {Object.values(filters).some(filter => filter !== "all") || searchTerm && (
                            <span className="text-blue-600 font-semibold text-xs">
                                Filters Applied
                            </span>
                        )}
                    </div>
                </div>

                {/* Payments Display */}
                {payments.length === 0 ? (
                    <div className="text-center py-8 bg-white rounded-xl border border-gray-200">
                        <div className="text-5xl mb-3">🔍</div>
                        <h3 className="text-lg font-semibold text-gray-600 mb-2">
                            No payments found
                        </h3>
                        <p className="text-gray-500 text-sm">
                            {searchTerm || Object.values(filters).some(filter => filter !== "all")
                                ? 'Try adjusting your search or filters'
                                : 'No payment requests have been submitted yet'
                            }
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Mobile View */}
                        <div className="md:hidden">
                            <MobileTableView />
                        </div>

                        {/* Desktop View */}
                        <div className="hidden md:block">
                            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                                {payments.map((payment) => (
                                    <CardView key={payment._id} payment={payment} />
                                ))}
                            </div>
                        </div>

                        {/* Pagination Controls */}
                        <div className="mt-4">
                            <PaginationControls />
                        </div>
                    </>
                )}

                {/* Mobile Modals */}
                {showFilters && <MobileFilterPanel />}
                {showActions && <MobileActionsMenu />}

                {/* Image Modal */}
                {selectedImage && (
                    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-2">
                        <div className="bg-white rounded-xl w-full max-w-md">
                            <div className="p-3 border-b border-gray-200 flex justify-between items-center">
                                <h3 className="text-sm font-semibold text-gray-800">
                                    Payment Screenshot
                                </h3>
                                <button
                                    onClick={closeImageModal}
                                    className="text-gray-500 hover:text-gray-700 text-xl"
                                >
                                    ×
                                </button>
                            </div>
                            <div className="p-3">
                                <img
                                    src={selectedImage}
                                    alt="Payment Screenshot Full Size"
                                    className="w-full h-auto rounded-lg"
                                />
                            </div>
                            <div className="p-3 border-t border-gray-200 flex justify-end">
                                <button
                                    onClick={closeImageModal}
                                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default GetAllPayment;