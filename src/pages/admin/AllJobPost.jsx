import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
    FaSearch,
    FaFilter,
    FaSync,
    FaEdit,
    FaTrash,
    FaCheck,
    FaTimes,
    FaBriefcase,
    FaDollarSign,
    FaEye,
    FaUsers,
    FaCalendarAlt,
    FaEnvelope,
    FaTh,
    FaList,
    FaThLarge,
    FaClock,
    FaHistory
} from 'react-icons/fa';
import Swal from 'sweetalert2';

const AllJobPost = () => {
    const [jobPosts, setJobPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false); // রিফ্রেশিং স্টেট
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [filters, setFilters] = useState({
        status: "",
        jobTitle: "",
        email: "",
        minSalary: "",
        maxSalary: "",
        startDate: "",
        endDate: "",
        dateFilterType: "createdAt"
    });
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalPosts: 0,
        hasNext: false,
        hasPrev: false
    });
    const [statistics, setStatistics] = useState({});
    const [editingPost, setEditingPost] = useState(null);
    const [editForm, setEditForm] = useState({
        jobTitle: "",
        jobDescription: "",
        jobRequirements: "",
        salaryRange: { min: "", max: "", currency: "USD" }
    });
    const [lastUpdated, setLastUpdated] = useState(null); // শেষ আপডেটের সময়

    // View Mode State
    const [viewMode, setViewMode] = useState("grid");

    // Selection State
    const [selectedPosts, setSelectedPosts] = useState([]);
    const [isAllSelected, setIsAllSelected] = useState(false);

    // রিফ্রেশ ফাংশন
    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        try {
            // সব ডাটা রিফ্রেশ করুন (ক্যাশ বাইপাসের জন্য টাইমস্ট্যাম্প সহ)
            await fetchJobPosts(pagination.currentPage, true); // true = রিফ্রেশ মোড
            await fetchStatistics(true); // রিফ্রেশ স্ট্যাটিস্টিক্স

            // সফল মেসেজ দেখান (টোস্ট হিসেবে)
            Swal.fire({
                icon: 'success',
                title: 'Refreshed!',
                text: 'Job posts have been refreshed successfully.',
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
                text: 'Failed to refresh job posts. Please try again.',
                confirmButtonText: 'OK',
                confirmButtonColor: '#EF4444'
            });
        } finally {
            setRefreshing(false);
        }
    }, [pagination.currentPage]);

    // Fetch job posts from API (আপডেটেড)
    const fetchJobPosts = async (page = 1, isRefreshing = false) => {
        if (!isRefreshing) {
            setLoading(true);
        }

        try {
            const adjustedLimit = viewMode === "grid" ? 30 : viewMode === "list" ? 8 : 16;

            const queryParams = new URLSearchParams({
                page: page,
                limit: adjustedLimit,
                search: searchTerm,
                ...filters
            });

            // রিফ্রেশের সময় ক্যাশ বাইপাস করতে টাইমস্ট্যাম্প যোগ করুন
            if (isRefreshing) {
                queryParams.append('_t', Date.now());
            }

            const response = await axios.get(`https://zilloway-server-with-ver.vercel.app/api/get-all-job-post-for-admin/get-job-post?${queryParams.toString()}`);

            if (response.data.success) {
                setJobPosts(response.data.data.jobPosts);
                setPagination(response.data.data.pagination);
                setStatistics(response.data.data.statistics);

                // রিফ্রেশ হলে লাস্ট আপডেট টাইম সেট করুন
                if (isRefreshing) {
                    setLastUpdated(new Date());
                }
            } else {
                setError(response.data.message || "Failed to fetch job posts");

                // রিফ্রেশের সময় এরর দেখান
                if (isRefreshing) {
                    Swal.fire({
                        icon: 'error',
                        title: 'Error!',
                        text: response.data.message || "Failed to fetch job posts",
                        confirmButtonText: 'OK'
                    });
                }
            }
        } catch (err) {
            console.error("Error fetching job posts:", err);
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
            let url = "https://zilloway-server-with-ver.vercel.app/api/get-all-job-post-for-admin/job-posts-stats";

            // রিফ্রেশের সময় ক্যাশ বাইপাস করতে টাইমস্ট্যাম্প যোগ করুন
            if (isRefreshing) {
                url += `?_t=${Date.now()}`;
            }

            const response = await axios.get(url);
            if (response.data.success) {
                setStatistics(response.data.data);
            }
        } catch (err) {
            console.error("Error fetching statistics:", err);
        }
    };

    useEffect(() => {
        fetchJobPosts();
        fetchStatistics();
    }, [viewMode]);

    // Reset selection when posts change
    useEffect(() => {
        setSelectedPosts([]);
        setIsAllSelected(false);
    }, [jobPosts]);

    // Apply filters when date filters change
    useEffect(() => {
        if (filters.startDate || filters.endDate) {
            const timer = setTimeout(() => {
                fetchJobPosts(1);
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [filters.startDate, filters.endDate, filters.dateFilterType]);

    // Handle search
    const handleSearch = (e) => {
        e.preventDefault();
        fetchJobPosts(1);
    };

    // Handle filter change
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    // Apply filters
    const applyFilters = () => {
        fetchJobPosts(1);
    };

    // Reset filters
    const resetFilters = () => {
        setSearchTerm("");
        setFilters({
            status: "",
            jobTitle: "",
            email: "",
            minSalary: "",
            maxSalary: "",
            startDate: "",
            endDate: "",
            dateFilterType: "createdAt"
        });
        fetchJobPosts(1);
    };

    // Quick date range functions
    const handleQuickDateRange = (range) => {
        const today = new Date();
        let startDate = new Date();
        let endDate = new Date();

        switch (range) {
            case 'today':
                startDate.setHours(0, 0, 0, 0);
                endDate.setHours(23, 59, 59, 999);
                break;
            case 'yesterday':
                startDate.setDate(today.getDate() - 1);
                startDate.setHours(0, 0, 0, 0);
                endDate.setDate(today.getDate() - 1);
                endDate.setHours(23, 59, 59, 999);
                break;
            case 'last7days':
                startDate.setDate(today.getDate() - 7);
                startDate.setHours(0, 0, 0, 0);
                endDate.setHours(23, 59, 59, 999);
                break;
            case 'last30days':
                startDate.setDate(today.getDate() - 30);
                startDate.setHours(0, 0, 0, 0);
                endDate.setHours(23, 59, 59, 999);
                break;
            case 'thisMonth':
                startDate = new Date(today.getFullYear(), today.getMonth(), 1);
                endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
                endDate.setHours(23, 59, 59, 999);
                break;
            default:
                return;
        }

        setFilters(prev => ({
            ...prev,
            startDate: startDate.toISOString().split('T')[0],
            endDate: endDate.toISOString().split('T')[0]
        }));
    };

    const applyQuickDateRange = (range) => {
        handleQuickDateRange(range);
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
            const allIds = jobPosts.map(post => post._id);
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
            Swal.fire({
                icon: 'warning',
                title: 'No Selection!',
                text: 'Please select at least one job post to update',
                confirmButtonText: 'OK'
            });
            return;
        }

        let adminNotes = null;
        if (newStatus === 'rejected') {
            const { value } = await Swal.fire({
                title: 'Rejection Reason',
                input: 'textarea',
                inputLabel: `Please provide reason for rejecting ${selectedPosts.length} job post(s)`,
                inputPlaceholder: 'Type your reason here...',
                showCancelButton: true,
                confirmButtonText: 'Submit',
                cancelButtonText: 'Cancel'
            });

            if (value === undefined) return;
            adminNotes = value || 'No reason provided';
        }

        try {
            const updatePromises = selectedPosts.map(postId => {
                const post = jobPosts.find(p => p._id === postId);
                return axios.patch(
                    `https://zilloway-server-with-ver.vercel.app/api/get-all-job-post-for-admin/update-job-post-status/${postId}`,
                    {
                        status: newStatus,
                        ...(newStatus === 'rejected' && { adminNotes })
                    }
                ).then(async (response) => {
                    if (response.data.success) {
                        // Send email notification
                        try {
                            await sendStatusEmail(post.email, newStatus, post.jobTitle, postId,
                                newStatus === 'rejected' ? adminNotes : null);
                        } catch (emailError) {
                            console.error("Email sending failed:", emailError);
                        }
                    }
                    return response;
                });
            });

            const results = await Promise.all(updatePromises);
            const successfulUpdates = results.filter(result => result.data.success).length;

            Swal.fire({
                icon: 'success',
                title: 'Success!',
                text: `Successfully updated ${successfulUpdates} out of ${selectedPosts.length} job posts to ${newStatus}`,
                confirmButtonText: 'OK'
            });

            // Refresh data
            await handleRefresh();
            setSelectedPosts([]);
            setIsAllSelected(false);

        } catch (err) {
            console.error("Error in bulk status update:", err);
            Swal.fire({
                icon: 'error',
                title: 'Error!',
                text: 'Failed to update some job posts',
                confirmButtonText: 'OK'
            });
        }
    };

    // Delete job post
    const handleDeletePost = async (postId, jobTitle) => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: `You are about to delete "${jobTitle}"`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!',
            cancelButtonText: 'Cancel'
        });

        if (!result.isConfirmed) return;

        try {
            const response = await axios.delete(`https://zilloway-server-with-ver.vercel.app/api/get-all-job-post-for-admin/delete-job-post/${postId}`);

            if (response.data.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'Deleted!',
                    text: 'Job post deleted successfully',
                    timer: 1500,
                    showConfirmButton: false
                });
                await handleRefresh();
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error!',
                    text: response.data.message,
                    confirmButtonText: 'OK'
                });
            }
        } catch (err) {
            console.error("Error deleting post:", err);
            Swal.fire({
                icon: 'error',
                title: 'Error!',
                text: 'Failed to delete job post',
                confirmButtonText: 'OK'
            });
        }
    };

    // Email sending function
    const sendStatusEmail = async (email, status, jobTitle, postId, rejectionReason = null) => {
        try {
            const response = await axios.post(
                'https://zilloway-server-with-ver.vercel.app/api/send-emai-for-admin-to-confirm-post/send-post-approval-email',
                {
                    email: email,
                    status: status,
                    jobTitle: jobTitle,
                    postId: postId,
                    rejectionReason: rejectionReason
                }
            );
        } catch (error) {
            console.error('❌ Error sending email:', error);
            throw error;
        }
    };

    // Update post status with email
    const handleUpdateStatus = async (postId, status, jobTitle, email) => {
        let adminNotes = null;
        if (status === 'rejected') {
            const { value } = await Swal.fire({
                title: 'Rejection Reason',
                input: 'textarea',
                inputLabel: `Please provide reason for rejecting "${jobTitle}"`,
                inputPlaceholder: 'Type your reason here...',
                showCancelButton: true,
                confirmButtonText: 'Submit',
                cancelButtonText: 'Cancel'
            });

            if (value === undefined) return;
            adminNotes = value || 'No reason provided';
        }

        try {
            const response = await axios.patch(
                `https://zilloway-server-with-ver.vercel.app/api/get-all-job-post-for-admin/update-job-post-status/${postId}`,
                {
                    status,
                    ...(status === 'rejected' && { adminNotes })
                }
            );

            if (response.data.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'Success!',
                    text: `Job post ${status} successfully`,
                    timer: 1500,
                    showConfirmButton: false
                });

                // Send email
                try {
                    await sendStatusEmail(email, status, jobTitle, postId,
                        status === 'rejected' ? adminNotes : null);
                } catch (emailError) {
                    console.error("Email sending failed:", emailError);
                }

                await handleRefresh();
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error!',
                    text: response.data.message,
                    confirmButtonText: 'OK'
                });
            }
        } catch (err) {
            console.error("Error updating status:", err);
            Swal.fire({
                icon: 'error',
                title: 'Error!',
                text: 'Failed to update job post status',
                confirmButtonText: 'OK'
            });
        }
    };

    // Start editing
    const handleEdit = (post) => {
        setEditingPost(post._id);
        setEditForm({
            jobTitle: post.jobTitle || "",
            jobDescription: post.jobDescription || "",
            jobRequirements: post.jobRequirements || "",
            salaryRange: post.salaryRange && typeof post.salaryRange === 'object'
                ? {
                    min: post.salaryRange.min || "",
                    max: post.salaryRange.max || "",
                    currency: post.salaryRange.currency || "USD"
                }
                : { min: "", max: "", currency: "USD" }
        });
    };

    // Update post
    const handleUpdate = async (postId) => {
        try {
            const response = await axios.put(`https://zilloway-server-with-ver.vercel.app/api/get-all-job-post-for-admin/update-job-post/${postId}`, editForm);

            if (response.data.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'Updated!',
                    text: 'Job post updated successfully',
                    timer: 1500,
                    showConfirmButton: false
                });
                setEditingPost(null);
                await handleRefresh();
            }
        } catch (err) {
            Swal.fire({
                icon: 'error',
                title: 'Error!',
                text: 'Failed to update job post',
                confirmButtonText: 'OK'
            });
            console.error('Error updating job post:', err);
        }
    };

    // Cancel editing
    const handleCancelEdit = () => {
        setEditingPost(null);
        setEditForm({
            jobTitle: "",
            jobDescription: "",
            jobRequirements: "",
            salaryRange: { min: "", max: "", currency: "USD" }
        });
    };

    // Format salary range for display
    const formatSalaryRange = (salaryRange) => {
        if (!salaryRange) return 'Not specified';

        if (typeof salaryRange === 'string') {
            return salaryRange;
        }

        if (typeof salaryRange === 'object') {
            const { min, max, currency } = salaryRange;
            if (min && max) {
                return `${currency || ''}${min} - ${currency || ''}${max}`;
            } else if (min) {
                return `${currency || ''}${min}+`;
            } else if (max) {
                return `Up to ${currency || ''}${max}`;
            }
        }

        return 'Not specified';
    };

    // Format date
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    // Get status badge color
    const getStatusBadge = (status) => {
        const statusColors = {
            approved: "bg-green-100 text-green-800 border border-green-200",
            pending: "bg-yellow-100 text-yellow-800 border border-yellow-200",
            rejected: "bg-red-100 text-red-800 border border-red-200"
        };
        return statusColors[status] || "bg-gray-100 text-gray-800 border border-gray-200";
    };

    // Bulk Actions Component with Select All button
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
                                Select All ({jobPosts.length})
                            </button>
                            <span className="text-sm text-gray-600">
                                Select all job posts to perform bulk actions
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
                            {selectedPosts.length} job post(s) selected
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

    // Grid View Component with Checkbox
    const GridViewCard = ({ post }) => (
        <div key={post._id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition relative">
            {/* Selection Checkbox */}
            <div className="absolute top-3 left-3 z-10">
                <input
                    type="checkbox"
                    checked={isPostSelected(post._id)}
                    onChange={() => handleSelectPost(post._id)}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                />
            </div>

            {/* Image */}
            <div className="relative h-48 bg-gray-200">
                {post.images && post.images.length > 0 ? (
                    <img
                        src={post.images[0].url}
                        alt={post.jobTitle}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100">
                        <FaBriefcase className="text-4xl text-gray-400" />
                    </div>
                )}

                {/* Status Badge */}
                <div className="absolute top-3 right-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusBadge(post.status)}`}>
                        {post.status}
                    </span>
                </div>
            </div>

            {/* Content */}
            <div className="p-6">
                {editingPost === post._id ? (
                    // Edit Form
                    <div className="space-y-4">
                        <input
                            type="text"
                            value={editForm.jobTitle}
                            onChange={(e) => setEditForm({ ...editForm, jobTitle: e.target.value })}
                            placeholder="Job Title"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                        <textarea
                            value={editForm.jobDescription}
                            onChange={(e) => setEditForm({ ...editForm, jobDescription: e.target.value })}
                            placeholder="Job Description"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            rows="3"
                        />
                        <textarea
                            value={editForm.jobRequirements}
                            onChange={(e) => setEditForm({ ...editForm, jobRequirements: e.target.value })}
                            placeholder="Job Requirements"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            rows="2"
                        />

                        {/* Salary Range Inputs */}
                        <div className="grid grid-cols-2 gap-2">
                            <input
                                type="number"
                                value={editForm.salaryRange.min}
                                onChange={(e) => setEditForm({
                                    ...editForm,
                                    salaryRange: { ...editForm.salaryRange, min: e.target.value }
                                })}
                                placeholder="Min Salary"
                                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            />
                            <input
                                type="number"
                                value={editForm.salaryRange.max}
                                onChange={(e) => setEditForm({
                                    ...editForm,
                                    salaryRange: { ...editForm.salaryRange, max: e.target.value }
                                })}
                                placeholder="Max Salary"
                                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={() => handleUpdate(post._id)}
                                className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition"
                            >
                                Save
                            </button>
                            <button
                                onClick={handleCancelEdit}
                                className="flex-1 bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600 transition"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                ) : (
                    // Post Display
                    <>
                        <h3 className="font-semibold text-gray-900 text-xl mb-3 line-clamp-2">
                            {post.jobTitle}
                        </h3>

                        {/* Email Display */}
                        <div className="flex items-center text-sm text-gray-600 mb-3">
                            <FaEnvelope className="mr-2 text-gray-400" />
                            <span className="text-blue-600 font-medium">{post.email || 'No email provided'}</span>
                        </div>

                        {/* Job Details */}
                        <div className="space-y-3 mb-4">
                            <div className="flex items-center text-sm text-gray-600">
                                <FaDollarSign className="mr-2 text-gray-400" />
                                <span>Salary: {formatSalaryRange(post.salaryRange)}</span>
                            </div>
                            <div className="flex items-center text-sm text-gray-600">
                                <FaEye className="mr-2 text-gray-400" />
                                <span>{post.views || 0} views</span>
                            </div>
                            <div className="flex items-center text-sm text-gray-600">
                                <FaUsers className="mr-2 text-gray-400" />
                                <span>{post.applications || 0} applications</span>
                            </div>
                            <div className="flex items-center text-sm text-gray-600">
                                <FaCalendarAlt className="mr-2 text-gray-400" />
                                <span>Posted: {formatDate(post.createdAt)}</span>
                            </div>
                        </div>

                        {/* Description Preview */}
                        <div className="mb-4">
                            <p className="text-sm text-gray-600 line-clamp-3">
                                {post.jobDescription}
                            </p>
                        </div>

                        {/* Requirements Preview */}
                        <div className="mb-6">
                            <p className="text-sm text-gray-600 line-clamp-2">
                                <strong>Requirements:</strong> {post.jobRequirements}
                            </p>
                        </div>

                        {/* Actions */}
                        <div className="space-y-3">
                            {/* Status Actions */}
                            <div className="flex gap-2">
                                {post.status !== 'approved' && (
                                    <button
                                        onClick={() => handleUpdateStatus(post._id, 'approved', post.jobTitle, post.email)}
                                        className="flex-1 bg-green-600 text-white py-2 px-3 rounded-lg hover:bg-green-700 transition flex items-center justify-center text-sm"
                                    >
                                        <FaCheck className="mr-1" />
                                        Approve
                                    </button>
                                )}
                                {post.status !== 'rejected' && (
                                    <button
                                        onClick={() => handleUpdateStatus(post._id, 'rejected', post.jobTitle, post.email)}
                                        className="flex-1 bg-red-600 text-white py-2 px-3 rounded-lg hover:bg-red-700 transition flex items-center justify-center text-sm"
                                    >
                                        <FaTimes className="mr-1" />
                                        Reject
                                    </button>
                                )}
                            </div>

                            {/* Edit & Delete Actions */}
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleEdit(post)}
                                    className="flex-1 bg-blue-600 text-white py-2 px-3 rounded-lg hover:bg-blue-700 transition flex items-center justify-center text-sm"
                                >
                                    <FaEdit className="mr-1" />
                                    Edit
                                </button>
                                <button
                                    onClick={() => handleDeletePost(post._id, post.jobTitle)}
                                    className="flex-1 bg-red-600 text-white py-2 px-3 rounded-lg hover:bg-red-700 transition flex items-center justify-center text-sm"
                                >
                                    <FaTrash className="mr-1" />
                                    Delete
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );

    // List View Component with Checkbox
    const ListViewCard = ({ post }) => (
        <div key={post._id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition relative">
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
                    {post.images && post.images.length > 0 ? (
                        <img
                            src={post.images[0].url}
                            alt={post.jobTitle}
                            className="w-full h-48 md:h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-48 md:h-full flex items-center justify-center bg-gray-100">
                            <FaBriefcase className="text-3xl text-gray-400" />
                        </div>
                    )}

                    {/* Status Badge */}
                    <div className="absolute top-3 right-3">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusBadge(post.status)}`}>
                            {post.status}
                        </span>
                    </div>
                </div>

                {/* Content */}
                <div className="md:w-2/3 p-6">
                    <div className="flex flex-col h-full">
                        {/* Header */}
                        <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 text-xl mb-3">
                                {post.jobTitle}
                            </h3>

                            {/* Email and Basic Info */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                <div className="space-y-2">
                                    <div className="flex items-center text-sm text-gray-600">
                                        <FaEnvelope className="mr-2 text-gray-400" />
                                        <span className="text-blue-600 font-medium">{post.email || 'No email'}</span>
                                    </div>
                                    <div className="flex items-center text-sm text-gray-600">
                                        <FaDollarSign className="mr-2 text-gray-400" />
                                        <span>{formatSalaryRange(post.salaryRange)}</span>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center text-sm text-gray-600">
                                        <FaEye className="mr-2 text-gray-400" />
                                        <span>{post.views || 0} views</span>
                                    </div>
                                    <div className="flex items-center text-sm text-gray-600">
                                        <FaUsers className="mr-2 text-gray-400" />
                                        <span>{post.applications || 0} applications</span>
                                    </div>
                                </div>
                            </div>

                            {/* Description */}
                            <div className="mb-4">
                                <p className="text-sm text-gray-600 line-clamp-2">
                                    {post.jobDescription}
                                </p>
                            </div>

                            {/* Requirements */}
                            <div className="mb-4">
                                <p className="text-sm text-gray-600 line-clamp-2">
                                    <strong>Requirements:</strong> {post.jobRequirements}
                                </p>
                            </div>

                            {/* Date */}
                            <div className="flex items-center text-sm text-gray-500">
                                <FaCalendarAlt className="mr-2" />
                                <span>Posted: {formatDate(post.createdAt)}</span>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col sm:flex-row gap-2 mt-4">
                            <div className="flex gap-2 flex-1">
                                {post.status !== 'approved' && (
                                    <button
                                        onClick={() => handleUpdateStatus(post._id, 'approved', post.jobTitle, post.email)}
                                        className="flex-1 bg-green-600 text-white py-2 px-3 rounded-lg hover:bg-green-700 transition flex items-center justify-center text-sm"
                                    >
                                        <FaCheck className="mr-1" />
                                        Approve
                                    </button>
                                )}
                                {post.status !== 'rejected' && (
                                    <button
                                        onClick={() => handleUpdateStatus(post._id, 'rejected', post.jobTitle, post.email)}
                                        className="flex-1 bg-red-600 text-white py-2 px-3 rounded-lg hover:bg-red-700 transition flex items-center justify-center text-sm"
                                    >
                                        <FaTimes className="mr-1" />
                                        Reject
                                    </button>
                                )}
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleEdit(post)}
                                    className="flex-1 bg-blue-600 text-white py-2 px-3 rounded-lg hover:bg-blue-700 transition flex items-center justify-center text-sm"
                                >
                                    <FaEdit className="mr-1" />
                                    Edit
                                </button>
                                <button
                                    onClick={() => handleDeletePost(post._id, post.jobTitle)}
                                    className="flex-1 bg-red-600 text-white py-2 px-3 rounded-lg hover:bg-red-700 transition flex items-center justify-center text-sm"
                                >
                                    <FaTrash className="mr-1" />
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    // Compact View Component with Checkbox
    const CompactViewCard = ({ post }) => (
        <div key={post._id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition relative">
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
                <div className="w-16 h-16 shrink-0 bg-gray-200">
                    {post.images && post.images.length > 0 ? (
                        <img
                            src={post.images[0].url}
                            alt={post.jobTitle}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-100">
                            <FaBriefcase className="text-lg text-gray-400" />
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="flex-1 p-3">
                    <div className="flex flex-col h-full">
                        {/* Header */}
                        <div className="flex justify-between items-start mb-2">
                            <div className="flex-1">
                                <h4 className="font-medium text-gray-900 text-sm line-clamp-1">
                                    {post.jobTitle}
                                </h4>
                                <p className="text-xs text-gray-500 truncate">{post.email}</p>
                            </div>
                            <span className={`inline-flex px-2 py-0.5 text-xs font-semibold rounded-full ${getStatusBadge(post.status)}`}>
                                {post.status}
                            </span>
                        </div>

                        {/* Quick Info */}
                        <div className="flex items-center justify-between text-xs text-gray-600 mb-2">
                            <div className="flex items-center space-x-3">
                                <span className="font-semibold text-green-600">{formatSalaryRange(post.salaryRange)}</span>
                            </div>
                        </div>

                        {/* Bottom Row */}
                        <div className="flex justify-between items-center">
                            <div className="flex items-center space-x-2 text-xs text-gray-500">
                                <span className="flex items-center">
                                    <FaEye className="mr-1" />
                                    {post.views || 0}
                                </span>
                                <span className="flex items-center">
                                    <FaUsers className="mr-1" />
                                    {post.applications || 0}
                                </span>
                            </div>
                            <div className="flex space-x-1">
                                <button
                                    onClick={() => handleUpdateStatus(post._id, 'approved', post.jobTitle, post.email)}
                                    className="p-1 text-green-600 hover:text-green-800 transition"
                                    title="Approve"
                                >
                                    <FaCheck className="text-xs" />
                                </button>
                                <button
                                    onClick={() => handleDeletePost(post._id, post.jobTitle)}
                                    className="p-1 text-red-600 hover:text-red-800 transition"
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

    // Render Posts based on View Mode
    const renderPosts = () => {
        if (viewMode === "grid") {
            return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 md:gap-6 mb-8">
                    {jobPosts.map((post) => (
                        <GridViewCard key={post._id} post={post} />
                    ))}
                </div>
            );
        } else if (viewMode === "list") {
            return (
                <div className="space-y-4 mb-8">
                    {jobPosts.map((post) => (
                        <ListViewCard key={post._id} post={post} />
                    ))}
                </div>
            );
        } else if (viewMode === "compact") {
            return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
                    {jobPosts.map((post) => (
                        <CompactViewCard key={post._id} post={post} />
                    ))}
                </div>
            );
        }
    };

    // Loading Skeleton based on View Mode
    const LoadingSkeleton = () => (
        <div className={`${viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" :
            viewMode === "list" ? "space-y-4" :
                "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
            }`}>
            {[...Array(8)].map((_, index) => (
                <div key={index} className={`bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden animate-pulse ${viewMode === "list" ? "flex flex-col md:flex-row" : ""}`}>
                    <div className={`${viewMode === "grid" ? "h-48" :
                        viewMode === "list" ? "md:w-1/3 h-48" :
                            "w-16 h-16"
                        } bg-gray-200`}></div>
                    <div className={`${viewMode === "grid" ? "p-6 space-y-3" :
                        viewMode === "list" ? "md:w-2/3 p-6 space-y-3" :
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

    if (loading && jobPosts.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <FaSync className="animate-spin text-4xl text-blue-500 mx-auto mb-4" />
                    <p className="text-gray-600">Loading job posts...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header with View Mode Toggle and Refresh */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">Job Posts Management</h1>
                        <p className="text-gray-600">Manage and monitor all job listings</p>

                        {/* Last Updated Time - Desktop */}
                        {lastUpdated && (
                            <div className="hidden sm:flex items-center mt-2 text-xs text-gray-500">
                                <FaHistory className="mr-1" />
                                <span>Last updated: {lastUpdated.toLocaleString()}</span>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center space-x-4">
                        {/* View Mode Toggle */}
                        <div className="flex items-center space-x-2">
                            <span className="text-sm text-gray-600 hidden sm:block">View:</span>
                            <ViewModeToggle />
                        </div>

                        {/* Refresh Button */}
                        <button
                            onClick={handleRefresh}
                            disabled={refreshing}
                            className={`flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition ${refreshing ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            <FaSync className={refreshing ? 'animate-spin' : ''} />
                            <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
                        </button>
                    </div>

                    {/* Last Updated Time - Mobile */}
                    {lastUpdated && (
                        <div className="sm:hidden flex items-center mt-2 text-xs text-gray-500">
                            <FaHistory className="mr-1" />
                            <span>Last updated: {lastUpdated.toLocaleTimeString()}</span>
                        </div>
                    )}
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex items-center">
                            <div className="p-3 bg-blue-50 rounded-lg mr-4">
                                <FaBriefcase className="text-blue-600 text-xl" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900">{statistics.totalPosts || 0}</p>
                                <p className="text-sm text-gray-500">Total Jobs</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex items-center">
                            <div className="p-3 bg-green-50 rounded-lg mr-4">
                                <FaCheck className="text-green-600 text-xl" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900">{statistics.activePosts || 0}</p>
                                <p className="text-sm text-gray-500">Active Jobs</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex items-center">
                            <div className="p-3 bg-yellow-50 rounded-lg mr-4">
                                <FaSync className="text-yellow-600 text-xl" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900">{statistics.pendingPosts || 0}</p>
                                <p className="text-sm text-gray-500">Pending</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex items-center">
                            <div className="p-3 bg-red-50 rounded-lg mr-4">
                                <FaTimes className="text-red-600 text-xl" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900">{statistics.rejectedPosts || 0}</p>
                                <p className="text-sm text-gray-500">Rejected</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bulk Actions with Select All Button */}
                <BulkActions />

                {/* Search and Filters */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
                        {/* Search */}
                        <div className="lg:col-span-1">
                            <form onSubmit={handleSearch} className="flex">
                                <div className="relative flex-1">
                                    <input
                                        type="text"
                                        placeholder="Search jobs, email, descriptions..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                    <FaSearch className="absolute left-3 top-3 text-gray-400" />
                                </div>
                                <button
                                    type="submit"
                                    className="ml-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
                                >
                                    Search
                                </button>
                            </form>
                        </div>

                        {/* Filters */}
                        <div className="lg:col-span-2">
                            {/* Quick Date Range Buttons */}
                            <div className="flex flex-wrap gap-2 mb-3">
                                <span className="text-sm text-gray-600 font-medium flex items-center">
                                    <FaClock className="mr-1" />
                                    Quick Filters:
                                </span>
                                {['today', 'yesterday', 'last7days', 'last30days', 'thisMonth'].map((range) => (
                                    <button
                                        key={range}
                                        onClick={() => applyQuickDateRange(range)}
                                        className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm transition-colors"
                                    >
                                        {range === 'today' && 'Today'}
                                        {range === 'yesterday' && 'Yesterday'}
                                        {range === 'last7days' && 'Last 7 Days'}
                                        {range === 'last30days' && 'Last 30 Days'}
                                        {range === 'thisMonth' && 'This Month'}
                                    </button>
                                ))}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-2">
                                <select
                                    value={filters.status}
                                    onChange={(e) => handleFilterChange('status', e.target.value)}
                                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">All Status</option>
                                    <option value="approved">Approved</option>
                                    <option value="pending">Pending</option>
                                    <option value="rejected">Rejected</option>
                                </select>

                                <input
                                    type="text"
                                    placeholder="Job Title"
                                    value={filters.jobTitle}
                                    onChange={(e) => handleFilterChange('jobTitle', e.target.value)}
                                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                />

                                <input
                                    type="text"
                                    placeholder="Email"
                                    value={filters.email}
                                    onChange={(e) => handleFilterChange('email', e.target.value)}
                                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                />

                                {/* Date Filter Type */}
                                <select
                                    value={filters.dateFilterType}
                                    onChange={(e) => handleFilterChange('dateFilterType', e.target.value)}
                                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="createdAt">Created Date</option>
                                    <option value="updatedAt">Updated Date</option>
                                </select>

                                {/* Start Date */}
                                <input
                                    type="date"
                                    value={filters.startDate}
                                    onChange={(e) => handleFilterChange('startDate', e.target.value)}
                                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    placeholder="From Date"
                                />

                                {/* End Date */}
                                <input
                                    type="date"
                                    value={filters.endDate}
                                    onChange={(e) => handleFilterChange('endDate', e.target.value)}
                                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    placeholder="To Date"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <button
                            onClick={applyFilters}
                            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition flex items-center"
                        >
                            <FaFilter className="mr-2" />
                            Apply Filters
                        </button>

                        <button
                            onClick={resetFilters}
                            className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
                        >
                            Reset All
                        </button>
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                        {error}
                    </div>
                )}

                {/* Results Count */}
                <div className="bg-white rounded-xl shadow-sm p-4 mb-4">
                    <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">
                            Showing {jobPosts.length} of {pagination.totalPosts} job posts
                            {jobPosts.length > 0 && ` (Page ${pagination.currentPage} of ${pagination.totalPages})`}
                            {selectedPosts.length > 0 && ` • ${selectedPosts.length} selected`}

                            {/* Date filter indicator */}
                            {(filters.startDate || filters.endDate) && (
                                <span className="ml-2 text-blue-600">
                                    • Date: {filters.startDate || 'Any'} to {filters.endDate || 'Any'}
                                    ({filters.dateFilterType === 'createdAt' ? 'Created' : 'Updated'})
                                </span>
                            )}
                        </span>
                        {Object.values(filters).some(filter => filter !== "") || searchTerm && (
                            <span className="text-sm text-blue-600 font-semibold">
                                Filters Applied
                            </span>
                        )}
                    </div>
                </div>

                {/* Job Posts - Dynamic Layout based on View Mode */}
                {loading ? (
                    <LoadingSkeleton />
                ) : (
                    <>
                        {jobPosts.length === 0 ? (
                            <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
                                <FaBriefcase className="mx-auto text-4xl text-gray-400 mb-4" />
                                <p className="text-gray-500 text-lg">No job posts found</p>
                                <p className="text-gray-400">Try adjusting your search or filters</p>
                                <button
                                    onClick={handleRefresh}
                                    disabled={refreshing}
                                    className="mt-4 inline-flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
                                >
                                    <FaSync className={`mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                                    {refreshing ? 'Refreshing...' : 'Refresh'}
                                </button>
                            </div>
                        ) : (
                            renderPosts()
                        )}

                        {/* Pagination */}
                        {pagination.totalPages > 1 && (
                            <div className="bg-white px-6 py-4 border-t border-gray-200 rounded-lg">
                                <div className="flex items-center justify-between">
                                    <div className="text-sm text-gray-700">
                                        Showing page {pagination.currentPage} of {pagination.totalPages} •{" "}
                                        {pagination.totalPosts} total posts
                                    </div>
                                    <div className="flex space-x-2">
                                        <button
                                            onClick={() => fetchJobPosts(pagination.currentPage - 1)}
                                            disabled={!pagination.hasPrev}
                                            className={`px-4 py-2 rounded-lg border ${pagination.hasPrev
                                                ? "bg-white text-gray-700 hover:bg-gray-50 border-gray-300"
                                                : "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200"
                                                }`}
                                        >
                                            Previous
                                        </button>
                                        <button
                                            onClick={() => fetchJobPosts(pagination.currentPage + 1)}
                                            disabled={!pagination.hasNext}
                                            className={`px-4 py-2 rounded-lg border ${pagination.hasNext
                                                ? "bg-white text-gray-700 hover:bg-gray-50 border-gray-300"
                                                : "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200"
                                                }`}
                                        >
                                            Next
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* Loading for pagination */}
                {loading && jobPosts.length > 0 && (
                    <div className="text-center py-4">
                        <FaSync className="animate-spin text-blue-500 mx-auto" />
                    </div>
                )}
            </div>
        </div>
    );
};

export default AllJobPost;