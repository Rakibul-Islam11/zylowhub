// components/AllRentPost.jsx
import { useState, useEffect } from "react";
import {
    FaSearch,
    FaFilter,
    FaSync,
    FaEdit,
    FaTrash,
    FaCheck,
    FaTimes,
    FaCrown,
    FaHome,
    FaMapMarkerAlt,
    FaBed,
    FaBath,
    FaDollarSign,
    FaEye,
    FaHeart,
    FaRegHeart,
    FaRedo,
    FaStar,
    FaTh,
    FaList,
    FaThLarge,
    FaCalendarAlt,
    FaClock,
    FaCreditCard,
    FaReceipt,
    FaImage,
    FaIdCard,
    FaMoneyBillWave,
    FaExternalLinkAlt
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import Swal from 'sweetalert2';

const AllRentPost = () => {
    const [rentPosts, setRentPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [refreshing, setRefreshing] = useState(false);
    const navigate = useNavigate();
    const [filters, setFilters] = useState({
        status: "",
        city: "",
        state: "",
        minPrice: "",
        maxPrice: "",
        bedrooms: "",
        timeFilter: "",
        startDate: "",
        endDate: "",
        paymentStatus: ""
    });
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalPosts: 0,
        hasPrev: false,
        hasNext: false
    });
    const [statistics, setStatistics] = useState({});
    const [viewMode, setViewMode] = useState("grid");
    const [selectedPosts, setSelectedPosts] = useState([]);
    const [isAllSelected, setIsAllSelected] = useState(false);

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

    // Payment status options
    const paymentStatusOptions = [
        { value: "", label: "All Payment Status" },
        { value: "completed", label: "Completed" },
        { value: "pending", label: "Pending" },
        { value: "failed", label: "Failed" },
        { value: "refunded", label: "Refunded" },
        { value: "cancelled", label: "Cancelled" }
    ];

    // Fetch rent posts from API
    const fetchRentPosts = async (page = 1) => {
        try {
            setLoading(true);
            const queryParams = new URLSearchParams({
                page: page,
                limit: viewMode === "grid" ? 30 : viewMode === "list" ? 8 : 16,
                search: searchTerm,
                ...filters
            }).toString();

            const response = await fetch(`https://zilloway-server-with-ver.vercel.app/api/get-all-rent-post-for-admin/rent-posts?${queryParams}`);
            const data = await response.json();

            if (data.success) {
                setRentPosts(data.data.rentPosts || []);
                setPagination(data.data.pagination || {
                    currentPage: 1,
                    totalPages: 1,
                    totalPosts: 0,
                    hasPrev: false,
                    hasNext: false
                });
                setStatistics(data.data.statistics || {});
            } else {
                setError(data.message || "Failed to fetch rent posts");
            }
        } catch (err) {
            console.error("Error fetching rent posts:", err);
            setError("Network error. Please try again.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // Fetch statistics
    const fetchStatistics = async () => {
        try {
            const response = await fetch("https://zilloway-server-with-ver.vercel.app/api/get-all-rent-post-for-admin/rent-posts-stats");
            const data = await response.json();
            if (data.success) {
                setStatistics(data.data || {});
            }
        } catch (err) {
            console.error("Error fetching statistics:", err);
        }
    };

    // Reset selection when posts change
    useEffect(() => {
        setSelectedPosts([]);
        setIsAllSelected(false);
    }, [rentPosts]);

    useEffect(() => {
        fetchRentPosts();
        fetchStatistics();
    }, []);

    // Handle card click to navigate to details
    const handleCardClick = (postId) => {
        navigate(`/rent/${postId}`);
    };

    // Handle refresh button click
    const handleRefresh = async () => {
        setRefreshing(true);
        setError("");

        Swal.fire({
            title: 'Refreshing...',
            text: 'Updating all data',
            icon: 'info',
            showConfirmButton: false,
            allowOutsideClick: false,
            timer: 2000
        });

        try {
            await Promise.all([
                fetchRentPosts(pagination.currentPage),
                fetchStatistics()
            ]);

            Swal.fire({
                title: 'Success!',
                text: 'Data refreshed successfully',
                icon: 'success',
                timer: 1500,
                showConfirmButton: false
            });
        } catch (err) {
            console.error("Error during refresh:", err);
            Swal.fire('Error!', 'Failed to refresh data', 'error');
        }
    };

    // Selection Functions
    const handleSelectPost = (postId) => {
        setSelectedPosts(prev => {
            if (prev.includes(postId)) {
                return prev.filter(id => id !== postId);
            } else {
                return [...prev, postId];
            }
        });
    };

    const handleSelectAll = () => {
        if (isAllSelected) {
            setSelectedPosts([]);
        } else {
            const allIds = rentPosts.map(post => post._id);
            setSelectedPosts(allIds);
        }
        setIsAllSelected(!isAllSelected);
    };

    const isPostSelected = (postId) => {
        return selectedPosts.includes(postId);
    };

    // Bulk Actions Functions
    const handleBulkStatusUpdate = async (newStatus) => {
        if (selectedPosts.length === 0) {
            Swal.fire('Info', 'Please select at least one rent post to update', 'info');
            return;
        }

        let adminNotes = '';
        if (newStatus === 'rejected') {
            const { value: notes } = await Swal.fire({
                title: 'Rejection Reason',
                input: 'textarea',
                inputLabel: `Please provide reason for rejecting ${selectedPosts.length} rent post(s):`,
                inputPlaceholder: 'Enter rejection reason here...',
                showCancelButton: true,
                confirmButtonText: 'Continue',
                cancelButtonText: 'Cancel',
                inputValidator: (value) => {
                    if (!value) {
                        return 'Please provide a reason for rejection!';
                    }
                }
            });

            if (notes === undefined) return;
            adminNotes = notes;
        }

        try {
            const updatePromises = selectedPosts.map(postId => {
                return fetch(`https://zilloway-server-with-ver.vercel.app/api/get-all-rent-post-for-admin/rent-posts/${postId}/status`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        status: newStatus,
                        ...(newStatus === 'rejected' && { adminNotes: adminNotes || 'No reason provided' })
                    })
                }).then(response => response.json());
            });

            const results = await Promise.all(updatePromises);
            const successfulUpdates = results.filter(result => result.success).length;

            Swal.fire({
                title: 'Success!',
                text: `Successfully updated ${successfulUpdates} out of ${selectedPosts.length} rent posts to ${newStatus}`,
                icon: 'success',
                timer: 2000
            });

            // Refresh data
            fetchRentPosts(pagination.currentPage);
            fetchStatistics();
            setSelectedPosts([]);
            setIsAllSelected(false);

        } catch (err) {
            console.error("Error in bulk status update:", err);
            Swal.fire('Error!', 'Failed to update some rent posts', 'error');
        }
    };

    // Bulk Delete Function
    const handleBulkDelete = async () => {
        if (selectedPosts.length === 0) {
            Swal.fire('Info', 'Please select at least one rent post to delete', 'info');
            return;
        }

        const result = await Swal.fire({
            title: 'Are you sure?',
            text: `Do you want to delete ${selectedPosts.length} rent post(s)? This action cannot be undone.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete them!',
            cancelButtonText: 'Cancel'
        });

        if (!result.isConfirmed) {
            return;
        }

        try {
            const deletePromises = selectedPosts.map(postId =>
                fetch(`https://zilloway-server-with-ver.vercel.app/api/get-all-rent-post-for-admin/rent-posts/${postId}`, {
                    method: 'DELETE'
                }).then(response => response.json())
            );

            const results = await Promise.all(deletePromises);
            const successfulDeletes = results.filter(result => result.success).length;

            Swal.fire({
                title: 'Success!',
                text: `Successfully deleted ${successfulDeletes} out of ${selectedPosts.length} rent posts`,
                icon: 'success',
                timer: 2000
            });

            // Refresh data
            fetchRentPosts(pagination.currentPage);
            fetchStatistics();
            setSelectedPosts([]);
            setIsAllSelected(false);

        } catch (err) {
            console.error("Error in bulk delete:", err);
            Swal.fire('Error!', 'Failed to delete some rent posts', 'error');
        }
    };

    // Handle filter change
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    // Apply filters - Reset to page 1 when filters change
    const applyFilters = () => {
        setPagination(prev => ({ ...prev, currentPage: 1 }));
        fetchRentPosts(1);
    };

    // Reset filters
    const resetFilters = () => {
        setSearchTerm("");
        setFilters({
            status: "",
            city: "",
            state: "",
            minPrice: "",
            maxPrice: "",
            bedrooms: "",
            timeFilter: "",
            startDate: "",
            endDate: "",
            paymentStatus: ""
        });
        setPagination(prev => ({ ...prev, currentPage: 1 }));
        fetchRentPosts(1);
    };

    // Handle time filter change
    const handleTimeFilterChange = (value) => {
        setFilters(prev => ({
            ...prev,
            timeFilter: value,
            startDate: "",
            endDate: ""
        }));
    };

    // Handle custom date range change
    const handleDateRangeChange = (startDate, endDate) => {
        setFilters(prev => ({
            ...prev,
            startDate,
            endDate,
            timeFilter: ""
        }));
    };

    // Handle search
    const handleSearch = (e) => {
        e.preventDefault();
        applyFilters();
    };

    // Delete rent post
    const handleDeletePost = async (postId, postTitle) => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: `Do you want to delete "${postTitle}"?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!',
            cancelButtonText: 'Cancel'
        });

        if (result.isConfirmed) {
            try {
                const response = await fetch(`https://zilloway-server-with-ver.vercel.app/api/get-all-rent-post-for-admin/rent-posts/${postId}`, {
                    method: 'DELETE'
                });
                const data = await response.json();

                if (data.success) {
                    Swal.fire('Deleted!', 'Rent post has been deleted.', 'success');
                    fetchRentPosts(pagination.currentPage);
                } else {
                    Swal.fire('Error!', data.message, 'error');
                }
            } catch (err) {
                console.error("Error deleting post:", err);
                Swal.fire('Error!', 'Failed to delete rent post.', 'error');
            }
        }
    };

    // Update post status with email notification
    const handleUpdateStatus = async (postId, status) => {
        try {
            let confirmationMessage = '';
            let confirmationTitle = '';

            if (status === 'rejected') {
                const result = await Swal.fire({
                    title: 'Are you sure?',
                    text: 'Do you want to reject this post? An email will be sent to the user.',
                    icon: 'warning',
                    showCancelButton: true,
                    confirmButtonColor: '#d33',
                    cancelButtonColor: '#3085d6',
                    confirmButtonText: 'Yes, reject it!',
                    cancelButtonText: 'Cancel'
                });

                if (!result.isConfirmed) {
                    return;
                }
                confirmationTitle = 'Reject Post';
                confirmationMessage = 'Do you want to send rejection email to the user?';
            } else if (status === 'approved') {
                confirmationTitle = 'Approve Post';
                confirmationMessage = 'Do you want to send approval email to the user?';
            }

            const finalConfirmation = await Swal.fire({
                title: confirmationTitle,
                text: confirmationMessage,
                icon: 'question',
                showCancelButton: true,
                confirmButtonColor: '#3085d6',
                cancelButtonColor: '#6b7280',
                confirmButtonText: 'Yes, send email',
                cancelButtonText: 'No, just update status'
            });

            const sendEmail = finalConfirmation.isConfirmed;

            // First update the status
            const response = await fetch(`https://zilloway-server-with-ver.vercel.app/api/get-all-rent-post-for-admin/rent-posts/${postId}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ status })
            });

            const data = await response.json();

            if (data.success) {
                let message = '';
                switch (status) {
                    case 'approved':
                        message = 'Post approved successfully!';
                        break;
                    case 'rejected':
                        message = 'Post rejected successfully!';
                        break;
                    case 'pending':
                        message = 'Post status set to pending!';
                        break;
                    default:
                        message = 'Post status updated successfully!';
                }

                // If user wants to send email, trigger email API
                if (sendEmail) {
                    try {
                        const emailResponse = await fetch('https://zilloway-server-with-ver.vercel.app/api/get-all-rent-post-for-admin/send-post-status-email', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({
                                postId: postId,
                                status: status
                            })
                        });

                        const emailData = await emailResponse.json();

                        if (emailData.success) {
                            message += ' Email sent successfully!';
                        } else {
                            message += ' But failed to send email.';
                        }
                    } catch (emailError) {
                        console.error("Error sending email:", emailError);
                        message += ' But failed to send email.';
                    }
                }

                Swal.fire({
                    title: 'Success!',
                    text: message,
                    icon: 'success',
                    confirmButtonText: 'OK'
                });

                fetchRentPosts(pagination.currentPage);
            } else {
                Swal.fire('Error!', data.message, 'error');
            }
        } catch (err) {
            console.error("Error updating status:", err);
            Swal.fire('Error!', 'Failed to update post status.', 'error');
        }
    };

    // Handle manual rating update
    const handleUpdateRating = async (postId, currentRating = 0, currentRatedBy = '') => {
        const { value: formValues } = await Swal.fire({
            title: 'Update Rating',
            html:
                '<input id="swal-input1" class="swal2-input" placeholder="Rating (0-5)" type="number" min="0" max="5" step="0.1" value="' + (currentRating || 0) + '">' +
                '<input id="swal-input2" class="swal2-input" placeholder="Rated By" value="' + (currentRatedBy || '') + '">',
            focusConfirm: false,
            showCancelButton: true,
            preConfirm: () => {
                return {
                    rating: parseFloat(document.getElementById('swal-input1').value) || 0,
                    ratedBy: document.getElementById('swal-input2').value || 'Admin'
                };
            },
            inputValidator: (value) => {
                const rating = parseFloat(document.getElementById('swal-input1').value);
                if (rating < 0 || rating > 5) {
                    return 'Please enter a valid rating between 0 and 5!';
                }
            }
        });

        if (formValues) {
            try {
                const response = await fetch(`https://zilloway-server-with-ver.vercel.app/api/get-all-rent-post-for-admin/rent-posts/${postId}/rating`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        rating: formValues.rating,
                        ratedBy: formValues.ratedBy
                    })
                });

                const data = await response.json();

                if (data.success) {
                    Swal.fire('Success!', 'Rating updated successfully!', 'success');
                    fetchRentPosts(pagination.currentPage);
                } else {
                    Swal.fire('Error!', data.message, 'error');
                }
            } catch (err) {
                console.error("Error updating rating:", err);
                Swal.fire('Error!', 'Failed to update rating.', 'error');
            }
        }
    };

    // Format date
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    // Format currency
    const formatCurrency = (amount) => {
        if (!amount) return '$0.00';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(parseFloat(amount) || 0);
    };

    // Format payment amount
    const formatPaymentAmount = (amount) => {
        if (!amount) return '$0.00';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(parseFloat(amount) || 0);
    };

    // Get status badge color
    const getStatusBadge = (status) => {
        const statusColors = {
            approved: "bg-green-100 text-green-800",
            pending: "bg-yellow-100 text-yellow-800",
            rejected: "bg-red-100 text-red-800"
        };
        return statusColors[status] || "bg-gray-100 text-gray-800";
    };

    // Get payment status badge color
    const getPaymentStatusBadge = (status) => {
        const paymentStatusColors = {
            completed: "bg-green-100 text-green-800",
            pending: "bg-yellow-100 text-yellow-800",
            failed: "bg-red-100 text-red-800",
            refunded: "bg-purple-100 text-purple-800",
            cancelled: "bg-gray-100 text-gray-800"
        };
        return paymentStatusColors[status?.toLowerCase()] || "bg-gray-100 text-gray-800";
    };

    // Get views count - with fallback
    const getViewsCount = (post) => {
        return post.views || post.viewCount || post.totalViews || 0;
    };

    // Get likes count - with fallback
    const getLikesCount = (post) => {
        return post.likes || post.likeCount || post.totalLikes || 0;
    };

    // Get rating count - with fallback
    const getRating = (post) => {
        return post.rating || 0;
    };

    // Get rated by - with fallback
    const getRatedBy = (post) => {
        return post.ratedBy || '';
    };

    // Render star rating
    const renderStarRating = (rating) => {
        return (
            <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((star) => (
                    <FaStar
                        key={star}
                        className={`text-xs ${star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                            }`}
                    />
                ))}
                <span className="ml-1 text-xs text-gray-600">({rating.toFixed(1)})</span>
            </div>
        );
    };

    // Handle manual views update
    const handleUpdateViews = async (postId, currentViews) => {
        const { value: newViews } = await Swal.fire({
            title: 'Update Views',
            input: 'number',
            inputLabel: 'Enter new views count',
            inputValue: currentViews,
            showCancelButton: true,
            inputValidator: (value) => {
                if (!value || value < 0) {
                    return 'Please enter a valid number!';
                }
            }
        });

        if (newViews) {
            try {
                const response = await fetch(`https://zilloway-server-with-ver.vercel.app/api/get-all-rent-post-for-admin/rent-posts/${postId}/views`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ views: parseInt(newViews) })
                });

                const data = await response.json();

                if (data.success) {
                    Swal.fire('Success!', 'Views updated successfully!', 'success');
                    fetchRentPosts(pagination.currentPage);
                } else {
                    Swal.fire('Error!', data.message, 'error');
                }
            } catch (err) {
                console.error("Error updating views:", err);
                Swal.fire('Error!', 'Failed to update views.', 'error');
            }
        }
    };

    // Handle manual likes update
    const handleUpdateLikes = async (postId, currentLikes) => {
        const { value: newLikes } = await Swal.fire({
            title: 'Update Likes',
            input: 'number',
            inputLabel: 'Enter new likes count',
            inputValue: currentLikes,
            showCancelButton: true,
            inputValidator: (value) => {
                if (!value || value < 0) {
                    return 'Please enter a valid number!';
                }
            }
        });

        if (newLikes) {
            try {
                const response = await fetch(`https://zilloway-server-with-ver.vercel.app/api/get-all-rent-post-for-admin/rent-posts/${postId}/likes`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ likes: parseInt(newLikes) })
                });

                const data = await response.json();

                if (data.success) {
                    Swal.fire('Success!', 'Likes updated successfully!', 'success');
                    fetchRentPosts(pagination.currentPage);
                } else {
                    Swal.fire('Error!', data.message, 'error');
                }
            } catch (err) {
                console.error("Error updating likes:", err);
                Swal.fire('Error!', 'Failed to update likes.', 'error');
            }
        }
    };

    // Payment Information Modal
    const showPaymentInfoModal = (post) => {
        if (!post.paymentInfo) {
            Swal.fire({
                title: 'No Payment Info',
                text: 'This post does not have payment information.',
                icon: 'info',
                confirmButtonText: 'OK'
            });
            return;
        }

        const payment = post.paymentInfo;

        Swal.fire({
            title: 'Payment Information',
            html: `
                <div class="text-left space-y-4">
                    <div class="grid grid-cols-2 gap-4">
                        <div class="bg-gray-50 p-3 rounded-lg">
                            <p class="text-sm text-gray-600 mb-1">Payment Method</p>
                            <p class="font-semibold text-lg">${payment.paymentMethod || 'N/A'}</p>
                        </div>
                        <div class="bg-gray-50 p-3 rounded-lg">
                            <p class="text-sm text-gray-600 mb-1">Amount</p>
                            <p class="font-semibold text-lg text-green-600">${formatPaymentAmount(payment.amount)}</p>
                        </div>
                        <div class="bg-gray-50 p-3 rounded-lg">
                            <p class="text-sm text-gray-600 mb-1">Status</p>
                            <span class="inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getPaymentStatusBadge(payment.status)}">
                                ${payment.status?.toUpperCase() || 'N/A'}
                            </span>
                        </div>
                        <div class="bg-gray-50 p-3 rounded-lg">
                            <p class="text-sm text-gray-600 mb-1">Transaction ID</p>
                            <p class="font-semibold text-sm truncate" title="${payment.transactionId || ''}">
                                ${payment.transactionId || 'N/A'}
                            </p>
                        </div>
                    </div>
                    
                    ${payment.paymentScreenshotUrl ? `
                        <div class="mt-4">
                            <p class="text-sm font-medium text-gray-700 mb-2">Payment Screenshot</p>
                            <div class="relative">
                                <img 
                                    src="${payment.paymentScreenshotUrl}" 
                                    alt="Payment Screenshot" 
                                    class="w-full h-64 object-contain rounded-lg border-2 border-gray-200 bg-white p-2"
                                />
                                <a href="${payment.paymentScreenshotUrl}" 
                                   target="_blank" 
                                   rel="noopener noreferrer"
                                   class="absolute top-2 right-2 bg-white text-blue-600 p-2 rounded-full shadow-md hover:bg-blue-50 transition-colors"
                                   title="Open in new tab">
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
                                    </svg>
                                </a>
                            </div>
                            <p class="text-xs text-gray-500 mt-1">Click the icon to view full image</p>
                        </div>
                    ` : ''}
                    
                    ${payment.voucherUsage ? `
                        <div class="mt-4 bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                            <p class="text-sm font-medium text-gray-700 mb-1">Voucher Usage</p>
                            <p class="text-sm text-gray-600">${typeof payment.voucherUsage === 'object' ? JSON.stringify(payment.voucherUsage, null, 2) : payment.voucherUsage}</p>
                        </div>
                    ` : ''}
                    
                    ${payment.paymentRecordId ? `
                        <div class="mt-4 bg-blue-50 p-3 rounded-lg border border-blue-200">
                            <p class="text-sm font-medium text-gray-700 mb-1">Payment Record ID</p>
                            <div class="flex items-center justify-between">
                                <code class="text-sm bg-white px-2 py-1 rounded border">
                                    ${typeof payment.paymentRecordId === 'object' ? payment.paymentRecordId.$oid : payment.paymentRecordId}
                                </code>
                                <button onclick="navigator.clipboard.writeText('${typeof payment.paymentRecordId === 'object' ? payment.paymentRecordId.$oid : payment.paymentRecordId}')" 
                                        class="text-blue-600 hover:text-blue-800 text-sm ml-2"
                                        title="Copy to clipboard">
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/>
                                    </svg>
                                </button>
                            </div>
                        </div>
                    ` : ''}
                    
                    <div class="pt-4 border-t border-gray-200">
                        <p class="text-xs text-gray-500">
                            <strong>Note:</strong> This payment information is associated with the rent post titled "${post.postingTitle}"
                        </p>
                    </div>
                </div>
            `,
            width: 700,
            showCloseButton: true,
            showConfirmButton: false,
            didOpen: () => {
                // Add click handlers for copy buttons
                document.querySelectorAll('[onclick^="navigator.clipboard.writeText"]').forEach(button => {
                    const originalOnClick = button.getAttribute('onclick');
                    button.removeAttribute('onclick');
                    button.addEventListener('click', async () => {
                        try {
                            const text = originalOnClick.match(/navigator\.clipboard\.writeText\('([^']+)'\)/)[1];
                            await navigator.clipboard.writeText(text);
                            const originalHTML = button.innerHTML;
                            button.innerHTML = `
                                <svg class="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                                </svg>
                            `;
                            setTimeout(() => {
                                button.innerHTML = originalHTML;
                            }, 2000);
                        } catch (err) {
                            console.error('Failed to copy:', err);
                        }
                    });
                });
            }
        });
    };

    // Payment Status Update Function
    const handleUpdatePaymentStatus = async (postId, currentStatus) => {
        const { value: newStatus } = await Swal.fire({
            title: 'Update Payment Status',
            input: 'select',
            inputOptions: {
                'pending': 'Pending',
                'completed': 'Completed',
                'failed': 'Failed',
                'refunded': 'Refunded',
                'cancelled': 'Cancelled'
            },
            inputValue: currentStatus || 'pending',
            showCancelButton: true,
            inputValidator: (value) => {
                if (!value) {
                    return 'Please select a status!';
                }
            }
        });

        if (newStatus) {
            try {
                const response = await fetch(`https://zilloway-server-with-ver.vercel.app/api/get-all-rent-post-for-admin/rent-posts/${postId}/payment-status`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        paymentStatus: newStatus,
                        adminNotes: `Payment status changed to ${newStatus}`
                    })
                });

                const data = await response.json();

                if (data.success) {
                    Swal.fire('Success!', 'Payment status updated successfully!', 'success');
                    fetchRentPosts(pagination.currentPage);
                } else {
                    Swal.fire('Error!', data.message, 'error');
                }
            } catch (err) {
                console.error("Error updating payment status:", err);
                Swal.fire('Error!', 'Failed to update payment status.', 'error');
            }
        }
    };

    // Bulk Actions Component
    const BulkActions = () => {
        if (selectedPosts.length === 0) {
            return (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={handleSelectAll}
                                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2"
                            >
                                <FaCheck className="text-xs" />
                                Select All ({rentPosts.length})
                            </button>
                            <span className="text-sm text-gray-600">
                                Select all rent posts to perform bulk actions
                            </span>
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
                            {selectedPosts.length} rent post(s) selected
                        </div>
                        <button
                            onClick={handleSelectAll}
                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                            {isAllSelected ? 'Deselect All' : 'Select All'}
                        </button>
                        <button
                            onClick={() => {
                                setSelectedPosts([]);
                                setIsAllSelected(false);
                            }}
                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                            Clear Selection
                        </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => handleBulkStatusUpdate('approved')}
                            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2"
                        >
                            <FaCheck className="text-xs" />
                            Approve Selected
                        </button>
                        <button
                            onClick={() => handleBulkStatusUpdate('rejected')}
                            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2"
                        >
                            <FaTimes className="text-xs" />
                            Reject Selected
                        </button>
                        <button
                            onClick={handleBulkDelete}
                            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2"
                        >
                            <FaTrash className="text-xs" />
                            Delete Selected
                        </button>
                    </div>
                </div>
            </div>
        );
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

    // Quick Time Filters
    const QuickTimeFilters = () => (
        <div className="flex flex-wrap gap-2 mb-4">
            {timeFilterOptions.map(option => (
                <button
                    key={option.value}
                    onClick={() => {
                        handleTimeFilterChange(option.value);
                        setTimeout(applyFilters, 100);
                    }}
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

    // Grid View Card Component with Checkbox
    const GridViewCard = ({ post }) => (
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden hover:shadow-md transition relative group">
            {/* Selection Checkbox */}
            <div className="absolute top-3 left-3 z-10">
                <input
                    type="checkbox"
                    checked={isPostSelected(post._id)}
                    onChange={() => handleSelectPost(post._id)}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer"
                />
            </div>

            {/* Image */}
            <div className="relative h-48 bg-gray-200">
                {post.photos && post.photos.length > 0 ? (
                    <img
                        onClick={() => handleCardClick(post._id)}
                        src={post.photos[0].url}
                        alt={post.postingTitle}
                        className="w-full h-full object-cover cursor-pointer transition-transform group-hover:scale-105 duration-300"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <FaHome className="text-4xl text-gray-400" />
                    </div>
                )}

                {/* Premium Badge */}
                {post.premiumData?.isPremium && (
                    <div className="absolute top-2 left-2 bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-semibold flex items-center">
                        <FaCrown className="mr-1" />
                        Premium
                    </div>
                )}

                {/* Payment Info Badge */}
                {post.paymentInfo && (
                    <div className="absolute top-2 left-12 bg-blue-500 text-white px-2 py-1 rounded-full text-xs font-semibold flex items-center cursor-pointer hover:bg-blue-600 transition-colors"
                        onClick={(e) => {
                            e.stopPropagation();
                            showPaymentInfoModal(post);
                        }}
                        title="Click to view payment details">
                        <FaCreditCard className="mr-1" />
                        Paid
                    </div>
                )}

                {/* Status Badge */}
                <div className="absolute top-2 right-2">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(post.status)}`}>
                        {post.status}
                    </span>
                </div>

                {/* Payment Status Badge if exists */}
                {post.paymentInfo?.status && (
                    <div className="absolute top-10 right-2">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPaymentStatusBadge(post.paymentInfo.status)}`}>
                            Payment: {post.paymentInfo.status}
                        </span>
                    </div>
                )}

                {/* Views, Likes and Rating Overlay */}
                <div className="absolute bottom-2 left-2 flex gap-2">
                    <div className="bg-black bg-opacity-50 text-white px-2 py-1 rounded-full text-xs flex items-center">
                        <FaEye className="mr-1" />
                        {getViewsCount(post)}
                    </div>
                    <div className="bg-black bg-opacity-50 text-white px-2 py-1 rounded-full text-xs flex items-center">
                        <FaHeart className="mr-1" />
                        {getLikesCount(post)}
                    </div>
                    {getRating(post) > 0 && (
                        <div className="bg-black bg-opacity-50 text-white px-2 py-1 rounded-full text-xs flex items-center">
                            <FaStar className="mr-1" />
                            {getRating(post).toFixed(1)}
                        </div>
                    )}
                </div>
            </div>

            {/* Content */}
            <div className="p-4">
                <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 hover:text-blue-600 cursor-pointer"
                    onClick={() => handleCardClick(post._id)}>
                    {post.postingTitle}
                </h3>

                {/* Location */}
                <div className="flex items-center text-sm text-gray-600 mb-2">
                    <FaMapMarkerAlt className="mr-1 text-xs shrink-0" />
                    <span className="line-clamp-1">
                        {post.state?.city || 'Unknown'}, {post.state?.state || 'Unknown'}
                    </span>
                </div>

                {/* Property Details */}
                <div className="flex items-center justify-between text-sm text-gray-600 mb-3">
                    <div className="flex items-center">
                        <FaBed className="mr-1" />
                        <span>{post.bedrooms || 0} bed</span>
                    </div>
                    <div className="flex items-center">
                        <FaBath className="mr-1" />
                        <span>{post.bathrooms || 0} bath</span>
                    </div>
                    <div className="flex items-center">
                        <FaDollarSign className="mr-1" />
                        <span>{formatCurrency(post.monthlyRent)}</span>
                    </div>
                </div>

                {/* Payment Information Section */}
                {post.paymentInfo && (
                    <div className="mb-3 p-2 bg-blue-50 rounded-lg border border-blue-100">
                        <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center text-xs text-blue-700 font-medium">
                                <FaCreditCard className="mr-1" />
                                Payment Details
                            </div>
                            <button
                                onClick={() => showPaymentInfoModal(post)}
                                className="text-blue-600 hover:text-blue-800 text-xs flex items-center gap-1"
                            >
                                <FaExternalLinkAlt className="text-xs" />
                                View Details
                            </button>
                        </div>
                        <div className="grid grid-cols-2 gap-1 text-xs">
                            <div className="text-gray-600">Method:</div>
                            <div className="font-medium truncate" title={post.paymentInfo.paymentMethod}>
                                {post.paymentInfo.paymentMethod || 'N/A'}
                            </div>
                            <div className="text-gray-600">Amount:</div>
                            <div className="font-medium text-green-600">{formatPaymentAmount(post.paymentInfo.amount)}</div>
                            <div className="text-gray-600">Status:</div>
                            <div className="flex items-center">
                                <span className={`inline-flex px-1.5 py-0.5 text-xs font-semibold rounded-full ${getPaymentStatusBadge(post.paymentInfo.status)}`}>
                                    {post.paymentInfo.status || 'N/A'}
                                </span>
                                {post.paymentInfo.status && (
                                    <button
                                        onClick={() => handleUpdatePaymentStatus(post._id, post.paymentInfo.status)}
                                        className="ml-1 text-blue-600 hover:text-blue-800 transition-colors"
                                        title="Click to update payment status"
                                    >
                                        <FaSync className="text-xs" />
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Rating Display */}
                <div className="flex items-center justify-between text-xs text-gray-600 mb-2">
                    <span>Rating:</span>
                    <div className="flex items-center gap-2">
                        {renderStarRating(getRating(post))}
                        <button
                            onClick={() => handleUpdateRating(post._id, getRating(post), getRatedBy(post))}
                            className="text-blue-600 hover:text-blue-800 transition-colors"
                            title="Click to update rating"
                        >
                            <FaSync className="text-xs" />
                        </button>
                    </div>
                </div>

                {getRatedBy(post) && (
                    <div className="flex justify-between text-xs text-gray-500 mb-2">
                        <span>Rated By:</span>
                        <span className="font-medium">{getRatedBy(post)}</span>
                    </div>
                )}

                {/* Engagement Stats */}
                <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                    <div className="flex items-center space-x-4">
                        <button
                            onClick={() => handleUpdateViews(post._id, getViewsCount(post))}
                            className="flex items-center hover:text-blue-600 transition-colors"
                            title="Click to update views"
                        >
                            <FaEye className="mr-1" />
                            <span>{getViewsCount(post)} views</span>
                        </button>
                        <button
                            onClick={() => handleUpdateLikes(post._id, getLikesCount(post))}
                            className="flex items-center hover:text-red-600 transition-colors"
                            title="Click to update likes"
                        >
                            <FaHeart className="mr-1" />
                            <span>{getLikesCount(post)} likes</span>
                        </button>
                    </div>
                </div>

                {/* Contact Info */}
                <div className="text-xs text-gray-500 mb-3">
                    <p className="truncate"><strong>Contact:</strong> {post.contactName || 'N/A'}</p>
                    <p className="truncate">{post.email || 'N/A'}</p>
                </div>

                {/* Dates */}
                <div className="text-xs text-gray-400 mb-4">
                    <p><strong>Available:</strong> {formatDate(post.availableDate)}</p>
                    <p><strong>Posted:</strong> {formatDate(post.createdAt)}</p>
                </div>

                {/* Actions */}
                <div className="flex justify-between items-center">
                    <div className="flex space-x-2">
                        {/* Show Approve button only if not already approved */}
                        {post.status !== 'approved' && (
                            <button
                                onClick={() => handleUpdateStatus(post._id, 'approved')}
                                className="p-1 text-green-600 hover:text-green-800 transition"
                                title="Approve"
                            >
                                <FaCheck />
                            </button>
                        )}

                        {/* Show Reject button only if not already rejected */}
                        {post.status !== 'rejected' && (
                            <button
                                onClick={() => handleUpdateStatus(post._id, 'rejected')}
                                className="p-1 text-red-600 hover:text-red-800 transition"
                                title="Reject"
                            >
                                <FaTimes />
                            </button>
                        )}

                        {/* Show Pending button only if not already pending */}
                        {post.status !== 'pending' && (
                            <button
                                onClick={() => handleUpdateStatus(post._id, 'pending')}
                                className="p-1 text-yellow-600 hover:text-yellow-800 transition"
                                title="Set Pending"
                            >
                                <FaSync />
                            </button>
                        )}

                        <button
                            className="p-1 text-blue-600 hover:text-blue-800 transition"
                            title="Edit"
                        >
                            <FaEdit />
                        </button>

                        {/* Payment Info Button */}
                        <button
                            onClick={() => showPaymentInfoModal(post)}
                            className="p-1 text-blue-600 hover:text-blue-800 transition"
                            title="Payment Information"
                        >
                            <FaCreditCard />
                        </button>
                    </div>
                    <button
                        onClick={() => handleDeletePost(post._id, post.postingTitle)}
                        className="p-1 text-red-600 hover:text-red-800 transition"
                        title="Delete"
                    >
                        <FaTrash />
                    </button>
                </div>
            </div>
        </div>
    );

    // List View Card Component with Checkbox
    const ListViewCard = ({ post }) => (
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden hover:shadow-md transition relative group">
            {/* Selection Checkbox */}
            <div className="absolute top-3 left-3 z-10">
                <input
                    type="checkbox"
                    checked={isPostSelected(post._id)}
                    onChange={() => handleSelectPost(post._id)}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer"
                />
            </div>

            <div className="flex flex-col md:flex-row">
                {/* Image */}
                <div className="md:w-1/3 relative h-48 md:h-auto bg-gray-200">
                    {post.photos && post.photos.length > 0 ? (
                        <img
                            onClick={() => handleCardClick(post._id)}
                            // src={post.photos[0].url}
                            src={post.photo}
                            alt={post.postingTitle}
                            className="w-full h-full object-cover cursor-pointer transition-transform group-hover:scale-105 duration-300"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center">
                            <FaHome className="text-4xl text-gray-400" />
                        </div>
                    )}

                    {/* Premium Badge */}
                    {post.premiumData?.isPremium && (
                        <div className="absolute top-2 left-2 bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-semibold flex items-center">
                            <FaCrown className="mr-1" />
                            Premium
                        </div>
                    )}

                    {/* Payment Info Badge */}
                    {post.paymentInfo && (
                        <div className="absolute top-2 left-12 bg-blue-500 text-white px-2 py-1 rounded-full text-xs font-semibold flex items-center cursor-pointer hover:bg-blue-600 transition-colors"
                            onClick={(e) => {
                                e.stopPropagation();
                                showPaymentInfoModal(post);
                            }}
                            title="Click to view payment details">
                            <FaCreditCard className="mr-1" />
                            Paid
                        </div>
                    )}

                    {/* Status Badge */}
                    <div className="absolute top-2 right-2">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(post.status)}`}>
                            {post.status}
                        </span>
                    </div>

                    {/* Payment Status Badge if exists */}
                    {post.paymentInfo?.status && (
                        <div className="absolute top-10 right-2">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPaymentStatusBadge(post.paymentInfo.status)}`}>
                                Payment: {post.paymentInfo.status}
                            </span>
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="md:w-2/3 p-4">
                    <div className="flex flex-col h-full">
                        {/* Header */}
                        <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 mb-2 text-lg hover:text-blue-600 cursor-pointer"
                                onClick={() => handleCardClick(post._id)}>
                                {post.postingTitle}
                            </h3>

                            {/* Location */}
                            <div className="flex items-center text-sm text-gray-600 mb-3">
                                <FaMapMarkerAlt className="mr-1 text-xs" />
                                <span>{post.state?.city || 'Unknown'}, {post.state?.state || 'Unknown'}</span>
                            </div>

                            {/* Property Details */}
                            <div className="flex items-center space-x-6 text-sm text-gray-600 mb-3">
                                <div className="flex items-center">
                                    <FaBed className="mr-1" />
                                    <span>{post.bedrooms || 0} bed</span>
                                </div>
                                <div className="flex items-center">
                                    <FaBath className="mr-1" />
                                    <span>{post.bathrooms || 0} bath</span>
                                </div>
                                <div className="flex items-center font-semibold text-green-600">
                                    <FaDollarSign className="mr-1" />
                                    <span>{formatCurrency(post.monthlyRent)}</span>
                                </div>
                            </div>

                            {/* Payment Information */}
                            {post.paymentInfo && (
                                <div className="mb-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center text-sm text-blue-700 font-medium">
                                            <FaCreditCard className="mr-2" />
                                            Payment Information
                                        </div>
                                        <button
                                            onClick={() => showPaymentInfoModal(post)}
                                            className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1"
                                        >
                                            <FaExternalLinkAlt className="text-xs" />
                                            View Full Details
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-3 gap-3 text-xs">
                                        <div>
                                            <p className="text-gray-600 mb-1">Method</p>
                                            <p className="font-medium truncate" title={post.paymentInfo.paymentMethod}>
                                                {post.paymentInfo.paymentMethod || 'N/A'}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600 mb-1">Amount</p>
                                            <p className="font-medium text-green-600">{formatPaymentAmount(post.paymentInfo.amount)}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600 mb-1">Status</p>
                                            <div className="flex items-center">
                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPaymentStatusBadge(post.paymentInfo.status)}`}>
                                                    {post.paymentInfo.status || 'N/A'}
                                                </span>
                                                {post.paymentInfo.status && (
                                                    <button
                                                        onClick={() => handleUpdatePaymentStatus(post._id, post.paymentInfo.status)}
                                                        className="ml-1 text-blue-600 hover:text-blue-800 transition-colors"
                                                        title="Update payment status"
                                                    >
                                                        <FaSync className="text-xs" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    {post.paymentInfo.transactionId && (
                                        <div className="mt-2">
                                            <p className="text-gray-600 text-xs mb-1">Transaction ID</p>
                                            <p className="font-medium text-xs truncate" title={post.paymentInfo.transactionId}>
                                                {post.paymentInfo.transactionId}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Rating and Engagement */}
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center space-x-4">
                                    <div className="flex items-center text-xs text-gray-600">
                                        {renderStarRating(getRating(post))}
                                    </div>
                                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                                        <button
                                            onClick={() => handleUpdateViews(post._id, getViewsCount(post))}
                                            className="flex items-center hover:text-blue-600 transition-colors"
                                        >
                                            <FaEye className="mr-1" />
                                            {getViewsCount(post)} views
                                        </button>
                                        <button
                                            onClick={() => handleUpdateLikes(post._id, getLikesCount(post))}
                                            className="flex items-center hover:text-red-600 transition-colors"
                                        >
                                            <FaHeart className="mr-1" />
                                            {getLikesCount(post)} likes
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Contact and Dates */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-500 mb-3">
                                <div>
                                    <p className="mb-1"><strong>Contact:</strong> {post.contactName || 'N/A'}</p>
                                    <p className="truncate">{post.email || 'N/A'}</p>
                                </div>
                                <div>
                                    <p className="mb-1"><strong>Available:</strong> {formatDate(post.availableDate)}</p>
                                    <p><strong>Posted:</strong> {formatDate(post.createdAt)}</p>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                            <div className="flex space-x-2">
                                {post.status !== 'approved' && (
                                    <button
                                        onClick={() => handleUpdateStatus(post._id, 'approved')}
                                        className="flex items-center space-x-1 px-3 py-1 text-green-600 hover:text-green-800 transition text-sm"
                                    >
                                        <FaCheck />
                                        <span>Approve</span>
                                    </button>
                                )}
                                {post.status !== 'rejected' && (
                                    <button
                                        onClick={() => handleUpdateStatus(post._id, 'rejected')}
                                        className="flex items-center space-x-1 px-3 py-1 text-red-600 hover:text-red-800 transition text-sm"
                                    >
                                        <FaTimes />
                                        <span>Reject</span>
                                    </button>
                                )}
                                {post.status !== 'pending' && (
                                    <button
                                        onClick={() => handleUpdateStatus(post._id, 'pending')}
                                        className="flex items-center space-x-1 px-3 py-1 text-yellow-600 hover:text-yellow-800 transition text-sm"
                                    >
                                        <FaSync />
                                        <span>Pending</span>
                                    </button>
                                )}
                                <button
                                    onClick={() => showPaymentInfoModal(post)}
                                    className="flex items-center space-x-1 px-3 py-1 text-blue-600 hover:text-blue-800 transition text-sm"
                                >
                                    <FaCreditCard />
                                    <span>Payment Info</span>
                                </button>
                            </div>
                            <div className="flex space-x-2">
                                <button
                                    className="p-1 text-blue-600 hover:text-blue-800 transition"
                                    title="Edit"
                                >
                                    <FaEdit />
                                </button>
                                <button
                                    onClick={() => handleDeletePost(post._id, post.postingTitle)}
                                    className="p-1 text-red-600 hover:text-red-800 transition"
                                    title="Delete"
                                >
                                    <FaTrash />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    // Compact View Card Component with Checkbox
    const CompactViewCard = ({ post }) => (
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden hover:shadow-md transition relative group">
            {/* Selection Checkbox */}
            <div className="absolute top-2 left-2 z-10">
                <input
                    type="checkbox"
                    checked={isPostSelected(post._id)}
                    onChange={() => handleSelectPost(post._id)}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer"
                />
            </div>

            <div className="flex">
                {/* Image */}
                <div className="w-24 h-24 shrink-0 bg-gray-200 relative">
                    {post.photos && post.photos.length > 0 ? (
                        <img
                            onClick={() => handleCardClick(post._id)}
                            // src={post.photos[0].url}
                            src={post.photo}
                            alt={post.postingTitle}
                            className="w-full h-full object-cover cursor-pointer transition-transform group-hover:scale-105 duration-300"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center">
                            <FaHome className="text-xl text-gray-400" />
                        </div>
                    )}

                    {/* Payment Indicator */}
                    {post.paymentInfo && (
                        <div className="absolute bottom-1 right-1 bg-blue-500 text-white p-1 rounded-full text-xs cursor-pointer hover:bg-blue-600"
                            onClick={(e) => {
                                e.stopPropagation();
                                showPaymentInfoModal(post);
                            }}
                            title="Has payment info">
                            <FaCreditCard />
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="flex-1 p-3">
                    <div className="flex flex-col h-full">
                        {/* Header */}
                        <div className="flex justify-between items-start mb-1">
                            <h3 className="font-semibold text-gray-900 text-sm line-clamp-1 flex-1 mr-2 hover:text-blue-600 cursor-pointer"
                                onClick={() => handleCardClick(post._id)}>
                                {post.postingTitle}
                            </h3>
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(post.status)}`}>
                                {post.status}
                            </span>
                        </div>

                        {/* Quick Info */}
                        <div className="flex items-center text-xs text-gray-600 mb-1">
                            <FaMapMarkerAlt className="mr-1 shrink-0" />
                            <span className="line-clamp-1">
                                {post.state?.city || 'Unknown'}, {post.state?.state || 'Unknown'}
                            </span>
                        </div>

                        <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                            <div className="flex items-center space-x-3">
                                <span>{post.bedrooms || 0} bed</span>
                                <span>{post.bathrooms || 0} bath</span>
                                <span className="font-semibold text-green-600">{formatCurrency(post.monthlyRent)}</span>
                            </div>
                        </div>

                        {/* Payment Info (if exists) */}
                        {post.paymentInfo && (
                            <div className="flex items-center text-xs text-blue-600 mb-1">
                                <FaCreditCard className="mr-1 shrink-0" />
                                <span className="truncate" title={`${post.paymentInfo.paymentMethod} - ${formatPaymentAmount(post.paymentInfo.amount)}`}>
                                    {post.paymentInfo.paymentMethod} - {formatPaymentAmount(post.paymentInfo.amount)}
                                </span>
                            </div>
                        )}

                        {/* Bottom Row */}
                        <div className="flex justify-between items-center mt-auto">
                            <div className="flex items-center space-x-3 text-xs text-gray-500">
                                <span className="flex items-center">
                                    <FaEye className="mr-1" />
                                    {getViewsCount(post)}
                                </span>
                                <span className="flex items-center">
                                    <FaHeart className="mr-1" />
                                    {getLikesCount(post)}
                                </span>
                                {getRating(post) > 0 && (
                                    <span className="flex items-center">
                                        <FaStar className="mr-1 text-yellow-400" />
                                        {getRating(post).toFixed(1)}
                                    </span>
                                )}
                            </div>

                            {/* Quick Actions */}
                            <div className="flex space-x-1">
                                {/* Payment Info Button */}
                                <button
                                    onClick={() => showPaymentInfoModal(post)}
                                    className="p-1 text-blue-600 hover:text-blue-800 transition text-xs"
                                    title="Payment Info"
                                >
                                    <FaCreditCard />
                                </button>
                                {post.status !== 'approved' && (
                                    <button
                                        onClick={() => handleUpdateStatus(post._id, 'approved')}
                                        className="p-1 text-green-600 hover:text-green-800 transition text-xs"
                                        title="Approve"
                                    >
                                        <FaCheck />
                                    </button>
                                )}
                                <button
                                    onClick={() => handleDeletePost(post._id, post.postingTitle)}
                                    className="p-1 text-red-600 hover:text-red-800 transition text-xs"
                                    title="Delete"
                                >
                                    <FaTrash />
                                </button>
                            </div>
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
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {rentPosts.map((post) => (
                        <GridViewCard key={post._id} post={post} />
                    ))}
                </div>
            );
        } else if (viewMode === "list") {
            return (
                <div className="space-y-4">
                    {rentPosts.map((post) => (
                        <ListViewCard key={post._id} post={post} />
                    ))}
                </div>
            );
        } else if (viewMode === "compact") {
            return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {rentPosts.map((post) => (
                        <CompactViewCard key={post._id} post={post} />
                    ))}
                </div>
            );
        }
    };

    if (loading && rentPosts.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <FaSync className="animate-spin text-4xl text-blue-500 mx-auto mb-4" />
                    <p className="text-gray-600">Loading rent posts...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header with Refresh Button and View Mode Toggle */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 md:mb-8 gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">All Rent Posts</h1>
                        <p className="text-gray-600 text-sm md:text-base">Manage and view all rental property listings</p>
                    </div>

                    <div className="flex items-center space-x-3 md:space-x-4">
                        {/* View Mode Toggle */}
                        <div className="flex items-center space-x-2">
                            <span className="text-sm text-gray-600 hidden sm:block">View:</span>
                            <ViewModeToggle />
                        </div>

                        {/* Refresh Button */}
                        <button
                            onClick={handleRefresh}
                            disabled={refreshing}
                            className={`flex items-center space-x-2 px-3 md:px-4 py-2 rounded-lg transition-all duration-200 ${refreshing
                                ? 'bg-gray-400 cursor-not-allowed'
                                : 'bg-blue-500 hover:bg-blue-600 shadow-md hover:shadow-lg'
                                } text-white font-medium text-sm md:text-base`}
                        >
                            <FaRedo className={`${refreshing ? 'animate-spin' : ''}`} />
                            <span className="hidden sm:inline">{refreshing ? 'Refreshing...' : 'Refresh Data'}</span>
                            <span className="sm:hidden">{refreshing ? '...' : 'Refresh'}</span>
                        </button>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 md:gap-4 mb-6 md:mb-8">
                    <div className="bg-white p-3 md:p-4 rounded-lg shadow-sm border">
                        <div className="flex items-center">
                            <FaHome className="text-blue-500 text-lg md:text-xl mr-2 md:mr-3" />
                            <div>
                                <p className="text-xl md:text-2xl font-bold text-gray-900">{statistics.totalPosts || 0}</p>
                                <p className="text-xs md:text-sm text-gray-500">Total Posts</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-3 md:p-4 rounded-lg shadow-sm border">
                        <div className="flex items-center">
                            <FaCheck className="text-green-500 text-lg md:text-xl mr-2 md:mr-3" />
                            <div>
                                <p className="text-xl md:text-2xl font-bold text-gray-900">{statistics.activePosts || 0}</p>
                                <p className="text-xs md:text-sm text-gray-500">Active Posts</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-3 md:p-4 rounded-lg shadow-sm border">
                        <div className="flex items-center">
                            <FaSync className="text-yellow-500 text-lg md:text-xl mr-2 md:mr-3" />
                            <div>
                                <p className="text-xl md:text-2xl font-bold text-gray-900">{statistics.pendingPosts || 0}</p>
                                <p className="text-xs md:text-sm text-gray-500">Pending</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-3 md:p-4 rounded-lg shadow-sm border">
                        <div className="flex items-center">
                            <FaCrown className="text-purple-500 text-lg md:text-xl mr-2 md:mr-3" />
                            <div>
                                <p className="text-xl md:text-2xl font-bold text-gray-900">{statistics.premiumPosts || 0}</p>
                                <p className="text-xs md:text-sm text-gray-500">Premium</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-3 md:p-4 rounded-lg shadow-sm border hidden lg:block">
                        <div className="flex items-center">
                            <FaEye className="text-indigo-500 text-lg md:text-xl mr-2 md:mr-3" />
                            <div>
                                <p className="text-xl md:text-2xl font-bold text-gray-900">{statistics.totalViews || 0}</p>
                                <p className="text-xs md:text-sm text-gray-500">Total Views</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-3 md:p-4 rounded-lg shadow-sm border hidden lg:block">
                        <div className="flex items-center">
                            <FaHeart className="text-red-500 text-lg md:text-xl mr-2 md:mr-3" />
                            <div>
                                <p className="text-xl md:text-2xl font-bold text-gray-900">{statistics.totalLikes || 0}</p>
                                <p className="text-xs md:text-sm text-gray-500">Total Likes</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-3 md:p-4 rounded-lg shadow-sm border hidden lg:block">
                        <div className="flex items-center">
                            <FaStar className="text-yellow-500 text-lg md:text-xl mr-2 md:mr-3" />
                            <div>
                                <p className="text-xl md:text-2xl font-bold text-gray-900">{(statistics.averageRating || 0).toFixed(1)}</p>
                                <p className="text-xs md:text-sm text-gray-500">Avg Rating</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Time Filters Section */}
                <div className="bg-white p-4 md:p-6 rounded-lg shadow-sm border mb-4 md:mb-6">
                    <div className="flex items-center gap-2 mb-3">
                        <FaClock className="text-blue-500" />
                        <h3 className="font-semibold text-gray-900 text-sm md:text-base">Time Filters</h3>
                    </div>
                    <QuickTimeFilters />

                    {/* Custom Date Range */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Start Date
                            </label>
                            <input
                                type="date"
                                value={filters.startDate}
                                onChange={(e) => handleDateRangeChange(e.target.value, filters.endDate)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm md:text-base"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                End Date
                            </label>
                            <input
                                type="date"
                                value={filters.endDate}
                                onChange={(e) => handleDateRangeChange(filters.startDate, e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm md:text-base"
                            />
                        </div>
                        <div className="flex items-end">
                            <button
                                onClick={applyFilters}
                                disabled={!filters.startDate && !filters.endDate}
                                className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition-colors ${filters.startDate || filters.endDate
                                    ? 'bg-green-500 hover:bg-green-600 text-white'
                                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                    } text-sm md:text-base`}
                            >
                                <FaCalendarAlt />
                                <span className="hidden sm:inline">Apply Date Range</span>
                                <span className="sm:hidden">Apply</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Bulk Actions */}
                <BulkActions />

                {/* Search and Filters Section */}
                <div className="bg-white p-4 md:p-6 rounded-lg shadow-sm border mb-4 md:mb-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-4">
                        {/* Search Input */}
                        <div className="lg:col-span-2">
                            <form onSubmit={handleSearch} className="flex gap-2">
                                <div className="flex-1 relative">
                                    <input
                                        type="text"
                                        placeholder="Search by title, location, contact..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm md:text-base"
                                    />
                                    <FaSearch className="absolute left-3 top-3 text-gray-400" />
                                </div>
                                <button
                                    type="submit"
                                    className="px-3 md:px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm md:text-base"
                                >
                                    Search
                                </button>
                            </form>
                        </div>

                        {/* Status Filter */}
                        <div>
                            <select
                                value={filters.status}
                                onChange={(e) => handleFilterChange('status', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm md:text-base"
                            >
                                <option value="">All Status</option>
                                <option value="approved">Approved</option>
                                <option value="pending">Pending</option>
                                <option value="rejected">Rejected</option>
                            </select>
                        </div>

                        {/* City Filter */}
                        <div>
                            <input
                                type="text"
                                placeholder="Filter by city..."
                                value={filters.city}
                                onChange={(e) => handleFilterChange('city', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm md:text-base"
                            />
                        </div>
                    </div>

                    {/* Advanced Filters */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4 mb-4">
                        {/* State Filter */}
                        <div>
                            <input
                                type="text"
                                placeholder="Filter by state..."
                                value={filters.state}
                                onChange={(e) => handleFilterChange('state', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm md:text-base"
                            />
                        </div>

                        {/* Min Price */}
                        <div>
                            <input
                                type="number"
                                placeholder="Min Price"
                                value={filters.minPrice}
                                onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm md:text-base"
                            />
                        </div>

                        {/* Max Price */}
                        <div>
                            <input
                                type="number"
                                placeholder="Max Price"
                                value={filters.maxPrice}
                                onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm md:text-base"
                            />
                        </div>

                        {/* Bedrooms Filter */}
                        <div>
                            <select
                                value={filters.bedrooms}
                                onChange={(e) => handleFilterChange('bedrooms', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm md:text-base"
                            >
                                <option value="">All Bedrooms</option>
                                <option value="1">1 Bedroom</option>
                                <option value="2">2 Bedrooms</option>
                                <option value="3">3 Bedrooms</option>
                                <option value="4">4+ Bedrooms</option>
                            </select>
                        </div>

                        {/* Payment Status Filter */}
                        <div>
                            <select
                                value={filters.paymentStatus}
                                onChange={(e) => handleFilterChange('paymentStatus', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm md:text-base"
                            >
                                {paymentStatusOptions.map(option => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Filter Actions */}
                    <div className="grid grid-cols-2 gap-2">
                        <button
                            onClick={applyFilters}
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm md:text-base"
                        >
                            <FaFilter />
                            Apply Filters
                        </button>
                        <button
                            onClick={resetFilters}
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm md:text-base"
                        >
                            <FaSync />
                            Reset All
                        </button>
                    </div>

                    {/* Active Filters Display */}
                    {(filters.timeFilter || filters.startDate || filters.endDate) && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-4">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                    <FaFilter className="text-blue-500 shrink-0" />
                                    <span className="text-sm font-medium text-blue-800">Active Time Filters:</span>
                                    {filters.timeFilter && (
                                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                                            {timeFilterOptions.find(opt => opt.value === filters.timeFilter)?.label}
                                        </span>
                                    )}
                                    {filters.startDate && (
                                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                                            From: {new Date(filters.startDate).toLocaleDateString()}
                                        </span>
                                    )}
                                    {filters.endDate && (
                                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                                            To: {new Date(filters.endDate).toLocaleDateString()}
                                        </span>
                                    )}
                                </div>
                                <button
                                    onClick={() => {
                                        handleTimeFilterChange("");
                                        handleDateRangeChange("", "");
                                    }}
                                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                >
                                    Clear Time Filter
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Error Message */}
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 md:mb-6">
                        {error}
                    </div>
                )}

                {/* Rent Posts - Dynamic Layout based on View Mode */}
                {renderPosts()}

                {/* Empty State */}
                {rentPosts.length === 0 && !loading && (
                    <div className="text-center py-8 md:py-12">
                        <FaHome className="mx-auto text-4xl text-gray-400 mb-4" />
                        <p className="text-gray-500 text-lg mb-2">No rent posts found</p>
                        <p className="text-gray-400">Try adjusting your search or filters</p>
                    </div>
                )}

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                    <div className="bg-white px-4 md:px-6 py-3 md:py-4 border-t border-gray-200 mt-4 md:mt-6 rounded-lg">
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div className="text-sm text-gray-700">
                                Showing page {pagination.currentPage} of {pagination.totalPages} •{" "}
                                {pagination.totalPosts} total posts
                            </div>
                            <div className="flex space-x-2">
                                <button
                                    onClick={() => fetchRentPosts(pagination.currentPage - 1)}
                                    disabled={!pagination.hasPrev}
                                    className={`px-3 py-1 rounded border ${pagination.hasPrev
                                        ? "bg-white text-gray-700 hover:bg-gray-50"
                                        : "bg-gray-100 text-gray-400 cursor-not-allowed"
                                        } text-sm`}
                                >
                                    Previous
                                </button>
                                <button
                                    onClick={() => fetchRentPosts(pagination.currentPage + 1)}
                                    disabled={!pagination.hasNext}
                                    className={`px-3 py-1 rounded border ${pagination.hasNext
                                        ? "bg-white text-gray-700 hover:bg-gray-50"
                                        : "bg-gray-100 text-gray-400 cursor-not-allowed"
                                        } text-sm`}
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Loading for pagination */}
                {loading && rentPosts.length > 0 && (
                    <div className="text-center py-4">
                        <FaSync className="animate-spin text-blue-500 mx-auto" />
                    </div>
                )}
            </div>
        </div>
    );
};

export default AllRentPost;