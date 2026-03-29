import { useEffect, useState, useContext } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { HiOutlineLocationMarker } from "react-icons/hi";
import { MdKeyboardArrowRight } from "react-icons/md";
import { FaStar, FaBookmark, FaRegBookmark, FaMoneyBillWave } from "react-icons/fa";
import { CiSearch, CiCalendar } from "react-icons/ci";
import { authContext } from "../../all-contextApi/auth-context/AuthProviderFirebase";

const AllJobPostForCate = () => {
    const { user, userProfile } = useContext(authContext);
    const [jobPosts, setJobPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [savedPosts, setSavedPosts] = useState(new Set());
    const [savingPost, setSavingPost] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const navigate = useNavigate();

    useEffect(() => {
        fetchJobPosts();
        if (user?.uid) {
            fetchSavedPosts();
        }
    }, [user, currentPage]);

    const fetchJobPosts = async () => {
        try {
            setLoading(true);
            setError(null);
            const res = await axios.get(`https://zilloway-server-with-ver.vercel.app/api/browse-all-categories/all-job-post?page=${currentPage}&limit=20`);

            if (res.data.success) {
                setJobPosts(res.data.payload.users || []);
                setTotalPages(res.data.payload.pagination?.totalPages || 1);
            } else {
                setError("Failed to fetch job posts");
            }
        } catch (error) {
            console.error("Error fetching job posts:", error);
            setError("Error loading job posts. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // Fetch user's saved posts
    const fetchSavedPosts = async () => {
        try {
            const response = await axios.get(`https://zilloway-server-with-ver.vercel.app/api/bookmark/user-saved-posts/${user.uid}`);
            if (response.data.success) {
                const savedPostIds = response.data.data.map(post => post.postId);
                setSavedPosts(new Set(savedPostIds));
            }
        } catch (error) {
            console.error("Error fetching saved posts:", error);
        }
    };

    // Handle save/unsave post
    const handleSavePost = async (postId, e) => {
        e.stopPropagation();

        if (!user) {
            alert("Please login to save posts");
            navigate('/login');
            return;
        }

        try {
            setSavingPost(postId);

            if (savedPosts.has(postId)) {
                // Unsave post
                const response = await axios.delete(`https://zilloway-server-with-ver.vercel.app/api/bookmark/remove-saved-post`, {
                    data: {
                        userId: user.uid,
                        postId: postId,
                        postType: 'job'
                    }
                });

                if (response.data.success) {
                    setSavedPosts(prev => {
                        const newSet = new Set(prev);
                        newSet.delete(postId);
                        return newSet;
                    });
                }
            } else {
                // Save post
                const response = await axios.post(`https://zilloway-server-with-ver.vercel.app/api/bookmark/save-post`, {
                    userId: user.uid,
                    postId: postId,
                    postType: 'job'
                });

                if (response.data.success) {
                    setSavedPosts(prev => new Set(prev.add(postId)));
                }
            }
        } catch (error) {
            console.error("Error saving post:", error);
            alert("Failed to save post. Please try again.");
        } finally {
            setSavingPost(null);
        }
    };

    // Helper function to format number into K, M, B format
    const formatPrice = (num) => {
        if (!num) return "0";
        return new Intl.NumberFormat('en-IN').format(num);
    };

    // Calculate time ago
    const getTimeAgo = (dateString) => {
        if (!dateString) return "Recently";

        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) return "1 day ago";
        if (diffDays < 7) return `${diffDays} days ago`;
        if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
        return `${Math.ceil(diffDays / 30)} months ago`;
    };

    // Pagination handlers
    const handlePageChange = (page) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const renderPagination = () => {
        const pages = [];
        const maxVisiblePages = 5;

        let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }

        // Previous button
        if (currentPage > 1) {
            pages.push(
                <button
                    key="prev"
                    onClick={() => handlePageChange(currentPage - 1)}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                    Previous
                </button>
            );
        }

        // Page numbers
        for (let i = startPage; i <= endPage; i++) {
            pages.push(
                <button
                    key={i}
                    onClick={() => handlePageChange(i)}
                    className={`px-4 py-2 border rounded-lg transition-colors ${currentPage === i
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-gray-300 hover:bg-gray-50'
                        }`}
                >
                    {i}
                </button>
            );
        }

        // Next button
        if (currentPage < totalPages) {
            pages.push(
                <button
                    key="next"
                    onClick={() => handlePageChange(currentPage + 1)}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                    Next
                </button>
            );
        }

        return pages;
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-80 text-xl font-semibold">
                Loading job posts...
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex justify-center items-center h-80 text-xl font-semibold text-red-500">
                {error}
            </div>
        );
    }

    if (!jobPosts.length) {
        return (
            <div className="text-center text-gray-500 text-lg py-20">
                No job posts found.
            </div>
        );
    }

    return (
        <div className="w-full mx-auto px-4 md:px-8 py-10">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                    All Job Posts
                </h1>
                <div className="text-sm text-gray-500">
                    Page {currentPage} of {totalPages}
                </div>
            </div>

            {/* Job Posts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
                {jobPosts.map((job, index) => {
                    const isSaved = savedPosts.has(job._id);

                    return (
                        <div
                            key={job._id || index}
                            onClick={() => navigate(`/job-post/${job._id}`)}
                            className="bg-white rounded-2xl hover:border-gray-800 transition-all duration-300 overflow-hidden border border-gray-300 cursor-pointer group relative"
                        >
                            {/* Save Post Button */}
                            <button
                                onClick={(e) => handleSavePost(job._id, e)}
                                disabled={savingPost === job._id}
                                className={`absolute top-3 right-3 z-20 w-10 h-10 flex items-center justify-center rounded-full transition-all duration-300 ${isSaved
                                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                                    : 'bg-white/90 text-gray-600 hover:bg-white hover:text-blue-600'
                                    } shadow-lg backdrop-blur-sm`}
                                title={isSaved ? "Remove from saved" : "Save post"}
                            >
                                {savingPost === job._id ? (
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                ) : isSaved ? (
                                    <FaBookmark className="text-sm" />
                                ) : (
                                    <FaRegBookmark className="text-sm" />
                                )}
                            </button>

                            {/* Status Badge */}
                            {job.status && (
                                <span className={`absolute top-3 left-3 text-xs font-semibold px-2 py-1 rounded z-10 ${job.status === "approved"
                                    ? "bg-green-500 text-white"
                                    : "bg-yellow-500 text-white"
                                    }`}>
                                    {job.status}
                                </span>
                            )}

                            {/* Job Icon/Image Section */}
                            <div className="relative w-full h-58 bg-linear-to-r from-blue-500 to-purple-600 flex items-center justify-center p-5 group-hover:from-blue-600 group-hover:to-purple-700 transition-all duration-300">
                                <div className="text-white text-center">
                                    <FaMoneyBillWave className="text-4xl mx-auto mb-2 group-hover:scale-110 transition-transform duration-300" />
                                    <h3 className="text-lg font-semibold">Job Opportunity</h3>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="px-6 py-4 pb-8">
                                {/* Top section with JOB POST and location */}
                                <div className="text-[11px] uppercase text-gray-500 font-medium flex justify-between items-center mb-2">
                                    <span className="text-caption text-neutral-500 text-[14px] uppercase tracking-wider">
                                        JOB POST
                                    </span>
                                    <span className="flex text-[12px] gap-1 items-center text-caption text-neutral-500">
                                        <HiOutlineLocationMarker className="text-black" />
                                        {job.location || "Remote"}
                                    </span>
                                </div>

                                {/* Job Title */}
                                <h2 className="text-2xl font-semibold text-title text-neutral-900 mb-3 group-hover:text-blue-600 transition-colors duration-300 capitalize roboto_flex">
                                    {job.jobTitle || "Untitled Job"}
                                </h2>

                                {/* Salary and rating section */}
                                <div className="flex flex-row justify-between">
                                    <p className="text-4xl mb-2 text-headline text-neutral-900 font-light">
                                        ${job.salaryRange ? formatPrice(job.salaryRange.min) : "0"}
                                        {job.salaryRange?.max && (
                                            <span className="text-sm text-gray-500 ml-1">
                                                - ${formatPrice(job.salaryRange.max)}
                                            </span>
                                        )}
                                    </p>
                                    <div className="flex items-center text-sm text-gray-600 mb-3">
                                        <span className="flex items-center">
                                            <FaStar className="text-yellow-400" />
                                            <span className="ml-1 font-medium text-gray-800">4.8</span>
                                        </span>
                                        <span className="ml-1">(24)</span>
                                    </div>
                                </div>

                                {/* Job Type and Posted Date */}
                                <div className="flex justify-between text-xs text-gray-500 mt-3 mb-4">
                                    <div className="flex flex-row gap-1 items-center">
                                        <CiCalendar />
                                        <span>{getTimeAgo(job.createdAt)}</span>
                                    </div>
                                    <span className="flex items-center">
                                        <CiSearch className="text-base" />
                                        {job.views || 0} views
                                    </span>
                                </div>

                                {/* Job Type Badge */}
                                {job.jobType && (
                                    <div className="mb-4">
                                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${job.jobType === 'full-time'
                                            ? 'bg-green-100 text-green-800'
                                            : job.jobType === 'part-time'
                                                ? 'bg-blue-100 text-blue-800'
                                                : job.jobType === 'remote'
                                                    ? 'bg-purple-100 text-purple-800'
                                                    : 'bg-gray-100 text-gray-800'
                                            }`}>
                                            {job.jobType}
                                        </span>
                                    </div>
                                )}

                                {/* Job Requirements Preview */}
                                {job.jobRequirements && job.jobRequirements.length > 0 && (
                                    <div className="mb-4">
                                        <div className="flex flex-wrap gap-1">
                                            {job.jobRequirements.slice(0, 3).map((requirement, index) => (
                                                <span
                                                    key={index}
                                                    className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded"
                                                >
                                                    {requirement.length > 15 ? requirement.slice(0, 15) + '...' : requirement}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* View Details Button */}
                                <div className="mt-4">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            navigate(`/job-post/${job._id}`);
                                        }}
                                        className="w-full flex items-center justify-center gap-1 bg-[#f5f5f5] hover:bg-blue-600 hover:text-white text-black py-3 rounded-lg font-medium transition-all duration-300 group-hover:shadow-lg"
                                    >
                                        View Details
                                        <MdKeyboardArrowRight className="text-lg group-hover:translate-x-1 transition-transform" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex justify-center items-center space-x-2 mb-8">
                    {renderPagination()}
                </div>
            )}

            {/* Total Results Info */}
            <div className="text-center text-gray-500 text-sm">
                Showing {jobPosts.length} job posts on page {currentPage}
            </div>
        </div>
    );
};

export default AllJobPostForCate;