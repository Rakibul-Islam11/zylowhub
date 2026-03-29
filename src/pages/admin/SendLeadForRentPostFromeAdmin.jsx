import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
    FaSearch,
    FaFilter,
    FaSync,
    FaEye,
    FaHeart,
    FaMapMarkerAlt,
    FaBed,
    FaBath,
    FaDollarSign,
    FaHome,
    FaCrown,
    FaCheck,
    FaTimes,
    FaPaperPlane,
    FaUser,
    FaEnvelope,
    FaPhone,
    FaTh,
    FaList,
    FaThLarge,
    FaCalendar,
    FaStar,
    FaBuilding,
    FaClock,
    FaCalendarAlt,
    FaExclamationCircle,
    FaCheckCircle,
    FaInfoCircle,
    FaHistory
} from 'react-icons/fa';
import Swal from 'sweetalert2';

const SendLeadForRentPostFromeAdmin = () => {
    const [rentPosts, setRentPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false); // রিফ্রেশিং স্টেট
    const [error, setError] = useState('');
    const [selectedPost, setSelectedPost] = useState(null);
    const [showSendLeadModal, setShowSendLeadModal] = useState(false);
    const [sendingEmail, setSendingEmail] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(null); // শেষ আপডেটের সময়

    // Pagination and filter states
    const [filters, setFilters] = useState({
        page: 1,
        limit: 12,
        search: '',
        status: 'all',
        city: '',
        state: '',
        minPrice: '',
        maxPrice: '',
        bedrooms: '',
        sortBy: 'createdAt',
        sortOrder: 'desc',
        timeFilter: '',
        startDate: '',
        endDate: ''
    });

    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalCount: 0,
        hasNext: false,
        hasPrev: false
    });

    // New State for View Modes
    const [viewMode, setViewMode] = useState("grid");

    // Time filter options
    const timeFilterOptions = [
        { value: "", label: "All Time" },
        { value: "today", label: "Today" },
        { value: "yesterday", label: "Yesterday" },
        { value: "last7days", label: "Last 7 Days" },
        { value: "last30days", label: "Last 30 Days" },
        { value: "thisMonth", label: "This Month" },
        { value: "lastMonth", label: "Last Month" }
    ];

    // Lead form state
    const [leadForm, setLeadForm] = useState({
        senderName: '',
        senderEmail: '',
        senderPhone: '',
        message: '',
        propertyInterest: ''
    });

    // রিফ্রেশ ফাংশন
    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        try {
            // সব ডাটা রিফ্রেশ করুন
            await fetchRentPosts(true); // true = রিফ্রেশ মোড

            // সফল মেসেজ দেখান
            Swal.fire({
                icon: 'success',
                title: 'Refreshed!',
                text: 'Properties have been refreshed successfully.',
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
                title: 'Refresh Failed',
                text: 'Failed to refresh properties. Please try again.',
                confirmButtonText: 'OK',
                confirmButtonColor: '#EF4444'
            });
        } finally {
            setRefreshing(false);
        }
    }, []);

    // Fetch all rent posts - আপডেটেড ভার্সন
    const fetchRentPosts = async (isRefreshing = false) => {
        try {
            if (!isRefreshing) {
                setLoading(true);
            }
            setError('');

            const adjustedLimit = viewMode === "grid" ? 30 : viewMode === "list" ? 8 : 16;

            const queryParams = new URLSearchParams();
            Object.entries({ ...filters, limit: adjustedLimit }).forEach(([key, value]) => {
                if (value && value !== 'all') queryParams.append(key, value);
            });

            // রিফ্রেশ প্যারামিটার যোগ করুন (ক্যাশ বাইপাসের জন্য)
            if (isRefreshing) {
                queryParams.append('_t', Date.now()); // ক্যাশ বাস্টার
            }

            const response = await axios.get(
                `https://zilloway-server-with-ver.vercel.app/api/send-lead-for-ren-from-admin/get-rent-post?${queryParams}`,
                {
                    timeout: 10000 // 10 seconds timeout
                }
            );

            if (response.data.success) {
                setRentPosts(response.data.data);
                setPagination(response.data.pagination);

                // রিফ্রেশ হলে লাস্ট আপডেট টাইম সেট করুন
                if (isRefreshing) {
                    setLastUpdated(new Date());
                }
            } else {
                setError('Failed to fetch rent posts');
            }
        } catch (err) {
            console.error('Error fetching rent posts:', err);
            if (err.code === 'ECONNABORTED') {
                setError('Request timeout. Please check your internet connection.');
            } else {
                setError('Failed to load rent posts. Please try again.');
            }
        } finally {
            if (!isRefreshing) {
                setLoading(false);
            }
        }
    };

    useEffect(() => {
        fetchRentPosts();
    }, [filters, viewMode]);

    // Handle filter changes
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({
            ...prev,
            [key]: value,
            page: 1
        }));
    };

    // Handle time filter change
    const handleTimeFilterChange = (value) => {
        setFilters(prev => ({
            ...prev,
            timeFilter: value,
            startDate: "",
            endDate: "",
            page: 1
        }));
    };

    // Handle custom date range change
    const handleDateRangeChange = (startDate, endDate) => {
        setFilters(prev => ({
            ...prev,
            startDate,
            endDate,
            timeFilter: "",
            page: 1
        }));
    };

    // Handle pagination
    const handlePageChange = (newPage) => {
        setFilters(prev => ({
            ...prev,
            page: newPage
        }));
    };

    // Handle lead form changes
    const handleLeadFormChange = (key, value) => {
        setLeadForm(prev => ({
            ...prev,
            [key]: value
        }));
    };

    // Open send lead modal
    const openSendLeadModal = (post) => {
        setSelectedPost(post);
        setLeadForm({
            senderName: '',
            senderEmail: '',
            senderPhone: '',
            message: `Hi, I'm interested in your property "${post.postingTitle}" at ${post.state?.streetAddress || post.state?.city || 'this location'}. Could you please provide more details about availability and scheduling a viewing?`,
            propertyInterest: post.postingTitle
        });
        setShowSendLeadModal(true);
    };

    // Send lead with email
    const handleSendLead = async () => {
        try {
            // Validation
            if (!leadForm.senderName || !leadForm.senderEmail || !leadForm.message) {
                Swal.fire({
                    title: 'Missing Information!',
                    text: 'Please fill in all required fields (Name, Email, Message)',
                    icon: 'warning',
                    confirmButtonColor: '#F59E0B',
                });
                return;
            }

            // Email validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(leadForm.senderEmail)) {
                Swal.fire({
                    title: 'Invalid Email',
                    text: 'Please enter a valid email address',
                    icon: 'warning',
                    confirmButtonColor: '#F59E0B',
                });
                return;
            }

            setSendingEmail(true);

            // Prepare lead data
            const leadData = {
                postId: selectedPost._id,
                postTitle: selectedPost.postingTitle || 'Rental Property',
                ownerInfo: {
                    name: selectedPost.contactName || 'Property Owner',
                    email: selectedPost.email,
                    phone: selectedPost.phoneNumber || ''
                },
                senderInfo: {
                    name: leadForm.senderName,
                    email: leadForm.senderEmail,
                    phone: leadForm.senderPhone || ''
                },
                message: leadForm.message,
                postDetails: {
                    monthlyRent: selectedPost.monthlyRent || 0,
                    bedrooms: selectedPost.bedrooms || 0,
                    bathrooms: selectedPost.bathrooms || 0,
                    address: selectedPost.state?.streetAddress || 'Address not specified',
                    city: selectedPost.state?.city || '',
                    state: selectedPost.state?.state || ''
                },
                status: 'active',
                createdAt: new Date().toISOString()
            };

            // Show loading with progress
            Swal.fire({
                title: 'Sending Lead...',
                html: `
                    <div class="text-center">
                        <div class="mb-4">
                            <FaPaperPlane class="text-4xl text-blue-500 mx-auto animate-pulse" />
                        </div>
                        <p>Please wait while we send your inquiry to the property owner...</p>
                        <div class="mt-4 w-full bg-gray-200 rounded-full h-2.5">
                            <div class="bg-blue-600 h-2.5 rounded-full animate-pulse" style="width: 45%"></div>
                        </div>
                    </div>
                `,
                allowOutsideClick: false,
                showConfirmButton: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });

            // Step 1: Send email to property owner
            const emailResponse = await axios.post(
                'https://zilloway-server-with-ver.vercel.app/api/send-lead-for-ren-from-admin/send-lead-email',
                leadData,
                {
                    timeout: 30000,
                    headers: {
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (emailResponse.data.success) {
                // Update loading progress
                Swal.update({
                    html: `
                        <div class="text-center">
                            <div class="mb-4">
                                <FaCheckCircle class="text-4xl text-green-500 mx-auto" />
                            </div>
                            <p>Email sent successfully! Now saving lead to database...</p>
                            <div class="mt-4 w-full bg-gray-200 rounded-full h-2.5">
                                <div class="bg-green-600 h-2.5 rounded-full" style="width: 75%"></div>
                            </div>
                        </div>
                    `
                });

                // Step 2: Save lead to database
                const saveResponse = await axios.post(
                    'https://zilloway-server-with-ver.vercel.app/api/send-lead-for-ren-from-admin/save-lead',
                    leadData,
                    {
                        timeout: 15000
                    }
                );

                // Success notification
                Swal.fire({
                    title: 'Success! 🎉',
                    html: `
                        <div class="text-center">
                            <div class="mb-4">
                                <FaCheckCircle class="text-5xl text-green-500 mx-auto" />
                            </div>
                            <p class="text-lg font-semibold text-gray-800 mb-2">Lead sent successfully!</p>
                            <div class="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
                                <p class="text-sm text-green-800">
                                    <strong>Email sent to:</strong> ${leadData.ownerInfo.email}
                                </p>
                                <p class="text-sm text-green-800 mt-1">
                                    <strong>Lead saved with ID:</strong> ${saveResponse.data?.leadId || 'N/A'}
                                </p>
                            </div>
                            <p class="text-gray-600 mt-4">
                                The property owner has been notified about your interest.
                            </p>
                        </div>
                    `,
                    icon: 'success',
                    confirmButtonColor: '#10B981',
                    confirmButtonText: 'Great!',
                    timer: 5000
                });

                // ডাটা রিফ্রেশ করুন (নতুন লিড যোগ হওয়ার পর)
                setTimeout(() => {
                    handleRefresh();
                }, 1000);

            } else {
                throw new Error(emailResponse.data.message || 'Failed to send email');
            }

            // Reset form and close modal
            setShowSendLeadModal(false);
            setSelectedPost(null);
            setLeadForm({
                senderName: '',
                senderEmail: '',
                senderPhone: '',
                message: '',
                propertyInterest: ''
            });

        } catch (err) {
            console.error('❌ Error sending lead:', err);

            let errorMessage = 'Failed to send lead. Please try again.';
            let errorDetails = '';

            if (err.response) {
                errorMessage = err.response.data?.message || errorMessage;
                errorDetails = err.response.data?.error || err.response.data?.details || '';
                console.error('Server Error Response:', err.response.data);
            } else if (err.request) {
                errorMessage = 'No response from server.';
                errorDetails = 'Please check: 1) Server is running, 2) Internet connection, 3) API endpoint';
                console.error('Network Error:', err.request);
            } else {
                errorMessage = err.message || errorMessage;
            }

            Swal.fire({
                title: 'Error Sending Lead!',
                html: `
                    <div class="text-left">
                        <div class="flex items-start mb-4">
                            <FaExclamationCircle class="text-red-500 text-xl mt-1 mr-3 shrink-0" />
                            <div>
                                <p class="font-medium text-gray-800 mb-1">${errorMessage}</p>
                                ${errorDetails ? `<p class="text-sm text-gray-600">${errorDetails}</p>` : ''}
                            </div>
                        </div>
                        
                        <div class="bg-gray-50 border border-gray-200 rounded-lg p-4 mt-4">
                            <p class="text-sm font-medium text-gray-700 mb-2">Troubleshooting steps:</p>
                            <ul class="list-disc pl-5 text-sm text-gray-600 space-y-1">
                                <li>Check if backend server is running on port 3001</li>
                                <li>Verify SMTP configuration in backend</li>
                                <li>Check console for detailed error logs</li>
                                <li>Try sending a test email from backend</li>
                            </ul>
                        </div>
                        
                        <div class="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                            <p class="text-sm text-blue-800">
                                <strong>Need immediate help?</strong><br/>
                                Check backend console for detailed error logs.
                            </p>
                        </div>
                    </div>
                `,
                icon: 'error',
                confirmButtonColor: '#EF4444',
                confirmButtonText: 'OK',
                width: 500
            });
        } finally {
            setSendingEmail(false);
        }
    };

    // Apply filters function
    const applyFilters = () => {
        setFilters(prev => ({ ...prev, page: 1 }));
        fetchRentPosts();
    };

    // Reset all filters
    const resetAllFilters = () => {
        setFilters({
            page: 1,
            limit: 12,
            search: '',
            status: 'all',
            city: '',
            state: '',
            minPrice: '',
            maxPrice: '',
            bedrooms: '',
            sortBy: 'createdAt',
            sortOrder: 'desc',
            timeFilter: '',
            startDate: '',
            endDate: ''
        });
    };

    // Quick Time Filters Component
    const QuickTimeFilters = () => (
        <div className="flex flex-wrap gap-2 mb-4">
            {timeFilterOptions.map(option => (
                <button
                    key={option.value}
                    onClick={() => handleTimeFilterChange(option.value)}
                    className={`px-3 py-1 text-sm rounded-full border transition-colors ${filters.timeFilter === option.value
                        ? 'bg-blue-500 text-white border-blue-500'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                        }`}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );

    // Format date
    const formatDate = (dateString) => {
        try {
            return new Date(dateString).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        } catch {
            return 'Invalid Date';
        }
    };

    // Format currency
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0
        }).format(amount || 0);
    };

    // Get status badge color
    const getStatusBadge = (status) => {
        const statusColors = {
            approved: "bg-green-100 text-green-800 border border-green-200",
            pending: "bg-yellow-100 text-yellow-800 border border-yellow-200",
            rejected: "bg-red-100 text-red-800 border border-red-200",
            active: "bg-blue-100 text-blue-800 border border-blue-200",
            inactive: "bg-gray-100 text-gray-800 border border-gray-200"
        };
        return statusColors[status] || "bg-gray-100 text-gray-800 border border-gray-200";
    };

    // View Mode Toggle Buttons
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

    // Grid View Component
    const GridViewCard = ({ post }) => (
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden hover:shadow-md transition-shadow duration-200 hover:border-blue-300">
            {/* Image */}
            <div className="relative h-48 bg-gray-200">
                {post.photos && post.photos.length > 0 ? (
                    <img
                        src={post.photos[0].url}
                        alt={post.postingTitle}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.style.display = 'none';
                            e.target.parentElement.innerHTML = `
                                <div class="w-full h-full flex flex-col items-center justify-center bg-linear-to-r from-gray-100 to-gray-200">
                                    <FaHome class="text-4xl text-gray-400 mb-2" />
                                    <span class="text-sm text-gray-500">No Image</span>
                                </div>
                            `;
                        }}
                    />
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-linear-to-r from-gray-100 to-gray-200">
                        <FaHome className="text-4xl text-gray-400 mb-2" />
                        <span className="text-sm text-gray-500">No Image Available</span>
                    </div>
                )}

                {/* Premium Badge */}
                {post.premiumData?.isPremium && (
                    <div className="absolute top-2 left-2 bg-linear-to-r from-yellow-500 to-yellow-600 text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center shadow-md">
                        <FaCrown className="mr-1" />
                        Premium
                    </div>
                )}

                {/* Status Badge */}
                <div className="absolute top-2 right-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(post.status)}`}>
                        {post.status?.charAt(0).toUpperCase() + post.status?.slice(1) || 'Unknown'}
                    </span>
                </div>

                {/* Views and Likes */}
                <div className="absolute bottom-2 left-2 flex gap-2">
                    <div className="bg-black bg-opacity-70 text-white px-3 py-1.5 rounded-full text-xs flex items-center backdrop-blur-sm">
                        <FaEye className="mr-1.5" />
                        {post.views || 0}
                    </div>
                    <div className="bg-black bg-opacity-70 text-white px-3 py-1.5 rounded-full text-xs flex items-center backdrop-blur-sm">
                        <FaHeart className="mr-1.5" />
                        {post.likes || 0}
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="p-4">
                <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 hover:text-blue-600 transition-colors">
                    {post.postingTitle}
                </h3>

                {/* Location */}
                <div className="flex items-center text-sm text-gray-600 mb-2">
                    <FaMapMarkerAlt className="mr-1.5 text-xs text-red-500" />
                    <span className="line-clamp-1">
                        {post.state?.city || 'City not specified'}, {post.state?.state || 'State not specified'}
                    </span>
                </div>

                {/* Property Details */}
                <div className="flex items-center justify-between text-sm text-gray-600 mb-3">
                    <div className="flex items-center">
                        <FaBed className="mr-1.5 text-blue-500" />
                        <span>{post.bedrooms || 0} bed</span>
                    </div>
                    <div className="flex items-center">
                        <FaBath className="mr-1.5 text-blue-500" />
                        <span>{post.bathrooms || 0} bath</span>
                    </div>
                    <div className="flex items-center font-semibold">
                        <FaDollarSign className="mr-1 text-green-500" />
                        <span className="text-green-600">{formatCurrency(post.monthlyRent)}</span>
                    </div>
                </div>

                {/* Contact Info */}
                <div className="text-xs text-gray-500 mb-3 space-y-1">
                    <p className="flex items-center">
                        <FaUser className="mr-1.5" />
                        <span className="truncate">{post.contactName || 'Name not provided'}</span>
                    </p>
                    <p className="flex items-center">
                        <FaEnvelope className="mr-1.5" />
                        <span className="truncate">{post.email || 'Email not provided'}</span>
                    </p>
                    {post.phoneNumber && (
                        <p className="flex items-center">
                            <FaPhone className="mr-1.5" />
                            {post.phoneNumber}
                        </p>
                    )}
                </div>

                {/* Dates */}
                <div className="text-xs text-gray-400 mb-4 flex justify-between">
                    <div className="flex items-center">
                        <FaCalendar className="mr-1" />
                        <span>Available: {formatDate(post.availableDate)}</span>
                    </div>
                    <div className="text-gray-500">
                        {formatDate(post.createdAt)}
                    </div>
                </div>

                {/* Send Lead Button */}
                <button
                    onClick={() => openSendLeadModal(post)}
                    disabled={!post.email}
                    className={`w-full py-2.5 px-4 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2 ${post.email
                        ? 'bg-linear-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700 hover:shadow-md transform hover:-translate-y-0.5'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                >
                    <FaPaperPlane className="text-sm" />
                    <span>{post.email ? 'Send Lead' : 'No Email Available'}</span>
                </button>
            </div>
        </div>
    );

    // List View Component
    const ListViewCard = ({ post }) => (
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden hover:shadow-md transition-shadow duration-200 hover:border-blue-300">
            <div className="flex flex-col md:flex-row">
                {/* Image */}
                <div className="md:w-1/3 relative h-48 md:h-40 bg-gray-200">
                    {post.photos && post.photos.length > 0 ? (
                        <img
                            src={post.photos[0].url}
                            alt={post.postingTitle}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.style.display = 'none';
                                e.target.parentElement.innerHTML = `
                                    <div class="w-full h-full flex flex-col items-center justify-center bg-linear-to-r from-gray-100 to-gray-200">
                                        <FaHome class="text-3xl text-gray-400 mb-2" />
                                        <span class="text-sm text-gray-500">No Image</span>
                                    </div>
                                `;
                            }}
                        />
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-linear-to-r from-gray-100 to-gray-200">
                            <FaHome className="text-3xl text-gray-400 mb-2" />
                            <span className="text-sm text-gray-500">No Image Available</span>
                        </div>
                    )}

                    {/* Premium Badge */}
                    {post.premiumData?.isPremium && (
                        <div className="absolute top-2 left-2 bg-linear-to-r from-yellow-500 to-yellow-600 text-white px-2 py-1 rounded-full text-xs font-semibold flex items-center">
                            <FaCrown className="mr-1" />
                            Premium
                        </div>
                    )}

                    {/* Status Badge */}
                    <div className="absolute top-2 right-2">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(post.status)}`}>
                            {post.status?.charAt(0).toUpperCase() + post.status?.slice(1)}
                        </span>
                    </div>
                </div>

                {/* Content */}
                <div className="md:w-2/3 p-4">
                    <div className="flex flex-col h-full">
                        {/* Header */}
                        <div className="flex-1">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="font-semibold text-gray-900 text-lg hover:text-blue-600 transition-colors">
                                    {post.postingTitle}
                                </h3>
                                <div className="flex items-center space-x-2">
                                    <div className="flex items-center text-xs text-gray-500">
                                        <FaEye className="mr-1" />
                                        {post.views || 0}
                                    </div>
                                    <div className="flex items-center text-xs text-gray-500">
                                        <FaHeart className="mr-1" />
                                        {post.likes || 0}
                                    </div>
                                </div>
                            </div>

                            {/* Location */}
                            <div className="flex items-center text-sm text-gray-600 mb-3">
                                <FaMapMarkerAlt className="mr-1.5 text-xs text-red-500" />
                                <span>
                                    {post.state?.streetAddress || 'Address not specified'}, {post.state?.city || ''}, {post.state?.state || ''}
                                </span>
                            </div>

                            {/* Property Details */}
                            <div className="flex items-center space-x-6 text-sm text-gray-600 mb-3">
                                <div className="flex items-center">
                                    <FaBed className="mr-1.5 text-blue-500" />
                                    <span>{post.bedrooms || 0} bed</span>
                                </div>
                                <div className="flex items-center">
                                    <FaBath className="mr-1.5 text-blue-500" />
                                    <span>{post.bathrooms || 0} bath</span>
                                </div>
                                <div className="flex items-center font-semibold text-green-600">
                                    <FaDollarSign className="mr-1" />
                                    <span>{formatCurrency(post.monthlyRent)}</span>
                                </div>
                            </div>

                            {/* Contact and Engagement */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-500 mb-3">
                                <div>
                                    <p className="flex items-center mb-1">
                                        <FaUser className="mr-2" />
                                        <span className="truncate">{post.contactName || 'Name not provided'}</span>
                                    </p>
                                    <p className="flex items-center">
                                        <FaEnvelope className="mr-2" />
                                        <span className="truncate">{post.email || 'Email not provided'}</span>
                                    </p>
                                </div>
                                <div>
                                    {post.phoneNumber && (
                                        <p className="flex items-center mb-1">
                                            <FaPhone className="mr-2" />
                                            {post.phoneNumber}
                                        </p>
                                    )}
                                    <div className="text-xs text-gray-400">
                                        Posted: {formatDate(post.createdAt)}
                                    </div>
                                </div>
                            </div>

                            {/* Dates */}
                            <div className="flex items-center space-x-4 text-xs text-gray-400">
                                <div className="flex items-center">
                                    <FaCalendar className="mr-1" />
                                    <span>Available: {formatDate(post.availableDate)}</span>
                                </div>
                            </div>
                        </div>

                        {/* Action Button */}
                        <div className="mt-4">
                            <button
                                onClick={() => openSendLeadModal(post)}
                                disabled={!post.email}
                                className={`w-full md:w-auto py-2.5 px-6 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2 ${post.email
                                    ? 'bg-linear-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700 hover:shadow-md'
                                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                    }`}
                            >
                                <FaPaperPlane className="text-sm" />
                                <span>{post.email ? 'Send Lead' : 'No Email'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    // Compact View Component
    const CompactViewCard = ({ post }) => (
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden hover:shadow-md transition-shadow duration-200 hover:border-blue-300">
            <div className="flex">
                {/* Image */}
                <div className="w-20 h-20 shrink-0 bg-gray-200">
                    {post.photos && post.photos.length > 0 ? (
                        <img
                            src={post.photos[0].url}
                            alt={post.postingTitle}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.style.display = 'none';
                                e.target.parentElement.innerHTML = `
                                    <div class="w-full h-full flex items-center justify-center bg-linear-to-r from-gray-100 to-gray-200">
                                        <FaBuilding class="text-lg text-gray-400" />
                                    </div>
                                `;
                            }}
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center bg-linear-to-r from-gray-100 to-gray-200">
                            <FaBuilding className="text-lg text-gray-400" />
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="flex-1 p-3">
                    <div className="flex flex-col h-full">
                        {/* Header */}
                        <div className="flex justify-between items-start mb-2">
                            <div className="flex-1">
                                <h4 className="font-medium text-gray-900 text-sm line-clamp-1 hover:text-blue-600 transition-colors">
                                    {post.postingTitle}
                                </h4>
                                <p className="text-xs text-gray-500 flex items-center">
                                    <FaMapMarkerAlt className="mr-1" />
                                    <span className="line-clamp-1">
                                        {post.state?.city || 'City'}, {post.state?.state || 'State'}
                                    </span>
                                </p>
                            </div>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(post.status)}`}>
                                {post.status?.charAt(0).toUpperCase()}
                            </span>
                        </div>

                        {/* Quick Info */}
                        <div className="flex items-center justify-between text-xs text-gray-600 mb-2">
                            <div className="flex items-center space-x-3">
                                <span>{post.bedrooms || 0} bed</span>
                                <span>{post.bathrooms || 0} bath</span>
                                <span className="font-semibold text-green-600">{formatCurrency(post.monthlyRent)}</span>
                            </div>
                        </div>

                        {/* Bottom Row */}
                        <div className="flex justify-between items-center">
                            <div className="text-xs text-gray-400">
                                {formatDate(post.createdAt)}
                            </div>
                            <button
                                onClick={() => openSendLeadModal(post)}
                                disabled={!post.email}
                                className={`p-2 rounded-lg transition-all duration-200 ${post.email
                                    ? 'bg-linear-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700'
                                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                    }`}
                                title={post.email ? 'Send Lead' : 'No Email Available'}
                            >
                                <FaPaperPlane className="text-xs" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    // Render Posts based on View Mode
    const renderPosts = () => {
        if (viewMode === "grid") {
            return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
                    {rentPosts.map((post) => (
                        <GridViewCard key={post._id} post={post} />
                    ))}
                </div>
            );
        } else if (viewMode === "list") {
            return (
                <div className="space-y-4 mb-8">
                    {rentPosts.map((post) => (
                        <ListViewCard key={post._id} post={post} />
                    ))}
                </div>
            );
        } else if (viewMode === "compact") {
            return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
                    {rentPosts.map((post) => (
                        <CompactViewCard key={post._id} post={post} />
                    ))}
                </div>
            );
        }
    };

    // Loading skeleton component
    const LoadingSkeleton = () => (
        <div className={`${viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" :
            viewMode === "list" ? "space-y-4" :
                "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
            }`}>
            {[...Array(8)].map((_, index) => (
                <div key={index} className={`bg-white rounded-lg shadow-sm border overflow-hidden animate-pulse ${viewMode === "list" ? "flex flex-col md:flex-row" : ""}`}>
                    <div className={`${viewMode === "grid" ? "h-48" :
                        viewMode === "list" ? "md:w-1/3 h-48 md:h-40" :
                            "w-20 h-20"
                        } bg-gray-200`}></div>
                    <div className={`${viewMode === "grid" ? "p-4 space-y-3" :
                        viewMode === "list" ? "md:w-2/3 p-4 space-y-3" :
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

    return (
        <div className="min-h-screen bg-linear-to-r from-gray-50 to-gray-100 p-4 md:p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header with View Mode Toggle and Refresh Button */}
                <div className="mb-8 text-center lg:text-left">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text">
                                Send Leads for Rent Posts
                            </h1>
                            <p className="text-gray-600 mt-2 max-w-2xl">
                                Browse available rental properties and send leads directly to property owners
                            </p>

                            {/* Last Updated Time - Desktop */}
                            {lastUpdated && (
                                <div className="flex items-center mt-2 text-sm text-gray-500">
                                    <FaHistory className="mr-2" />
                                    <span>Last updated: {lastUpdated.toLocaleString()}</span>
                                </div>
                            )}
                        </div>

                        <div className="mt-4 lg:mt-0 flex items-center space-x-4">
                            {/* View Mode Toggle */}
                            <div className="flex items-center space-x-2">
                                <span className="text-sm text-gray-600 hidden sm:block">View:</span>
                                <ViewModeToggle />
                            </div>

                            {/* Refresh Button */}
                            <button
                                onClick={handleRefresh}
                                disabled={refreshing}
                                className="flex items-center space-x-2 px-4 py-2 bg-linear-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 hover:shadow-md transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                            >
                                <FaSync className={`text-sm ${refreshing ? 'animate-spin' : ''}`} />
                                <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
                            </button>
                        </div>
                    </div>

                    {/* Last Updated Time - Mobile */}
                    {lastUpdated && (
                        <div className="lg:hidden flex items-center justify-center mt-3 text-xs text-gray-500">
                            <FaHistory className="mr-1" />
                            <span>Last updated: {lastUpdated.toLocaleTimeString()}</span>
                        </div>
                    )}
                </div>

                {/* Time Filters Section */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                    <div className="flex items-center gap-2 mb-4">
                        <FaClock className="text-blue-500 text-lg" />
                        <h3 className="font-semibold text-gray-900 text-lg">Time Filters</h3>
                    </div>
                    <QuickTimeFilters />

                    {/* Custom Date Range */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Start Date
                            </label>
                            <div className="relative">
                                <input
                                    type="date"
                                    value={filters.startDate}
                                    onChange={(e) => handleDateRangeChange(e.target.value, filters.endDate)}
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                />
                                <FaCalendar className="absolute right-3 top-3 text-gray-400" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                End Date
                            </label>
                            <div className="relative">
                                <input
                                    type="date"
                                    value={filters.endDate}
                                    onChange={(e) => handleDateRangeChange(filters.startDate, e.target.value)}
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                />
                                <FaCalendar className="absolute right-3 top-3 text-gray-400" />
                            </div>
                        </div>
                        <div className="flex items-end">
                            <button
                                onClick={applyFilters}
                                disabled={!filters.startDate && !filters.endDate}
                                className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg transition-all duration-200 ${filters.startDate || filters.endDate
                                    ? 'bg-linear-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white hover:shadow-md'
                                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                    }`}
                            >
                                <FaCalendarAlt />
                                Apply Date Range
                            </button>
                        </div>
                    </div>

                    {/* Active Time Filters Display */}
                    {(filters.timeFilter || filters.startDate || filters.endDate) && (
                        <div className="bg-linear-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4 mt-6">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <FaFilter className="text-blue-500 text-lg shrink-0" />
                                    <div>
                                        <span className="text-sm font-medium text-blue-800">Active Time Filters:</span>
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            {filters.timeFilter && (
                                                <span className="bg-white text-blue-800 px-3 py-1.5 rounded-full text-xs font-medium border border-blue-200 shadow-sm">
                                                    {timeFilterOptions.find(opt => opt.value === filters.timeFilter)?.label}
                                                </span>
                                            )}
                                            {filters.startDate && (
                                                <span className="bg-white text-blue-800 px-3 py-1.5 rounded-full text-xs font-medium border border-blue-200 shadow-sm">
                                                    From: {new Date(filters.startDate).toLocaleDateString()}
                                                </span>
                                            )}
                                            {filters.endDate && (
                                                <span className="bg-white text-blue-800 px-3 py-1.5 rounded-full text-xs font-medium border border-blue-200 shadow-sm">
                                                    To: {new Date(filters.endDate).toLocaleDateString()}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => {
                                        handleTimeFilterChange("");
                                        handleDateRangeChange("", "");
                                    }}
                                    className="text-blue-600 hover:text-blue-800 text-sm font-medium px-4 py-2 bg-white border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors whitespace-nowrap"
                                >
                                    Clear Time Filter
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Main Filters Section */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
                        {/* Search */}
                        <div className="lg:col-span-1">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Search Properties</label>
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Search by title, address, city..."
                                    value={filters.search}
                                    onChange={(e) => handleFilterChange('search', e.target.value)}
                                    className="w-full pl-11 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                />
                                <FaSearch className="absolute left-3.5 top-3.5 text-gray-400" />
                            </div>
                        </div>

                        {/* Status Filter */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                            <select
                                value={filters.status}
                                onChange={(e) => handleFilterChange('status', e.target.value)}
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                            >
                                <option value="all">All Status</option>
                                <option value="approved">Approved</option>
                                <option value="pending">Pending</option>
                                <option value="rejected">Rejected</option>
                                <option value="active">Active</option>
                            </select>
                        </div>

                        {/* City Filter */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                            <input
                                type="text"
                                placeholder="Enter city..."
                                value={filters.city}
                                onChange={(e) => handleFilterChange('city', e.target.value)}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                            />
                        </div>

                        {/* Bedrooms Filter */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Bedrooms</label>
                            <select
                                value={filters.bedrooms}
                                onChange={(e) => handleFilterChange('bedrooms', e.target.value)}
                                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                            >
                                <option value="">All Beds</option>
                                <option value="1">1 Bed</option>
                                <option value="2">2 Beds</option>
                                <option value="3">3 Beds</option>
                                <option value="4">4+ Beds</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
                            <div className="flex gap-3">
                                <input
                                    type="number"
                                    placeholder="Min Price"
                                    value={filters.minPrice}
                                    onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                                    className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                />
                                <input
                                    type="number"
                                    placeholder="Max Price"
                                    value={filters.maxPrice}
                                    onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                                    className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleFilterChange('sortBy', 'createdAt')}
                                    className={`flex-1 px-4 py-2.5 rounded-lg transition-all duration-200 ${filters.sortBy === 'createdAt'
                                        ? 'bg-linear-to-r from-blue-500 to-blue-600 text-white shadow-md'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                >
                                    Newest
                                </button>
                                <button
                                    onClick={() => handleFilterChange('sortBy', 'monthlyRent')}
                                    className={`flex-1 px-4 py-2.5 rounded-lg transition-all duration-200 ${filters.sortBy === 'monthlyRent'
                                        ? 'bg-linear-to-r from-blue-500 to-blue-600 text-white shadow-md'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                >
                                    Price
                                </button>
                            </div>
                        </div>

                        <div className="flex items-end">
                            <button
                                onClick={resetAllFilters}
                                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-linear-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white rounded-lg transition-all duration-200 hover:shadow-md"
                            >
                                <FaTimes className="text-sm" />
                                Reset All Filters
                            </button>
                        </div>
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="bg-linear-to-r from-red-50 to-pink-50 border-l-4 border-red-500 rounded-xl p-6 mb-6">
                        <div className="flex items-start">
                            <FaExclamationCircle className="text-red-500 text-xl mr-3 mt-0.5 shrink-0" />
                            <div>
                                <p className="text-red-800 font-semibold mb-1">Error loading data</p>
                                <p className="text-red-700">{error}</p>
                                <button
                                    onClick={handleRefresh}
                                    disabled={refreshing}
                                    className="mt-3 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors text-sm font-medium disabled:opacity-50 flex items-center"
                                >
                                    <FaSync className={`mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                                    {refreshing ? 'Refreshing...' : 'Try Again'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Rent Posts - Dynamic Layout based on View Mode */}
                {loading ? (
                    <LoadingSkeleton />
                ) : (
                    <>
                        {rentPosts.length === 0 ? (
                            <div className="col-span-full text-center py-16 bg-linear-to-r from-white to-gray-50 rounded-2xl border-2 border-dashed border-gray-300">
                                <FaHome className="mx-auto text-5xl text-gray-400 mb-4" />
                                <h3 className="text-xl font-semibold text-gray-900 mb-2">No properties found</h3>
                                <p className="text-gray-600 max-w-md mx-auto mb-6">
                                    {filters.search ? 'Try adjusting your search criteria or clear filters' : 'No rental properties available at the moment'}
                                </p>
                                <button
                                    onClick={resetAllFilters}
                                    className="px-6 py-2.5 bg-linear-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200"
                                >
                                    Clear All Filters
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className="flex justify-between items-center mb-6">
                                    <div className="text-sm text-gray-600">
                                        Showing <span className="font-semibold">{rentPosts.length}</span> of <span className="font-semibold">{pagination.totalCount}</span> properties
                                    </div>
                                    <div className="text-sm text-gray-600">
                                        Page <span className="font-semibold">{pagination.currentPage}</span> of <span className="font-semibold">{pagination.totalPages}</span>
                                    </div>
                                </div>
                                {renderPosts()}
                            </>
                        )}

                        {/* Pagination */}
                        {pagination.totalPages > 1 && (
                            <div className="bg-white px-6 py-4 border-t border-gray-200 rounded-lg mt-8">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
                                    <div className="text-sm text-gray-700">
                                        Showing <span className="font-semibold">{(filters.page - 1) * filters.limit + 1}</span> to{' '}
                                        <span className="font-semibold">
                                            {Math.min(filters.page * filters.limit, pagination.totalCount)}
                                        </span> of{' '}
                                        <span className="font-semibold">{pagination.totalCount}</span> properties
                                    </div>
                                    <div className="flex space-x-2">
                                        <button
                                            onClick={() => handlePageChange(filters.page - 1)}
                                            disabled={!pagination.hasPrev}
                                            className={`px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-1 ${pagination.hasPrev
                                                ? 'bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-400'
                                                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                                }`}
                                        >
                                            <span>Previous</span>
                                        </button>
                                        <button
                                            onClick={() => handlePageChange(filters.page + 1)}
                                            disabled={!pagination.hasNext}
                                            className={`px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-1 ${pagination.hasNext
                                                ? 'bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-400'
                                                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                                }`}
                                        >
                                            <span>Next</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* Send Lead Modal */}
                {showSendLeadModal && selectedPost && (
                    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
                        <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto transform transition-all duration-300 scale-100">
                            <div className="p-6">
                                {/* Header */}
                                <div className="flex items-center justify-between mb-6">
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900">
                                            Send Lead for Property
                                        </h3>
                                        <p className="text-sm text-gray-600 mt-1">
                                            Contact the property owner directly
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => setShowSendLeadModal(false)}
                                        disabled={sendingEmail}
                                        className="text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
                                    >
                                        <FaTimes className="text-xl" />
                                    </button>
                                </div>

                                {/* Property Info */}
                                <div className="bg-linear-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4 mb-6">
                                    <div className="flex items-start space-x-3">
                                        <div className="shrink-0 w-12 h-12 bg-linear-to-r from-blue-100 to-blue-200 rounded-lg flex items-center justify-center">
                                            <FaHome className="text-blue-600 text-xl" />
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="font-semibold text-gray-900 mb-1">{selectedPost.postingTitle}</h4>
                                            <p className="text-sm text-gray-600 mb-2">
                                                {selectedPost.state?.streetAddress || 'Address not specified'}, {selectedPost.state?.city || ''}, {selectedPost.state?.state || ''}
                                            </p>
                                            <div className="flex items-center space-x-4 text-sm">
                                                <span className="flex items-center text-gray-700">
                                                    <FaDollarSign className="mr-1 text-green-500" />
                                                    {formatCurrency(selectedPost.monthlyRent)}
                                                </span>
                                                <span className="flex items-center text-gray-700">
                                                    <FaBed className="mr-1 text-blue-500" />
                                                    {selectedPost.bedrooms || 0} bed
                                                </span>
                                                <span className="flex items-center text-gray-700">
                                                    <FaBath className="mr-1 text-blue-500" />
                                                    {selectedPost.bathrooms || 0} bath
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Lead Form */}
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Your Name <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                value={leadForm.senderName}
                                                onChange={(e) => handleLeadFormChange('senderName', e.target.value)}
                                                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                                placeholder="Enter your full name"
                                                disabled={sendingEmail}
                                            />
                                            <FaUser className="absolute left-3 top-3 text-gray-400" />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Your Email <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="email"
                                                value={leadForm.senderEmail}
                                                onChange={(e) => handleLeadFormChange('senderEmail', e.target.value)}
                                                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                                placeholder="Enter your email address"
                                                disabled={sendingEmail}
                                            />
                                            <FaEnvelope className="absolute left-3 top-3 text-gray-400" />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Your Phone (Optional)
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="tel"
                                                value={leadForm.senderPhone}
                                                onChange={(e) => handleLeadFormChange('senderPhone', e.target.value)}
                                                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                                placeholder="Enter your phone number"
                                                disabled={sendingEmail}
                                            />
                                            <FaPhone className="absolute left-3 top-3 text-gray-400" />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Message <span className="text-red-500">*</span>
                                        </label>
                                        <textarea
                                            value={leadForm.message}
                                            onChange={(e) => handleLeadFormChange('message', e.target.value)}
                                            rows="5"
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 resize-none"
                                            placeholder="Enter your message to the property owner..."
                                            disabled={sendingEmail}
                                        />
                                    </div>

                                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                                        <p className="text-sm text-yellow-800 flex items-start">
                                            <FaExclamationCircle className="mr-2 mt-0.5 shrink-0" />
                                            This message will be sent to: <span className="font-semibold ml-1">{selectedPost.email}</span>
                                        </p>
                                    </div>
                                </div>

                                {/* Modal Actions */}
                                <div className="flex space-x-3 mt-8">
                                    <button
                                        onClick={() => setShowSendLeadModal(false)}
                                        disabled={sendingEmail}
                                        className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-200 disabled:opacity-50 font-medium"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleSendLead}
                                        disabled={sendingEmail}
                                        className="flex-1 px-4 py-2.5 bg-linear-to-r from-green-500 to-emerald-600 text-white rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all duration-200 disabled:opacity-50 font-medium flex items-center justify-center space-x-2"
                                    >
                                        {sendingEmail ? (
                                            <>
                                                <FaSync className="animate-spin text-sm" />
                                                <span>Sending...</span>
                                            </>
                                        ) : (
                                            <>
                                                <FaPaperPlane className="text-sm" />
                                                <span>Send Lead</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SendLeadForRentPostFromeAdmin;