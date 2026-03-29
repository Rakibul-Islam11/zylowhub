import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    FaCheck,
    FaTimes,
    FaSync,
    FaTrash,
    FaFilter,
    FaHome,
    FaChartBar,
    FaEnvelope,
    FaStar,
    FaRedo,
    FaTh,
    FaList,
    FaThLarge,
    FaEye,
    FaUser,
    FaCalendar,
    FaMapMarkerAlt,
    FaDollarSign,
    FaTag,
    FaCalendarAlt,
    FaCreditCard,
    FaReceipt,
    FaMoneyBillWave,
    FaEyeSlash,
    FaDownload
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const AllSellPost = () => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [editViewModal, setEditViewModal] = useState({
        isOpen: false,
        postId: null,
        currentViews: 0
    });
    const [ratingModal, setRatingModal] = useState({
        isOpen: false,
        postId: null,
        currentRating: 0,
        ratedBy: ''
    });

    // ✅ NEW: Payment Info Modal State
    const [paymentInfoModal, setPaymentInfoModal] = useState({
        isOpen: false,
        paymentData: null
    });

    // ✅ Loading state for individual post actions
    const [actionLoading, setActionLoading] = useState({
        postId: null,
        action: '' // 'approve', 'reject', 'pending', 'delete'
    });

    // ✅ Refresh button loading state
    const [refreshLoading, setRefreshLoading] = useState(false);

    // ✅ View Mode State
    const [viewMode, setViewMode] = useState("grid"); // "grid", "list", "compact"

    // ✅ Selection State
    const [selectedPosts, setSelectedPosts] = useState([]);
    const [isAllSelected, setIsAllSelected] = useState(false);

    const navigate = useNavigate();

    // Filter states - ✅ UPDATED: Payment filter added
    const [filters, setFilters] = useState({
        category: '',
        condition: '',
        brand: '',
        minPrice: '',
        maxPrice: '',
        location: '',
        status: 'active',
        isApprove: '',
        email: '',
        // ✅ NEW: Time filters
        timeFilter: '',
        startDate: '',
        endDate: '',
        // ✅ NEW: Payment filter
        paymentStatus: '' // 'paid', 'free', 'voucher'
    });

    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalPosts: 0,
        hasNext: false,
        hasPrev: false
    });

    const [statistics, setStatistics] = useState({
        totalPosts: 0,
        pendingPosts: 0,
        approvedPosts: 0,
        rejectedPosts: 0,
        activePosts: 0,
        // ✅ NEW: Payment statistics
        paidPosts: 0,
        freePosts: 0,
        voucherPosts: 0
    });

    // ✅ Open payment info modal
    const openPaymentInfoModal = (paymentData) => {
        setPaymentInfoModal({
            isOpen: true,
            paymentData
        });
    };

    // ✅ Close payment info modal
    const closePaymentInfoModal = () => {
        setPaymentInfoModal({
            isOpen: false,
            paymentData: null
        });
    };

    // Fetch all sell posts
    const fetchPosts = async (page = 1) => {
        setLoading(true);
        setError('');
        try {
            // Adjust limit based on view mode
            const adjustedLimit = viewMode === "grid" ? 30 : viewMode === "list" ? 8 : 16;

            const params = new URLSearchParams({
                ...filters,
                page: page.toString(),
                limit: adjustedLimit.toString()
            });

            const response = await axios.get(`https://zilloway-server-with-ver.vercel.app/api/get-all-sell-post-for-admin/get-sell-post?${params}`);

            if (response.data.success) {
                setPosts(response.data.data);
                setPagination(response.data.pagination);
                setStatistics(response.data.statistics || {});
            }
        } catch (err) {
            setError('Failed to fetch posts');
            console.error('Error fetching posts:', err);
        } finally {
            setLoading(false);
        }
    };

    // Fetch statistics
    const fetchStatistics = async () => {
        try {
            const response = await axios.get('https://zilloway-server-with-ver.vercel.app/api/get-all-sell-post-for-admin/sell-posts-stats');
            if (response.data.success) {
                setStatistics(response.data.data);
            }
        } catch (err) {
            console.error('Error fetching statistics:', err);
        }
    };

    useEffect(() => {
        fetchPosts();
        fetchStatistics();
    }, [viewMode]);

    // ✅ Reset selection when posts change
    useEffect(() => {
        setSelectedPosts([]);
        setIsAllSelected(false);
    }, [posts]);

    // ✅ Refresh data function
    const handleRefresh = async () => {
        setRefreshLoading(true);
        try {
            // Fetch both posts and statistics simultaneously
            await Promise.all([
                fetchPosts(pagination.currentPage),
                fetchStatistics()
            ]);
        } catch (err) {
            console.error('Error refreshing data:', err);
        } finally {
            setRefreshLoading(false);
        }
    };

    // ✅ Selection Functions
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
            const allIds = posts.map(post => post._id);
            setSelectedPosts(allIds);
        }
        setIsAllSelected(!isAllSelected);
    };

    const isPostSelected = (postId) => {
        return selectedPosts.includes(postId);
    };

    // ✅ Bulk Actions Functions
    const handleBulkStatusUpdate = async (newStatus) => {
        if (selectedPosts.length === 0) {
            alert('Please select at least one post to update');
            return;
        }

        let adminNotes = '';
        if (newStatus === 'rejected') {
            adminNotes = prompt(`Please provide reason for rejecting ${selectedPosts.length} post(s):`);
            if (adminNotes === null) return;
        }

        try {
            const updatePromises = selectedPosts.map(postId => {
                const post = posts.find(p => p._id === postId);
                return axios.patch(
                    `https://zilloway-server-with-ver.vercel.app/api/get-all-sell-post-for-admin/update-sell-post-approval/${postId}`,
                    {
                        isApprove: newStatus,
                        ...(newStatus === 'rejected' && { adminNotes: adminNotes || 'No reason provided' })
                    }
                ).then(async (response) => {
                    if (response.data.success) {
                        // Send email notification
                        try {
                            await sendApprovalEmail(post, newStatus, adminNotes);
                        } catch (emailError) {
                            console.error("Email sending failed:", emailError);
                        }
                    }
                    return response;
                });
            });

            const results = await Promise.all(updatePromises);
            const successfulUpdates = results.filter(result => result.data.success).length;

            alert(`Successfully updated ${successfulUpdates} out of ${selectedPosts.length} posts to ${newStatus}`);

            // Refresh data
            fetchPosts(pagination.currentPage);
            fetchStatistics();
            setSelectedPosts([]);
            setIsAllSelected(false);

        } catch (err) {
            console.error("Error in bulk status update:", err);
            alert('Failed to update some posts');
        }
    };

    // ✅ Bulk Delete Function
    const handleBulkDelete = async () => {
        if (selectedPosts.length === 0) {
            alert('Please select at least one post to delete');
            return;
        }

        if (!window.confirm(`Are you sure you want to delete ${selectedPosts.length} post(s)?`)) {
            return;
        }

        try {
            const deletePromises = selectedPosts.map(postId =>
                axios.delete(`https://zilloway-server-with-ver.vercel.app/api/get-all-sell-post-for-admin/delete-sell-post/${postId}`)
            );

            const results = await Promise.all(deletePromises);
            const successfulDeletes = results.filter(result => result.data.success).length;

            alert(`Successfully deleted ${successfulDeletes} out of ${selectedPosts.length} posts`);

            // Refresh data
            fetchPosts(pagination.currentPage);
            fetchStatistics();
            setSelectedPosts([]);
            setIsAllSelected(false);

        } catch (err) {
            console.error("Error in bulk delete:", err);
            alert('Failed to delete some posts');
        }
    };

    // ✅ Send approval email notification
    const sendApprovalEmail = async (post, approvalStatus, adminNotes = '') => {
        try {
            const emailResponse = await axios.post('https://zilloway-server-with-ver.vercel.app/api/send-email-for-sell-approve/send-post-approval-email', {
                sellerEmail: post.email,
                sellerName: post.listedBy || 'Seller',
                postTitle: post.productName,
                postId: post._id,
                approvalStatus: approvalStatus,
                adminNotes: adminNotes,
                postUrl: `https://zylowhub.com/sell-product/${post._id}`
            });

            if (emailResponse.data.success) {

                return true;
            }
        } catch (emailError) {
            console.error(`❌ Failed to send ${approvalStatus} email:`, emailError);
            // Don't throw error - email failure shouldn't block status update
            return false;
        }
    };

    // Delete post
    const handleDelete = async (postId) => {
        if (!window.confirm('Are you sure you want to delete this post?')) {
            return;
        }

        // ✅ Set loading state for delete action
        setActionLoading({ postId, action: 'delete' });

        try {
            const response = await axios.delete(`https://zilloway-server-with-ver.vercel.app/api/get-all-sell-post-for-admin/delete-sell-post/${postId}`);

            if (response.data.success) {
                fetchPosts(pagination.currentPage);
                fetchStatistics();
            }
        } catch (err) {
            console.error('Error deleting post:', err);
        } finally {
            // ✅ Clear loading state
            setActionLoading({ postId: null, action: '' });
        }
    };

    // ✅ UPDATED: Update approval status with email notification and loading state
    const handleUpdateApproval = async (postId, isApprove) => {
        let adminNotes = '';

        if (isApprove === 'rejected') {
            adminNotes = prompt('Please provide reason for rejection:');
            if (adminNotes === null) return; // User cancelled
        }

        // ✅ Set loading state for the specific action
        setActionLoading({ postId, action: isApprove });

        try {
            const post = posts.find(p => p._id === postId);
            if (!post) {
                setActionLoading({ postId: null, action: '' });
                return;
            }

            const response = await axios.patch(
                `https://zilloway-server-with-ver.vercel.app/api/get-all-sell-post-for-admin/update-sell-post-approval/${postId}`,
                {
                    isApprove,
                    ...(isApprove === 'rejected' && { adminNotes: adminNotes || 'No reason provided' })
                }
            );

            if (response.data.success) {
                // ✅ Send email notification
                await sendApprovalEmail(post, isApprove, adminNotes);

                fetchPosts(pagination.currentPage);
                fetchStatistics();
            }
        } catch (err) {
            console.error('Error updating approval status:', err);
        } finally {
            // ✅ Clear loading state
            setActionLoading({ postId: null, action: '' });
        }
    };

    // Handle filter changes
    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Apply filters
    const applyFilters = () => {
        fetchPosts(1);
    };

    // Clear filters - ✅ UPDATED: Clear all filters
    const clearFilters = () => {
        setFilters({
            category: '',
            condition: '',
            brand: '',
            minPrice: '',
            maxPrice: '',
            location: '',
            status: 'active',
            isApprove: '',
            email: '',
            timeFilter: '',
            startDate: '',
            endDate: '',
            paymentStatus: ''
        });
        fetchPosts(1);
    };

    // Product details page navigation
    const handleProductClick = (productId) => {
        navigate(`/sell-product/${productId}`);
    };

    // Open edit view modal
    const openEditViewModal = (postId, currentViews) => {
        setEditViewModal({
            isOpen: true,
            postId,
            currentViews
        });
    };

    // Close edit view modal
    const closeEditViewModal = () => {
        setEditViewModal({
            isOpen: false,
            postId: null,
            currentViews: 0
        });
    };

    // Update view count with modal
    const handleUpdateViewCount = async () => {
        const { postId, currentViews } = editViewModal;

        if (!postId) return;

        try {
            const response = await axios.patch(
                `https://zilloway-server-with-ver.vercel.app/api/get-all-sell-post-for-admin/update-view-count/${postId}`,
                { views: currentViews }
            );

            if (response.data.success) {
                fetchPosts(pagination.currentPage);
                closeEditViewModal();
            }
        } catch (err) {
            console.error('Error updating view count:', err);
        }
    };

    // Open rating modal
    const openRatingModal = (postId, currentRating = 0, ratedBy = '') => {
        setRatingModal({
            isOpen: true,
            postId,
            currentRating,
            ratedBy
        });
    };

    // Close rating modal
    const closeRatingModal = () => {
        setRatingModal({
            isOpen: false,
            postId: null,
            currentRating: 0,
            ratedBy: ''
        });
    };

    // Update rating
    const handleUpdateRating = async () => {
        const { postId, currentRating, ratedBy } = ratingModal;

        if (!postId || currentRating < 0 || currentRating > 5) {
            return;
        }

        try {
            const response = await axios.patch(
                `https://zilloway-server-with-ver.vercel.app/api/get-all-sell-post-for-admin/update-rating/${postId}`,
                {
                    rating: currentRating,
                    ratedBy: ratedBy || 'Admin'
                }
            );

            if (response.data.success) {
                fetchPosts(pagination.currentPage);
                closeRatingModal();
            }
        } catch (err) {
            console.error('Error updating rating:', err);
        }
    };

    // Get approval badge color
    const getApprovalBadge = (status) => {
        const colors = {
            approved: "bg-green-100 text-green-800 border border-green-200",
            pending: "bg-yellow-100 text-yellow-800 border border-yellow-200",
            rejected: "bg-red-100 text-red-800 border border-red-200"
        };
        return colors[status] || "bg-gray-100 text-gray-800 border border-gray-200";
    };

    // ✅ Get payment badge color
    const getPaymentBadgeColor = (payment) => {
        if (!payment || !payment.isPaidPost) return '';

        const colors = {
            'Binance': 'bg-yellow-100 text-yellow-800 border border-yellow-200',
            'RED.PAY': 'bg-red-100 text-red-800 border border-red-200',
            'VOUCHER': 'bg-blue-100 text-blue-800 border border-blue-200',
            'default': 'bg-green-100 text-green-800 border border-green-200'
        };
        return colors[payment.paymentMethod] || colors.default;
    };

    // Render star rating
    const renderStarRating = (rating) => {
        return (
            <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((star) => (
                    <FaStar
                        key={star}
                        className={`text-sm ${star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                            }`}
                    />
                ))}
                <span className="ml-1 text-xs text-gray-600">({rating})</span>
            </div>
        );
    };

    // ✅ Check if action is loading for a specific post
    const isActionLoading = (postId, action = '') => {
        return actionLoading.postId === postId &&
            (action === '' || actionLoading.action === action);
    };

    // ✅ Payment Info Modal Component with Screenshot Display
    const PaymentInfoModal = ({ payment, isOpen, onClose }) => {
        if (!isOpen || !payment) return null;

        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-6 w-11/12 max-w-4xl max-h-[90vh] overflow-y-auto">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold">Payment Details</h3>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600 text-xl"
                        >
                            ✕
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Payment Information */}
                        <div className="space-y-4">
                            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                <h4 className="font-medium text-gray-700 mb-3 flex items-center gap-2">
                                    <FaCreditCard className="text-green-600" />
                                    Payment Information
                                </h4>
                                <div className="space-y-3">
                                    <div className="flex justify-between">
                                        <span className="text-sm text-gray-600">Payment Method:</span>
                                        <span className="text-sm font-medium">{payment.paymentMethod}</span>
                                    </div>

                                    {payment.paymentMethod !== 'VOUCHER' ? (
                                        <>
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-600">Transaction ID:</span>
                                                <span className="text-sm font-medium font-mono bg-gray-100 px-2 py-1 rounded">
                                                    {payment.paymentReference}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-600">Amount Paid:</span>
                                                <span className="text-sm font-bold text-green-600">${payment.paidAmount}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-600">Transaction Fee:</span>
                                                <span className="text-sm font-medium text-amber-600">${payment.transactionFee}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-600">Net Amount:</span>
                                                <span className="text-sm font-medium text-blue-600">
                                                    ${(payment.paidAmount - payment.transactionFee).toFixed(2)}
                                                </span>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-600">Voucher Code:</span>
                                            <span className="text-sm font-medium font-mono bg-blue-100 text-blue-800 px-2 py-1 rounded">
                                                {payment.paymentReference}
                                            </span>
                                        </div>
                                    )}

                                    <div className="flex justify-between">
                                        <span className="text-sm text-gray-600">Status:</span>
                                        <span className={`text-sm font-medium px-2 py-1 rounded-full ${payment.paymentStatus === 'completed'
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-yellow-100 text-yellow-800'
                                            }`}>
                                            {payment.paymentStatus}
                                        </span>
                                    </div>

                                    <div className="flex justify-between">
                                        <span className="text-sm text-gray-600">Payment Time:</span>
                                        <span className="text-sm font-medium">
                                            {new Date(payment.paymentTimestamp).toLocaleString()}
                                        </span>
                                    </div>

                                    {payment.isVoucherUsed && (
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-600">Voucher Used:</span>
                                            <span className="text-sm font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">
                                                ✅ Yes
                                            </span>
                                        </div>
                                    )}

                                    <div className="flex justify-between">
                                        <span className="text-sm text-gray-600">Post Type:</span>
                                        <span className="text-sm font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded">
                                            💎 PREMIUM
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {payment.paymentScreenshotUrl && (
                                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                                    <div className="flex items-center justify-between mb-2">
                                        <h5 className="text-sm font-medium text-blue-800 flex items-center gap-2">
                                            <FaDownload />
                                            Screenshot Actions
                                        </h5>
                                    </div>
                                    <div className="space-y-2">
                                        <a
                                            href={payment.paymentScreenshotUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="block w-full text-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium transition-colors"
                                        >
                                            Open Screenshot in New Tab
                                        </a>
                                        <button
                                            onClick={() => {
                                                const link = document.createElement('a');
                                                link.href = payment.paymentScreenshotUrl;
                                                link.download = `payment_screenshot_${payment.paymentReference}.jpg`;
                                                document.body.appendChild(link);
                                                link.click();
                                                document.body.removeChild(link);
                                            }}
                                            className="block w-full text-center px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 text-sm font-medium transition-colors"
                                        >
                                            Download Screenshot
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Screenshot Display */}
                        {payment.paymentScreenshotUrl && (
                            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                <h4 className="font-medium text-gray-700 mb-3 flex items-center gap-2">
                                    <FaEye className="text-blue-600" />
                                    Payment Screenshot
                                </h4>
                                <div className="relative">
                                    <div className="bg-white p-2 rounded-lg border border-gray-300 shadow-sm">
                                        <img
                                            src={payment.paymentScreenshotUrl}

                                            alt="Payment Screenshot"
                                            className="w-full h-auto max-h-80 object-contain rounded-md"
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = "https://via.placeholder.com/400x300?text=Screenshot+Not+Available";
                                                e.target.className = "w-full h-64 object-cover rounded-md bg-gray-200";
                                            }}
                                        />
                                    </div>
                                    <div className="mt-3 text-center">
                                        <p className="text-xs text-gray-500">
                                            Click on the image to view full size
                                        </p>
                                        <p className="text-xs text-gray-400 mt-1">
                                            {payment.paymentScreenshotUrl.split('/').pop()}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="mt-6 pt-4 border-t border-gray-200 flex justify-end gap-3">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 text-gray-600 hover:text-gray-800 text-sm font-medium"
                        >
                            Close
                        </button>
                        {payment.paymentScreenshotUrl && (
                            <a
                                href={payment.paymentScreenshotUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium flex items-center gap-2"
                            >
                                <FaEye />
                                View Full Screenshot
                            </a>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    // ✅ Bulk Actions Component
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
                                Select All ({posts.length})
                            </button>
                            <span className="text-sm text-gray-600">
                                Select all posts to perform bulk actions
                            </span>
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <div className="bg-blue-50 border border-blue-200 rounded-xl md:p-4 mb-6">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
                            {selectedPosts.length} post(s) selected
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

    // ✅ View Mode Toggle Buttons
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

    // ✅ Grid View Component with Payment Data and Screenshot
    const GridViewCard = ({ post }) => (
        <div key={post._id} className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-300 relative group">
            {/* Selection Checkbox */}
            <div className="absolute top-3 left-3 z-10">
                <input
                    type="checkbox"
                    checked={isPostSelected(post._id)}
                    onChange={() => handleSelectPost(post._id)}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                />
            </div>

            {post.images?.[0] && (
                <div className="relative">
                    <img
                        onClick={() => handleProductClick(post._id)}
                        src={post.images[0].url}

                        alt={post.productName}
                        className="w-full h-48 object-cover cursor-pointer group-hover:scale-105 transition-transform duration-300"
                    />

                    {/* Top Right Badges Container */}
                    <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
                        {/* Approval Status Badge */}
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getApprovalBadge(post.isApprove)}`}>
                            {post.isApprove}
                        </span>

                        {/* Payment Badge */}
                        {post.payment?.isPaidPost && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    openPaymentInfoModal(post.payment);
                                }}
                                className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full ${getPaymentBadgeColor(post.payment)} hover:opacity-90 transition-opacity cursor-pointer`}
                                title="Click to view payment details"
                            >
                                {post.payment?.paymentMethod === 'VOUCHER' ? (
                                    <>
                                        <span>🎫 Voucher</span>
                                    </>
                                ) : (
                                    <>
                                        <span>💰 Paid</span>
                                        <span className="text-xs">${post.payment.paidAmount}</span>
                                    </>
                                )}
                            </button>
                        )}
                    </div>

                    {/* Screenshot Preview Button */}
                    {post.payment?.isPaidPost && post.payment.paymentScreenshotUrl && (
                        <div className="absolute bottom-2 left-2">
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    openPaymentInfoModal(post.payment);
                                }}
                                className="bg-white/90 backdrop-blur-sm p-1.5 rounded-full shadow-md hover:shadow-lg transition-shadow group"
                                title="View Payment Screenshot"
                            >
                                <div className="relative">
                                    <img
                                        src={post.payment.paymentScreenshotUrl}

                                        alt="Payment Screenshot Preview"
                                        className="w-8 h-8 rounded-full object-cover border-2 border-green-500"
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = "https://via.placeholder.com/32?text=💰";
                                        }}
                                    />
                                    <div className="absolute inset-0 bg-black/20 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <FaEye className="text-white text-xs" />
                                    </div>
                                </div>
                            </button>
                        </div>
                    )}
                </div>
            )}

            <div className="p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-1">
                    {post.productName}
                </h3>

                {/* Email Display with Payment Info */}
                <div className="flex items-center justify-between text-sm mb-3 p-2 bg-gray-50 rounded-md">
                    <div className="flex items-center">
                        <FaEnvelope className="text-gray-400 mr-2" />
                        <span className="text-gray-600 font-medium">Email:</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-blue-600 font-medium truncate ml-2" title={post.email}>
                            {post.email}
                        </span>
                        {post.payment?.isPaidPost && (
                            <span className="text-green-500 text-xs font-semibold" title="Paid Post">
                                💎
                            </span>
                        )}
                    </div>
                </div>

                <div className="space-y-2 mb-4">
                    {/* Payment Info Section */}
                    {post.payment?.isPaidPost && (
                        <div className="p-2 bg-green-50 border border-green-100 rounded-md mb-2">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                    <FaCreditCard className="text-green-600 text-sm" />
                                    <span className="text-green-700 font-medium text-sm">
                                        {post.payment.paymentMethod === 'VOUCHER' ? 'Voucher Post' : 'Paid Post'}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    {post.payment.paymentScreenshotUrl && (
                                        <button
                                            onClick={() => window.open(post.payment.paymentScreenshotUrl, '_blank')}
                                            className="text-green-600 hover:text-green-800 text-xs flex items-center gap-1"
                                            title="View Screenshot"
                                        >
                                            <FaEye className="text-xs" />
                                        </button>
                                    )}
                                    <button
                                        onClick={() => openPaymentInfoModal(post.payment)}
                                        className="text-green-600 hover:text-green-800 text-xs underline font-medium"
                                    >
                                        Details
                                    </button>
                                </div>
                            </div>
                            {post.payment.paymentMethod !== 'VOUCHER' && (
                                <div className="mt-1 text-xs text-green-600 flex items-center gap-1">
                                    <FaMoneyBillWave className="text-xs" />
                                    <span>${post.payment.paidAmount} • Fee: ${post.payment.transactionFee}</span>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Brand:</span>
                        <span className="text-gray-900 font-medium">{post.brand}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Category:</span>
                        <span className="text-gray-900 font-medium capitalize">{post.category}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Condition:</span>
                        <span className="text-gray-900 font-medium capitalize">{post.condition}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Price:</span>
                        <span className="text-green-600 font-bold">${post.price}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Location:</span>
                        <span className="text-gray-900 font-medium truncate max-w-[150px]" title={post.location?.address}>
                            {post.location?.address}
                        </span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Status:</span>
                        <span className={`font-medium capitalize ${post.status === 'active' ? 'text-green-600' :
                            post.status === 'sold' ? 'text-red-600' : 'text-yellow-600'
                            }`}>
                            {post.status}
                        </span>
                    </div>
                    {/* Rating Display */}
                    <div className="flex justify-between text-sm items-center">
                        <span className="text-gray-600">Rating:</span>
                        <div className="flex items-center gap-2">
                            {renderStarRating(post.rating || 0)}
                            <button
                                onClick={() => openRatingModal(post._id, post.rating || 0, post.ratedBy || '')}
                                className="text-blue-600 hover:text-blue-800 focus:outline-none transition-colors duration-200"
                                title="Edit rating"
                            >
                                <FaSync className="text-xs" />
                            </button>
                        </div>
                    </div>
                    {post.ratedBy && (
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Rated By:</span>
                            <span className="text-gray-900 font-medium">{post.ratedBy}</span>
                        </div>
                    )}
                    {/* View Count with Edit Button */}
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Views:</span>
                        <div className="flex items-center gap-2">
                            <span className="text-gray-900 font-medium">{post.views}</span>
                            <button
                                onClick={() => openEditViewModal(post._id, post.views)}
                                className="text-blue-600 hover:text-blue-800 focus:outline-none transition-colors duration-200"
                                title="Edit view count"
                            >
                                <FaSync className="text-xs" />
                            </button>
                        </div>
                    </div>
                </div>

                <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {post.description}
                </p>

                {/* Approval Actions */}
                <div className="flex gap-2 mb-3">
                    {post.isApprove !== 'approved' && (
                        <button
                            onClick={() => handleUpdateApproval(post._id, 'approved')}
                            disabled={isActionLoading(post._id)}
                            className="flex-1 bg-green-600 text-white py-1 px-3 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 text-xs font-medium flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isActionLoading(post._id, 'approved') ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            ) : (
                                <>
                                    <FaCheck className="mr-1" />
                                    Approve
                                </>
                            )}
                        </button>
                    )}
                    {post.isApprove !== 'rejected' && (
                        <button
                            onClick={() => handleUpdateApproval(post._id, 'rejected')}
                            disabled={isActionLoading(post._id)}
                            className="flex-1 bg-red-600 text-white py-1 px-3 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 text-xs font-medium flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isActionLoading(post._id, 'rejected') ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            ) : (
                                <>
                                    <FaTimes className="mr-1" />
                                    Reject
                                </>
                            )}
                        </button>
                    )}
                    {post.isApprove !== 'pending' && (
                        <button
                            onClick={() => handleUpdateApproval(post._id, 'pending')}
                            disabled={isActionLoading(post._id)}
                            className="flex-1 bg-yellow-600 text-white py-1 px-3 rounded-md hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-500 text-xs font-medium flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isActionLoading(post._id, 'pending') ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            ) : (
                                <>
                                    <FaSync className="mr-1" />
                                    Pending
                                </>
                            )}
                        </button>
                    )}
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={() => handleDelete(post._id)}
                        disabled={isActionLoading(post._id)}
                        className="flex-1 bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 text-sm font-medium flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isActionLoading(post._id, 'delete') ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        ) : (
                            <>
                                <FaTrash className="inline mr-1" />
                                Delete
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );

    // ✅ List View Component with Payment Data
    const ListViewCard = ({ post }) => (
        <div key={post._id} className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-300 relative">
            {/* Selection Checkbox */}
            <div className="absolute top-3 left-3 z-10">
                <input
                    type="checkbox"
                    checked={isPostSelected(post._id)}
                    onChange={() => handleSelectPost(post._id)}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                />
            </div>

            <div className="flex flex-col md:flex-row">
                {/* Image */}
                <div className="md:w-1/3 relative">
                    {post.images?.[0] && (
                        <>
                            <img
                                onClick={() => handleProductClick(post._id)}
                                src={post.images[0].url}

                                alt={post.productName}
                                className="w-full h-48 md:h-full object-cover cursor-pointer hover:scale-105 transition-transform duration-300"
                            />

                            {/* Top Right Badges Container */}
                            <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
                                {/* Approval Status Badge */}
                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getApprovalBadge(post.isApprove)}`}>
                                    {post.isApprove}
                                </span>

                                {/* Payment Badge */}
                                {post.payment?.isPaidPost && (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            openPaymentInfoModal(post.payment);
                                        }}
                                        className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full ${getPaymentBadgeColor(post.payment)} hover:opacity-90 transition-opacity cursor-pointer`}
                                        title="Click to view payment details"
                                    >
                                        {post.payment?.paymentMethod === 'VOUCHER' ? '🎫 Voucher' : '💰 Paid'}
                                    </button>
                                )}
                            </div>

                            {/* Screenshot Preview Button */}
                            {post.payment?.isPaidPost && post.payment.paymentScreenshotUrl && (
                                <div className="absolute bottom-2 left-2">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            openPaymentInfoModal(post.payment);
                                        }}
                                        className="bg-white/90 backdrop-blur-sm p-1.5 rounded-full shadow-md hover:shadow-lg transition-shadow"
                                        title="View Payment Screenshot"
                                    >
                                        <img
                                            src={post.payment.paymentScreenshotUrl}
                                            alt="Payment Screenshot Preview"
                                            className="w-6 h-6 rounded-full object-cover border border-green-500"
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = "https://via.placeholder.com/24?text=💰";
                                            }}
                                        />
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Content */}
                <div className="md:w-2/3 p-4">
                    <div className="flex flex-col h-full">
                        {/* Header with Payment Info */}
                        <div className="flex-1">
                            <div className="flex justify-between items-start mb-3">
                                <div>
                                    <h3 className="text-xl font-semibold text-gray-900 mb-1">
                                        {post.productName}
                                    </h3>
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm text-blue-600 font-medium truncate" title={post.email}>
                                            {post.email}
                                        </span>
                                        {post.payment?.isPaidPost && (
                                            <span className="text-green-500 text-sm" title="Paid Post">
                                                💎
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {post.payment?.isPaidPost && (
                                    <div className="flex flex-col items-end">
                                        <div className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full ${getPaymentBadgeColor(post.payment)}`}>
                                            {post.payment.paymentMethod === 'VOUCHER' ? (
                                                '🎫 Voucher Post'
                                            ) : (
                                                `$${post.payment.paidAmount} Paid`
                                            )}
                                        </div>
                                        <div className="flex gap-2 mt-1">
                                            {post.payment.paymentScreenshotUrl && (
                                                <button
                                                    onClick={() => window.open(post.payment.paymentScreenshotUrl, '_blank')}
                                                    className="text-blue-600 hover:text-blue-800 text-xs underline"
                                                    title="View Screenshot"
                                                >
                                                    <FaEye className="inline mr-1" />
                                                    Screenshot
                                                </button>
                                            )}
                                            <button
                                                onClick={() => openPaymentInfoModal(post.payment)}
                                                className="text-blue-600 hover:text-blue-800 text-xs underline"
                                            >
                                                Details
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Email and Basic Info */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                <div className="space-y-2">
                                    <div className="flex items-center text-sm">
                                        <FaTag className="text-gray-400 mr-2" />
                                        <span className="text-gray-600 capitalize">{post.category}</span>
                                    </div>
                                    <div className="flex items-center text-sm">
                                        <FaUser className="text-gray-400 mr-2" />
                                        <span className="text-gray-600">{post.brand}</span>
                                    </div>
                                    {post.payment?.isPaidPost && (
                                        <div className="flex items-center text-sm">
                                            <FaCreditCard className="text-gray-400 mr-2" />
                                            <span className="text-gray-600">
                                                {post.payment.paymentMethod}
                                                {post.payment.paymentMethod !== 'VOUCHER' && ` ($${post.payment.paidAmount})`}
                                            </span>
                                        </div>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center text-sm">
                                        <FaDollarSign className="text-gray-400 mr-2" />
                                        <span className="text-green-600 font-bold text-lg">${post.price}</span>
                                    </div>
                                    <div className="flex items-center text-sm">
                                        <FaMapMarkerAlt className="text-gray-400 mr-2" />
                                        <span className="text-gray-600 truncate">{post.location?.address}</span>
                                    </div>
                                    <div className="flex items-center text-sm">
                                        <span className={`font-medium capitalize ${post.status === 'active' ? 'text-green-600' :
                                            post.status === 'sold' ? 'text-red-600' : 'text-yellow-600'
                                            }`}>
                                            {post.status}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Description */}
                            <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                                {post.description}
                            </p>

                            {/* Rating and Views */}
                            <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                                <div className="flex items-center space-x-4">
                                    <div className="flex items-center">
                                        {renderStarRating(post.rating || 0)}
                                        <button
                                            onClick={() => openRatingModal(post._id, post.rating || 0, post.ratedBy || '')}
                                            className="text-blue-600 hover:text-blue-800 ml-2"
                                            title="Edit rating"
                                        >
                                            <FaSync className="text-xs" />
                                        </button>
                                    </div>
                                    <div className="flex items-center">
                                        <FaEye className="mr-1" />
                                        <span>{post.views} views</span>
                                        <button
                                            onClick={() => openEditViewModal(post._id, post.views)}
                                            className="text-blue-600 hover:text-blue-800 ml-2"
                                            title="Edit view count"
                                        >
                                            <FaSync className="text-xs" />
                                        </button>
                                    </div>
                                </div>
                                {post.ratedBy && (
                                    <span className="text-gray-400 text-xs">Rated by: {post.ratedBy}</span>
                                )}
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col sm:flex-row gap-2">
                            <div className="flex gap-2 flex-1">
                                {post.isApprove !== 'approved' && (
                                    <button
                                        onClick={() => handleUpdateApproval(post._id, 'approved')}
                                        disabled={isActionLoading(post._id)}
                                        className="flex-1 bg-green-600 text-white py-2 px-3 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm font-medium flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isActionLoading(post._id, 'approved') ? (
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                        ) : (
                                            <>
                                                <FaCheck className="mr-1" />
                                                Approve
                                            </>
                                        )}
                                    </button>
                                )}
                                {post.isApprove !== 'rejected' && (
                                    <button
                                        onClick={() => handleUpdateApproval(post._id, 'rejected')}
                                        disabled={isActionLoading(post._id)}
                                        className="flex-1 bg-red-600 text-white py-2 px-3 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 text-sm font-medium flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isActionLoading(post._id, 'rejected') ? (
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                        ) : (
                                            <>
                                                <FaTimes className="mr-1" />
                                                Reject
                                            </>
                                        )}
                                    </button>
                                )}
                            </div>
                            <button
                                onClick={() => handleDelete(post._id)}
                                disabled={isActionLoading(post._id)}
                                className="bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 text-sm font-medium flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isActionLoading(post._id, 'delete') ? (
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                ) : (
                                    <>
                                        <FaTrash className="inline mr-1" />
                                        Delete
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    // ✅ Compact View Component with Payment Data
    const CompactViewCard = ({ post }) => (
        <div key={post._id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-300 relative">
            {/* Selection Checkbox */}
            <div className="absolute top-2 left-2 z-10">
                <input
                    type="checkbox"
                    checked={isPostSelected(post._id)}
                    onChange={() => handleSelectPost(post._id)}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                />
            </div>

            <div className="flex">
                {/* Image */}
                <div className="w-20 h-20 shrink-0 bg-gray-200 relative">
                    {post.images?.[0] && (
                        <>
                            <img
                                onClick={() => handleProductClick(post._id)}
                                src={post.images[0].url}
                                alt={post.productName}
                                className="w-full h-full object-cover cursor-pointer"
                            />
                            {post.payment?.isPaidPost && (
                                <div className="absolute top-1 right-1">
                                    <span className={`inline-flex items-center justify-center w-5 h-5 text-xs font-semibold rounded-full ${getPaymentBadgeColor(post.payment)}`}>
                                        {post.payment.paymentMethod === 'VOUCHER' ? '🎫' : '💰'}
                                    </span>
                                </div>
                            )}
                            {post.payment?.isPaidPost && post.payment.paymentScreenshotUrl && (
                                <div className="absolute bottom-1 left-1">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            openPaymentInfoModal(post.payment);
                                        }}
                                        className="w-4 h-4 rounded-full bg-white shadow-sm hover:shadow-md transition-shadow"
                                        title="View Screenshot"
                                    >
                                        <FaEye className="text-[8px] text-green-600 mx-auto" />
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Content */}
                <div className="flex-1 p-3">
                    <div className="flex flex-col h-full">
                        {/* Header */}
                        <div className="flex justify-between items-start mb-2">
                            <div className="flex-1">
                                <h4 className="font-medium text-gray-900 text-sm line-clamp-1">
                                    {post.productName}
                                </h4>
                                <div className="flex items-center justify-between">
                                    <p className="text-xs text-gray-500 truncate">{post.email}</p>
                                    {post.payment?.isPaidPost && (
                                        <span className="text-green-500 text-xs ml-1" title="Paid Post">💎</span>
                                    )}
                                </div>
                            </div>
                            <div className="flex flex-col items-end gap-1">
                                <span className={`inline-flex px-2 py-0.5 text-xs font-semibold rounded-full ${getApprovalBadge(post.isApprove)}`}>
                                    {post.isApprove}
                                </span>
                                {post.payment?.isPaidPost && (
                                    <button
                                        onClick={() => openPaymentInfoModal(post.payment)}
                                        className="text-xs text-green-600 hover:text-green-800"
                                        title="Payment Details"
                                    >
                                        💰
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Quick Info with Payment */}
                        <div className="flex items-center justify-between text-xs text-gray-600 mb-2">
                            <div className="flex items-center space-x-3">
                                <span className="capitalize">{post.category}</span>
                                <span className="font-semibold text-green-600">${post.price}</span>
                                {post.payment?.isPaidPost && (
                                    <span className="text-green-500 text-xs">Paid</span>
                                )}
                            </div>
                        </div>

                        {/* Bottom Row */}
                        <div className="flex justify-between items-center">
                            <div className="flex items-center space-x-2 text-xs text-gray-500">
                                <span className="flex items-center">
                                    <FaStar className="mr-1 text-yellow-400" />
                                    {post.rating || 0}
                                </span>
                                <span className="flex items-center">
                                    <FaEye className="mr-1" />
                                    {post.views}
                                </span>
                            </div>
                            <div className="flex space-x-1">
                                <button
                                    onClick={() => handleUpdateApproval(post._id, 'approved')}
                                    disabled={isActionLoading(post._id)}
                                    className="p-1 text-green-600 hover:text-green-800 disabled:opacity-50"
                                    title="Approve"
                                >
                                    <FaCheck className="text-xs" />
                                </button>
                                <button
                                    onClick={() => handleDelete(post._id)}
                                    disabled={isActionLoading(post._id)}
                                    className="p-1 text-red-600 hover:text-red-800 disabled:opacity-50"
                                    title="Delete"
                                >
                                    <FaTrash className="text-xs" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    // ✅ Render Posts based on View Mode
    const renderPosts = () => {
        if (viewMode === "grid") {
            return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-1 mb-8">
                    {posts.map(post => (
                        <GridViewCard key={post._id} post={post} />
                    ))}
                </div>
            );
        } else if (viewMode === "list") {
            return (
                <div className="space-y-4 mb-8">
                    {posts.map(post => (
                        <ListViewCard key={post._id} post={post} />
                    ))}
                </div>
            );
        } else if (viewMode === "compact") {
            return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
                    {posts.map(post => (
                        <CompactViewCard key={post._id} post={post} />
                    ))}
                </div>
            );
        }
    };

    // ✅ Loading Skeleton based on View Mode
    const LoadingSkeleton = () => (
        <div className={`${viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" :
            viewMode === "list" ? "space-y-4" :
                "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
            }`}>
            {[...Array(8)].map((_, index) => (
                <div key={index} className={`bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden animate-pulse ${viewMode === "list" ? "flex flex-col md:flex-row" : ""}`}>
                    <div className={`${viewMode === "grid" ? "h-48" :
                        viewMode === "list" ? "md:w-1/3 h-48" :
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
        <div className="max-w-7xl mx-auto  lg:px-8">
            {/* Header with View Mode Toggle and Refresh Button */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
                <h1 className="text-3xl font-bold text-gray-900">All Sell Posts</h1>

                <div className="flex items-center space-x-4">
                    {/* View Mode Toggle */}
                    <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-600 hidden sm:block">View:</span>
                        <ViewModeToggle />
                    </div>

                    {/* Refresh Button */}
                    <button
                        onClick={handleRefresh}
                        disabled={refreshLoading}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                    >
                        {refreshLoading ? (
                            <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                Refreshing...
                            </>
                        ) : (
                            <>
                                <FaRedo className="mr-2" />
                                Refresh Data
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Statistics Cards with Payment Stats */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-4 mb-8">
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                    <div className="flex items-center">
                        <FaHome className="text-blue-500 text-xl mr-3" />
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{statistics.totalPosts || 0}</p>
                            <p className="text-sm text-gray-500">Total Posts</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                    <div className="flex items-center">
                        <FaCheck className="text-green-500 text-xl mr-3" />
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{statistics.approvedPosts || 0}</p>
                            <p className="text-sm text-gray-500">Approved</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                    <div className="flex items-center">
                        <FaSync className="text-yellow-500 text-xl mr-3" />
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{statistics.pendingPosts || 0}</p>
                            <p className="text-sm text-gray-500">Pending</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                    <div className="flex items-center">
                        <FaTimes className="text-red-500 text-xl mr-3" />
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{statistics.rejectedPosts || 0}</p>
                            <p className="text-sm text-gray-500">Rejected</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                    <div className="flex items-center">
                        <FaChartBar className="text-purple-500 text-xl mr-3" />
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{statistics.activePosts || 0}</p>
                            <p className="text-sm text-gray-500">Active</p>
                        </div>
                    </div>
                </div>
                {/* Payment Statistics */}
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                    <div className="flex items-center">
                        <FaCreditCard className="text-green-500 text-xl mr-3" />
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{statistics.paidPosts || 0}</p>
                            <p className="text-sm text-gray-500">Paid Posts</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                    <div className="flex items-center">
                        <FaMoneyBillWave className="text-blue-500 text-xl mr-3" />
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{statistics.voucherPosts || 0}</p>
                            <p className="text-sm text-gray-500">Voucher Posts</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bulk Actions with Select All Button */}
            <BulkActions />

            {/* Filter Section with Payment Filter */}
            <div className="bg-gray-50 rounded-lg p-6 mb-8 shadow-sm border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Filters</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8 gap-4 mb-4">
                    {/* Time Filter Dropdown */}
                    <select
                        name="timeFilter"
                        value={filters.timeFilter}
                        onChange={handleFilterChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">All Time</option>
                        <option value="today">Today</option>
                        <option value="yesterday">Yesterday</option>
                        <option value="last7days">Last 7 Days</option>
                        <option value="last30days">Last 30 Days</option>
                        <option value="thisMonth">This Month</option>
                        <option value="lastMonth">Last Month</option>
                        <option value="thisYear">This Year</option>
                    </select>

                    {/* Custom Date Range */}
                    <input
                        type="date"
                        name="startDate"
                        value={filters.startDate}
                        onChange={handleFilterChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Start Date"
                    />

                    <input
                        type="date"
                        name="endDate"
                        value={filters.endDate}
                        onChange={handleFilterChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="End Date"
                    />

                    {/* Payment Status Filter */}
                    <select
                        name="paymentStatus"
                        value={filters.paymentStatus}
                        onChange={handleFilterChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">All Payment Types</option>
                        <option value="paid">Paid Posts</option>
                        <option value="free">Free Posts</option>
                        <option value="voucher">Voucher Posts</option>
                    </select>

                    <select
                        name="category"
                        value={filters.category}
                        onChange={handleFilterChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">All Categories</option>
                        <option value="electronics">Electronics</option>
                        <option value="fashion">Fashion</option>
                        <option value="home">Home & Garden</option>
                        <option value="sports">Sports</option>
                        <option value="vehicles">Vehicles</option>
                    </select>

                    <select
                        name="condition"
                        value={filters.condition}
                        onChange={handleFilterChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">All Conditions</option>
                        <option value="new">New</option>
                        <option value="used">Used</option>
                        <option value="refurbished">Refurbished</option>
                    </select>

                    <input
                        type="text"
                        name="brand"
                        placeholder="Brand"
                        value={filters.brand}
                        onChange={handleFilterChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />

                    <input
                        type="number"
                        name="minPrice"
                        placeholder="Min Price"
                        value={filters.minPrice}
                        onChange={handleFilterChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />

                    <input
                        type="number"
                        name="maxPrice"
                        placeholder="Max Price"
                        value={filters.maxPrice}
                        onChange={handleFilterChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />

                    <input
                        type="text"
                        name="location"
                        placeholder="Location"
                        value={filters.location}
                        onChange={handleFilterChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />

                    <select
                        name="status"
                        value={filters.status}
                        onChange={handleFilterChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="active">Active</option>
                        <option value="sold">Sold</option>
                        <option value="inactive">Inactive</option>
                    </select>

                    {/* Approval Status Filter */}
                    <select
                        name="isApprove"
                        value={filters.isApprove}
                        onChange={handleFilterChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">All Approval</option>
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                    </select>

                    {/* Email Filter */}
                    <input
                        type="text"
                        name="email"
                        placeholder="Email"
                        value={filters.email}
                        onChange={handleFilterChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={applyFilters}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                        <FaFilter className="mr-2" />
                        Apply Filters
                    </button>
                    <button
                        onClick={clearFilters}
                        className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                        Clear Filters
                    </button>
                </div>
            </div>

            {/* Loading and Error States */}
            {loading ? (
                <LoadingSkeleton />
            ) : error ? (
                <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
                    <div className="flex">
                        <div className="shrink-0">
                            <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <h3 className="text-sm font-medium text-red-800">{error}</h3>
                        </div>
                    </div>
                </div>
            ) : (
                <>
                    {/* Posts Display - Dynamic based on View Mode */}
                    {posts.length === 0 ? (
                        <div className="text-center py-12">
                            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2M4 13h2m8-6h0m0 0v2m0-2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8h0m0 0v2m0-2a2 2 0 100 4m0-4a2 2 0 110 4z" />
                            </svg>
                            <h3 className="mt-2 text-sm font-medium text-gray-900">No posts found</h3>
                            <p className="mt-1 text-sm text-gray-500">Try adjusting your filters to find what you're looking for.</p>
                        </div>
                    ) : (
                        renderPosts()
                    )}

                    {/* Pagination */}
                    {posts.length > 0 && (
                        <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6 rounded-lg">
                            <div className="flex flex-1 justify-between sm:hidden">
                                <button
                                    onClick={() => fetchPosts(pagination.currentPage - 1)}
                                    disabled={!pagination.hasPrev}
                                    className="relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Previous
                                </button>
                                <button
                                    onClick={() => fetchPosts(pagination.currentPage + 1)}
                                    disabled={!pagination.hasNext}
                                    className="relative ml-3 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Next
                                </button>
                            </div>
                            <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                                <div>
                                    <p className="text-sm text-gray-700">
                                        Showing <span className="font-medium">{(pagination.currentPage - 1) * pagination.totalPosts + 1}</span> to{' '}
                                        <span className="font-medium">
                                            {Math.min(pagination.currentPage * pagination.totalPosts, pagination.totalPosts)}
                                        </span> of{' '}
                                        <span className="font-medium">{pagination.totalPosts}</span> results
                                    </p>
                                </div>
                                <div>
                                    <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm">
                                        <button
                                            onClick={() => fetchPosts(pagination.currentPage - 1)}
                                            disabled={!pagination.hasPrev}
                                            className="relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <span className="sr-only">Previous</span>
                                            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clipRule="evenodd" />
                                            </svg>
                                        </button>

                                        <span className="relative inline-flex items-center px-4 py-2 text-sm font-semibold text-gray-700 ring-1 ring-inset ring-gray-300 focus:outline-offset-0">
                                            Page {pagination.currentPage} of {pagination.totalPages}
                                        </span>

                                        <button
                                            onClick={() => fetchPosts(pagination.currentPage + 1)}
                                            disabled={!pagination.hasNext}
                                            className="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <span className="sr-only">Next</span>
                                            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
                                            </svg>
                                        </button>
                                    </nav>
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* Payment Info Modal */}
            <PaymentInfoModal
                payment={paymentInfoModal.paymentData}
                isOpen={paymentInfoModal.isOpen}
                onClose={closePaymentInfoModal}
            />

            {/* Edit View Count Modal */}
            {editViewModal.isOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-96">
                        <h3 className="text-lg font-semibold mb-4">Edit View Count</h3>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                View Count
                            </label>
                            <input
                                type="number"
                                value={editViewModal.currentViews}
                                onChange={(e) => setEditViewModal(prev => ({
                                    ...prev,
                                    currentViews: parseInt(e.target.value) || 0
                                }))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                min="0"
                            />
                        </div>
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={closeEditViewModal}
                                className="px-4 py-2 text-gray-600 hover:text-gray-800"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleUpdateViewCount}
                                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                            >
                                Update Views
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Rating Modal */}
            {ratingModal.isOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-96">
                        <h3 className="text-lg font-semibold mb-4">Edit Rating</h3>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Rating (0-5)
                            </label>
                            <input
                                type="number"
                                value={ratingModal.currentRating}
                                onChange={(e) => setRatingModal(prev => ({
                                    ...prev,
                                    currentRating: parseFloat(e.target.value) || 0
                                }))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                min="0"
                                max="5"
                                step="0.1"
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Rated By
                            </label>
                            <input
                                type="text"
                                value={ratingModal.ratedBy}
                                onChange={(e) => setRatingModal(prev => ({
                                    ...prev,
                                    ratedBy: e.target.value
                                }))}
                                placeholder="Enter who rated this post"
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={closeRatingModal}
                                className="px-4 py-2 text-gray-600 hover:text-gray-800"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleUpdateRating}
                                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                            >
                                Update Rating
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AllSellPost;