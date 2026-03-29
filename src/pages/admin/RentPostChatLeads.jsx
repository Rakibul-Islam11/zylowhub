import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

const RentPostChatLeads = () => {
    const [chatLeads, setChatLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Pagination and filter states
    const [filters, setFilters] = useState({
        page: 1,
        limit: 10,
        status: 'all',
        search: '',
        sortBy: 'createdAt',
        sortOrder: 'desc'
    });

    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalCount: 0,
        hasNext: false,
        hasPrev: false
    });

    // Mobile menu state
    const [showMobileFilters, setShowMobileFilters] = useState(false);

    // Fetch all chat leads
    const fetchChatLeads = async () => {
        try {
            setLoading(true);
            setError('');

            const queryParams = new URLSearchParams();
            Object.entries(filters).forEach(([key, value]) => {
                if (value) queryParams.append(key, value);
            });

            const response = await axios.get(
                `https://zilloway-server-with-ver.vercel.app/api/get-rent-post-chat-leads/get-all-chat-leads?${queryParams}`
            );

            if (response.data.success) {
                setChatLeads(response.data.data);
                setPagination(response.data.pagination);
            } else {
                setError('Failed to fetch chat leads');
            }
        } catch (err) {
            console.error('Error fetching chat leads:', err);
            setError('Failed to load chat leads. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchChatLeads();
    }, [filters]);

    // Handle filter changes
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({
            ...prev,
            [key]: value,
            page: 1 // Reset to first page when filters change
        }));
    };

    // Handle pagination
    const handlePageChange = (newPage) => {
        setFilters(prev => ({
            ...prev,
            page: newPage
        }));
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

    // View chat lead details
    const viewLeadDetails = (lead) => {
        Swal.fire({
            title: '<h3 class="text-xl font-bold text-gray-900">Chat Lead Details</h3>',
            html: `
                <div class="text-left space-y-4">
                    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div class="bg-gray-50 p-4 rounded-lg">
                            <h4 class="font-semibold text-gray-900 mb-2">Chat Information</h4>
                            <div class="space-y-2">
                                <div>
                                    <label class="text-sm font-medium text-gray-600">Chat ID:</label>
                                    <p class="text-sm text-gray-800 break-all mt-1">${lead.chatId}</p>
                                </div>
                                <div>
                                    <label class="text-sm font-medium text-gray-600">Status:</label>
                                    <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${lead.status === 'active' ? 'bg-green-100 text-green-800' : lead.status === 'closed' ? 'bg-gray-100 text-gray-800' : 'bg-purple-100 text-purple-800'} ml-2">
                                        ${lead.status}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div class="bg-gray-50 p-4 rounded-lg">
                            <h4 class="font-semibold text-gray-900 mb-2">Post Information</h4>
                            <div class="space-y-2">
                                <div>
                                    <label class="text-sm font-medium text-gray-600">Title:</label>
                                    <p class="text-sm text-gray-800 mt-1">${lead.postTitle}</p>
                                </div>
                                <div class="grid grid-cols-2 gap-2">
                                    <div>
                                        <label class="text-sm font-medium text-gray-600">Rent:</label>
                                        <p class="text-sm text-gray-800">$${lead.postDetails.monthlyRent}</p>
                                    </div>
                                    <div>
                                        <label class="text-sm font-medium text-gray-600">Bed/Bath:</label>
                                        <p class="text-sm text-gray-800">${lead.postDetails.bedrooms}/${lead.postDetails.bathrooms}</p>
                                    </div>
                                </div>
                                <div>
                                    <label class="text-sm font-medium text-gray-600">Address:</label>
                                    <p class="text-sm text-gray-800">${lead.postDetails.address}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div class="bg-blue-50 p-4 rounded-lg">
                            <h4 class="font-semibold text-blue-900 mb-2">Owner Information</h4>
                            <div class="space-y-2">
                                <div>
                                    <label class="text-sm font-medium text-blue-700">Name:</label>
                                    <p class="text-sm text-blue-900">${lead.ownerInfo.name}</p>
                                </div>
                                <div>
                                    <label class="text-sm font-medium text-blue-700">Email:</label>
                                    <p class="text-sm text-blue-900">${lead.ownerInfo.email}</p>
                                </div>
                                <div>
                                    <label class="text-sm font-medium text-blue-700">Phone:</label>
                                    <p class="text-sm text-blue-900">${lead.ownerInfo.phone || 'Not provided'}</p>
                                </div>
                            </div>
                        </div>

                        <div class="bg-green-50 p-4 rounded-lg">
                            <h4 class="font-semibold text-green-900 mb-2">Sender Information</h4>
                            <div class="space-y-2">
                                <div>
                                    <label class="text-sm font-medium text-green-700">Name:</label>
                                    <p class="text-sm text-green-900">${lead.senderInfo.name}</p>
                                </div>
                                <div>
                                    <label class="text-sm font-medium text-green-700">Email:</label>
                                    <p class="text-sm text-green-900">${lead.senderInfo.email}</p>
                                </div>
                                <div>
                                    <label class="text-sm font-medium text-green-700">Phone:</label>
                                    <p class="text-sm text-green-900">${lead.senderInfo.phone || 'Not provided'}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="bg-gray-50 p-4 rounded-lg">
                        <h4 class="font-semibold text-gray-900 mb-2">First Message</h4>
                        <p class="text-sm text-gray-700 bg-white p-3 rounded border">${lead.firstMessage}</p>
                    </div>

                    <div class="bg-yellow-50 p-4 rounded-lg">
                        <h4 class="font-semibold text-yellow-900 mb-2">Post URL</h4>
                        <a href="${lead.postUrl}" target="_blank" class="text-blue-600 hover:text-blue-800 text-sm break-all">
                            ${lead.postUrl}
                        </a>
                    </div>
                </div>
            `,
            width: '800px',
            showCloseButton: true,
            showConfirmButton: false,
            customClass: {
                popup: 'rounded-xl',
                closeButton: 'text-gray-400 hover:text-gray-600'
            }
        });
    };

    // Export to CSV
    const exportToCSV = () => {
        const headers = [
            'Chat ID',
            'Post Title',
            'Owner Name',
            'Owner Email',
            'Owner Phone',
            'Sender Name',
            'Sender Email',
            'Sender Phone',
            'First Message',
            'Monthly Rent',
            'Bedrooms',
            'Bathrooms',
            'Address',
            'Status',
            'Created At'
        ];

        const csvData = chatLeads.map(lead => [
            lead.chatId,
            `"${lead.postTitle.replace(/"/g, '""')}"`,
            `"${lead.ownerInfo.name.replace(/"/g, '""')}"`,
            lead.ownerInfo.email,
            lead.ownerInfo.phone || '',
            `"${lead.senderInfo.name.replace(/"/g, '""')}"`,
            lead.senderInfo.email,
            lead.senderInfo.phone || '',
            `"${lead.firstMessage.replace(/"/g, '""')}"`,
            lead.postDetails.monthlyRent,
            lead.postDetails.bedrooms,
            lead.postDetails.bathrooms,
            `"${lead.postDetails.address.replace(/"/g, '""')}"`,
            lead.status,
            formatDate(lead.createdAt)
        ]);

        const csvContent = [
            headers.join(','),
            ...csvData.map(row => row.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `chat-leads-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        // Show success message
        Swal.fire({
            title: 'Success!',
            text: 'CSV file has been exported successfully',
            icon: 'success',
            confirmButtonColor: '#10B981',
            confirmButtonText: 'OK'
        });
    };

    // Loading skeleton component
    const LoadingSkeleton = () => (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {[...Array(6)].map((_, index) => (
                <div key={index} className="bg-white rounded-xl shadow-lg p-6 animate-pulse border border-gray-200">
                    <div className="space-y-4">
                        <div className="flex justify-between items-start">
                            <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                            <div className="h-6 bg-gray-200 rounded w-16"></div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="h-4 bg-gray-200 rounded"></div>
                            <div className="h-4 bg-gray-200 rounded"></div>
                        </div>
                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                        <div className="h-3 bg-gray-200 rounded w-full"></div>
                        <div className="h-3 bg-gray-200 rounded w-full"></div>
                        <div className="flex justify-between pt-4">
                            <div className="h-4 bg-gray-200 rounded w-20"></div>
                            <div className="flex space-x-2">
                                <div className="h-8 bg-gray-200 rounded w-16"></div>
                                <div className="h-8 bg-gray-200 rounded w-16"></div>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );

    return (
        <div className="min-h-screen bg-linear-to-r from-gray-50 to-gray-100 py-8">
            <div className="w-[90%] max-w-[1400px] mx-auto">
                {/* Header */}
                <div className="mb-8 text-center lg:text-left">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                                Rent Post Chat Leads
                            </h1>
                            <p className="text-gray-600 mt-2 max-w-2xl">
                                Manage and monitor all chat conversations between property seekers and owners
                            </p>
                        </div>
                        <div className="mt-4 lg:mt-0">
                            <div className="flex items-center space-x-2 text-sm text-gray-500 bg-white rounded-lg px-4 py-2 shadow-sm">
                                <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                                <span>Last updated: {new Date().toLocaleTimeString()}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500 transform hover:scale-105 transition-transform duration-200">
                        <div className="flex items-center">
                            <div className="p-3 bg-blue-100 rounded-xl">
                                <svg className="w-7 h-7 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-semibold text-gray-600">Total Leads</p>
                                <p className="text-2xl font-bold text-gray-900">{pagination.totalCount}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500 transform hover:scale-105 transition-transform duration-200">
                        <div className="flex items-center">
                            <div className="p-3 bg-green-100 rounded-xl">
                                <svg className="w-7 h-7 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-semibold text-gray-600">Active</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {chatLeads.filter(lead => lead.status === 'active').length}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-gray-500 transform hover:scale-105 transition-transform duration-200">
                        <div className="flex items-center">
                            <div className="p-3 bg-gray-100 rounded-xl">
                                <svg className="w-7 h-7 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                                </svg>
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-semibold text-gray-600">Closed</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {chatLeads.filter(lead => lead.status === 'closed').length}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500 transform hover:scale-105 transition-transform duration-200">
                        <div className="flex items-center">
                            <div className="p-3 bg-purple-100 rounded-xl">
                                <svg className="w-7 h-7 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <div className="ml-4">
                                <p className="text-sm font-semibold text-gray-600">This Month</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {chatLeads.filter(lead => {
                                        const leadDate = new Date(lead.createdAt);
                                        const now = new Date();
                                        return leadDate.getMonth() === now.getMonth() &&
                                            leadDate.getFullYear() === now.getFullYear();
                                    }).length}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters and Actions */}
                <div className="bg-white rounded-xl shadow-lg mb-6 overflow-hidden">
                    <div className="p-6 border-b border-gray-200">
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                            {/* Mobile Filter Toggle */}
                            <div className="lg:hidden">
                                <button
                                    onClick={() => setShowMobileFilters(!showMobileFilters)}
                                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center justify-center space-x-2"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.207A1 1 0 013 6.5V4z" />
                                    </svg>
                                    <span>Toggle Filters</span>
                                </button>
                            </div>

                            {/* Filters - Desktop */}
                            <div className={`${showMobileFilters ? 'block' : 'hidden'} lg:block space-y-4 lg:space-y-0 lg:space-x-4`}>
                                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                                    {/* Search */}
                                    <div className="relative flex-1">
                                        <input
                                            type="text"
                                            placeholder="Search by post title, names, email..."
                                            value={filters.search}
                                            onChange={(e) => handleFilterChange('search', e.target.value)}
                                            className="pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full transition-colors duration-200"
                                        />
                                        <svg className="w-5 h-5 text-gray-400 absolute left-3 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                        </svg>
                                    </div>

                                    {/* Status Filter */}
                                    <select
                                        value={filters.status}
                                        onChange={(e) => handleFilterChange('status', e.target.value)}
                                        className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
                                    >
                                        <option value="all">All Status</option>
                                        <option value="active">Active</option>
                                        <option value="closed">Closed</option>
                                        <option value="archived">Archived</option>
                                    </select>

                                    {/* Sort By */}
                                    <select
                                        value={filters.sortBy}
                                        onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                                        className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
                                    >
                                        <option value="createdAt">Created Date</option>
                                        <option value="lastActivity">Last Activity</option>
                                        <option value="postTitle">Post Title</option>
                                    </select>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
                                <button
                                    onClick={exportToCSV}
                                    className="px-6 py-3 bg-linear-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 flex items-center justify-center space-x-2 shadow-md hover:shadow-lg"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    <span className="font-medium">Export CSV</span>
                                </button>

                                <button
                                    onClick={fetchChatLeads}
                                    className="px-6 py-3 bg-linear-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 flex items-center justify-center space-x-2 shadow-md hover:shadow-lg"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                    <span className="font-medium">Refresh</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 rounded-lg p-4 mb-6 transform transition-all duration-200">
                        <div className="flex items-center">
                            <svg className="w-6 h-6 text-red-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div>
                                <p className="text-red-800 font-medium">Error loading data</p>
                                <p className="text-red-700 text-sm mt-1">{error}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Chat Leads Content - Column Wise Cards */}
                {loading ? (
                    <LoadingSkeleton />
                ) : (
                    <>
                        {chatLeads.length === 0 ? (
                            <div className="bg-white rounded-xl shadow-lg p-8 text-center">
                                <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">No chat leads found</h3>
                                <p className="text-gray-600">
                                    {filters.search ? 'Try adjusting your search criteria' : 'No chat conversations available at the moment'}
                                </p>
                            </div>
                        ) : (
                            <>
                                {/* Column Wise Cards Grid */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
                                    {chatLeads.map((lead) => (
                                        <div key={lead.chatId} className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-all duration-300 hover:border-blue-200">
                                            {/* Header with Post Title and Status */}
                                            <div className="flex justify-between items-start mb-4 pb-4 border-b border-gray-200">
                                                <div className="flex-1">
                                                    <h3 className="font-bold text-gray-900 text-lg leading-tight mb-2 line-clamp-2">
                                                        {lead.postTitle}
                                                    </h3>
                                                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                                                        <span className="font-semibold text-blue-600">${lead.postDetails.monthlyRent}</span>
                                                        <span>•</span>
                                                        <span>{lead.postDetails.bedrooms} bed, {lead.postDetails.bathrooms} bath</span>
                                                    </div>
                                                </div>
                                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${lead.status === 'active'
                                                    ? 'bg-green-100 text-green-800 border border-green-200'
                                                    : lead.status === 'closed'
                                                        ? 'bg-gray-100 text-gray-800 border border-gray-200'
                                                        : 'bg-purple-100 text-purple-800 border border-purple-200'
                                                    }`}>
                                                    {lead.status}
                                                </span>
                                            </div>

                                            {/* Owner Information Column */}
                                            <div className="mb-4">
                                                <div className="flex items-center space-x-2 mb-2">
                                                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                                    <h4 className="font-semibold text-gray-900 text-sm">Owner</h4>
                                                </div>
                                                <div className="bg-blue-50 rounded-lg p-3 space-y-1">
                                                    <p className="text-sm font-medium text-blue-900">{lead.ownerInfo.name}</p>
                                                    <p className="text-xs text-blue-700">{lead.ownerInfo.email}</p>
                                                    {lead.ownerInfo.phone && (
                                                        <p className="text-xs text-blue-600">{lead.ownerInfo.phone}</p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Sender Information Column */}
                                            <div className="mb-4">
                                                <div className="flex items-center space-x-2 mb-2">
                                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                                    <h4 className="font-semibold text-gray-900 text-sm">Sender</h4>
                                                </div>
                                                <div className="bg-green-50 rounded-lg p-3 space-y-1">
                                                    <p className="text-sm font-medium text-green-900">{lead.senderInfo.name}</p>
                                                    <p className="text-xs text-green-700">{lead.senderInfo.email}</p>
                                                    {lead.senderInfo.phone && (
                                                        <p className="text-xs text-green-600">{lead.senderInfo.phone}</p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* First Message Column */}
                                            <div className="mb-4">
                                                <div className="flex items-center space-x-2 mb-2">
                                                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                                                    <h4 className="font-semibold text-gray-900 text-sm">First Message</h4>
                                                </div>
                                                <div className="bg-gray-50 rounded-lg p-3">
                                                    <p className="text-sm text-gray-700 line-clamp-3 leading-relaxed">
                                                        {lead.firstMessage}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Footer with Date and Actions */}
                                            <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                                                <div className="text-xs text-gray-500">
                                                    {formatDate(lead.createdAt)}
                                                </div>
                                                <div className="flex space-x-2">
                                                    <button
                                                        onClick={() => viewLeadDetails(lead)}
                                                        className="text-blue-600 hover:text-blue-800 text-sm font-medium px-3 py-2 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors duration-200 flex items-center space-x-1"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                        </svg>
                                                        <span>Details</span>
                                                    </button>
                                                    <a
                                                        href={lead.postUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-green-600 hover:text-green-800 text-sm font-medium px-3 py-2 rounded-lg bg-green-50 hover:bg-green-100 transition-colors duration-200 flex items-center space-x-1"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                                        </svg>
                                                        <span>View Post</span>
                                                    </a>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Pagination */}
                                {pagination.totalPages > 1 && (
                                    <div className="bg-white rounded-xl shadow-lg px-6 py-4">
                                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
                                            <div className="text-sm text-gray-700">
                                                Showing <span className="font-semibold">{(filters.page - 1) * filters.limit + 1}</span> to{' '}
                                                <span className="font-semibold">
                                                    {Math.min(filters.page * filters.limit, pagination.totalCount)}
                                                </span> of{' '}
                                                <span className="font-semibold">{pagination.totalCount}</span> results
                                            </div>
                                            <div className="flex space-x-2">
                                                <button
                                                    onClick={() => handlePageChange(filters.page - 1)}
                                                    disabled={!pagination.hasPrev}
                                                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 flex items-center space-x-1"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                                    </svg>
                                                    <span>Previous</span>
                                                </button>
                                                <button
                                                    onClick={() => handlePageChange(filters.page + 1)}
                                                    disabled={!pagination.hasNext}
                                                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 flex items-center space-x-1"
                                                >
                                                    <span>Next</span>
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default RentPostChatLeads;