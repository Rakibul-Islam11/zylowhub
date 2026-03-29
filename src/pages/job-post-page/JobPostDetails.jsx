import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    FaEye,
    FaUsers,
    FaBriefcase,
    FaClock,
    FaCheckCircle,
    FaEnvelope,
    FaUser,
    FaIdCard,
    FaBookmark
} from "react-icons/fa";
import { MdCategory, MdWork } from "react-icons/md";
import { BsFillCalendarDateFill } from "react-icons/bs";

const JobPostDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (id) {
            fetchJobDetails();
        }
    }, [id]);

    const fetchJobDetails = async () => {
        try {
            setLoading(true);
            setError("");
            const res = await fetch(
                `https://zilloway-server-with-ver.vercel.app/api/post-job-post/job-post/${id}`
            );

            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }

            const data = await res.json();

            if (data.success && data.data) {
                setJob(data.data);
            } else {
                setError("Job not found");
            }
        } catch (err) {
            console.error('Error fetching job details:', err);
            setError("Failed to load job details");
        } finally {
            setLoading(false);
        }
    };

    // Format date
    const formatDate = (dateString) => {
        if (!dateString) return "Not specified";

        try {
            const date = dateString?.$date ? new Date(dateString.$date) : new Date(dateString);

            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (error) {
            return "Invalid date";
        }
    };

    // Get time ago
    const getTimeAgo = (dateString) => {
        if (!dateString) return "Recently";

        try {
            const date = dateString?.$date ? new Date(dateString.$date) : new Date(dateString);
            const now = new Date();
            const diffTime = Math.abs(now - date);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays === 1) return "1 day ago";
            if (diffDays < 7) return `${diffDays} days ago`;
            if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
            return `${Math.ceil(diffDays / 30)} months ago`;
        } catch (error) {
            return "Recently";
        }
    };

    // Format salary
    const formatSalary = (salaryRange) => {
        if (!salaryRange) return "Not specified";

        const { min, max, currency } = salaryRange;
        const currencySymbol = currency === 'USD' ? '$' : currency || '$';

        if (min && max) {
            return `${currencySymbol}${min?.toLocaleString() || 0} - ${currencySymbol}${max?.toLocaleString() || 0}`;
        } else if (min) {
            return `${currencySymbol}${min?.toLocaleString() || 0}+`;
        } else if (max) {
            return `Up to ${currencySymbol}${max?.toLocaleString() || 0}`;
        }

        return "Not specified";
    };

    // Get full location string
    const getFullLocation = () => {
        if (!job?.location) return "Remote";

        const location = job.location;
        if (typeof location === 'object') {
            const parts = [];
            if (location.streetAddress) parts.push(location.streetAddress);
            if (location.city) parts.push(location.city);
            if (location.state) parts.push(location.state);
            if (location.country) parts.push(location.country);
            if (location.zipCode) parts.push(location.zipCode);

            return parts.length > 0 ? parts.join(', ') : "Remote";
        }

        return location || "Remote";
    };

    // Get location object safely
    const getLocationObject = () => {
        if (!job?.location) return null;
        return typeof job.location === 'object' ? job.location : null;
    };

    // Get category display
    const getCategoryDisplay = () => {
        if (!job?.category) return "Uncategorized";

        if (typeof job.category === 'object') {
            const { name, subcategory } = job.category;
            if (subcategory) {
                return `${name || ''} > ${subcategory}`;
            }
            return name || "Uncategorized";
        }

        return job.category;
    };

    // Get category object safely
    const getCategoryObject = () => {
        if (!job?.category) return null;
        return typeof job.category === 'object' ? job.category : null;
    };

    // Helper function to safely handle jobRequirements
    const getJobRequirements = () => {
        if (!job || !job.jobRequirements) return [];

        if (Array.isArray(job.jobRequirements)) {
            return job.jobRequirements;
        }

        if (typeof job.jobRequirements === 'string') {
            return job.jobRequirements
                .split(/\n|,/)
                .map(item => item.trim())
                .filter(item => item.length > 0);
        }

        return [String(job.jobRequirements)];
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 sm:h-20 sm:w-20 border-4 border-blue-600 border-t-transparent mx-auto mb-4 sm:mb-6"></div>
                    <p className="text-gray-700 text-lg sm:text-xl font-semibold">Loading job details...</p>
                    <p className="text-gray-500 text-sm sm:text-base mt-2">Please wait while we fetch the information</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
                <div className="text-center max-w-md bg-white rounded-2xl shadow-xl p-6 sm:p-8">
                    <div className="text-red-500 text-5xl sm:text-7xl mb-4 sm:mb-6">⚠️</div>
                    <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-3 sm:mb-4">Job Not Found</h2>
                    <p className="text-gray-600 mb-6 sm:mb-8 text-base sm:text-lg">{error}</p>
                    <button
                        onClick={() => navigate("/job-posts")}
                        className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-semibold text-base sm:text-lg transition-all duration-200 transform hover:scale-105 shadow-lg"
                    >
                        ← Back to Jobs
                    </button>
                </div>
            </div>
        );
    }

    if (!job) {
        return null;
    }

    const jobRequirements = getJobRequirements();
    const fullLocation = getFullLocation();
    const locationObj = getLocationObject();
    const categoryDisplay = getCategoryDisplay();
    const categoryObj = getCategoryObject();
    const postedDate = formatDate(job.createdAt);
    const updatedDate = formatDate(job.updatedAt);
    const timeAgo = getTimeAgo(job.createdAt);
    const salaryDisplay = formatSalary(job.salaryRange);

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100 py-4 sm:py-6 lg:py-8 px-3 sm:px-4 lg:px-6">
            <div className="max-w-6xl mx-auto">
                {/* Back Button - Responsive */}
                <button
                    onClick={() => navigate(-1)}
                    className="mb-4 sm:mb-6 inline-flex items-center text-blue-700 hover:text-blue-900 font-medium transition-all duration-200 group bg-white px-3 sm:px-4 py-2 rounded-lg shadow-sm hover:shadow-md text-sm sm:text-base"
                >
                    <svg className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back to Jobs
                </button>

                {/* Main Job Card */}
                <div className="bg-white rounded-2xl sm:rounded-3xl shadow-xl sm:shadow-2xl overflow-hidden border border-gray-100">
                    {/* Header with Gradient - Responsive */}
                    <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-700 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-6">
                            <div className="flex-1">
                                <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                                    <span className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold shadow-lg ${job.status === "approved"
                                        ? "bg-green-500 text-white"
                                        : job.status === "pending"
                                            ? "bg-yellow-500 text-white"
                                            : "bg-red-500 text-white"
                                        }`}>
                                        {job.status?.toUpperCase() || "PENDING"}
                                    </span>
                                    {job.isActive && (
                                        <span className="bg-green-500 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold shadow-lg flex items-center gap-1">
                                            <FaCheckCircle className="text-xs sm:text-sm" /> ACTIVE
                                        </span>
                                    )}
                                </div>
                                <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-white mb-3 sm:mb-4 capitalize leading-tight">
                                    {job.jobTitle}
                                </h1>
                                <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-white/90">
                                    <span className="flex items-center gap-1 sm:gap-2 bg-white/20 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm">
                                        <FaBriefcase className="text-xs sm:text-sm" />
                                        <span className="max-w-[180px] sm:max-w-none truncate">{categoryDisplay}</span>
                                    </span>
                                    <span className="flex items-center gap-1 sm:gap-2 bg-white/20 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm">
                                        <FaClock className="text-xs sm:text-sm" />
                                        Posted {timeAgo}
                                    </span>
                                </div>
                            </div>
                            <div className="lg:flex-shrink-0">
                                <div className="bg-white/20 backdrop-blur-lg rounded-xl sm:rounded-2xl p-4 sm:p-5 lg:p-6 text-white">
                                    <p className="text-xs sm:text-sm opacity-90">Salary Range</p>
                                    <p className="text-xl sm:text-2xl lg:text-3xl font-bold break-words">{salaryDisplay}</p>
                                    <p className="text-xs sm:text-sm opacity-90 mt-1">per month</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Main Content - Responsive */}
                    <div className="p-4 sm:p-5 lg:p-8">
                        {/* Action Buttons - Responsive */}
                        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-6 sm:mb-8">
                            <button className="w-full sm:flex-1 bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800 text-white py-3 sm:py-4 lg:py-5 px-4 sm:px-5 lg:px-8 rounded-xl font-bold text-sm sm:text-base lg:text-lg transition-all duration-200 transform hover:scale-105 shadow-xl flex items-center justify-center gap-2 sm:gap-3">
                                <FaEnvelope className="text-base sm:text-lg lg:text-xl" />
                                <span>Apply Now</span>
                            </button>
                            <button className="w-full sm:flex-1 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white py-3 sm:py-4 lg:py-5 px-4 sm:px-5 lg:px-8 rounded-xl font-bold text-sm sm:text-base lg:text-lg transition-all duration-200 transform hover:scale-105 shadow-xl flex items-center justify-center gap-2 sm:gap-3">
                                <FaBookmark className="text-base sm:text-lg lg:text-xl" />
                                <span>Save Job</span>
                            </button>
                        </div>

                        {/* Quick Stats Grid - Responsive */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
                            <div className="bg-blue-50 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-blue-100">
                                <div className="flex items-center gap-2 sm:gap-3">
                                    <FaEye className="text-blue-600 text-lg sm:text-xl" />
                                    <div>
                                        <p className="text-xs sm:text-sm text-gray-600">Views</p>
                                        <p className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-800">{job.views || 0}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-green-50 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-green-100">
                                <div className="flex items-center gap-2 sm:gap-3">
                                    <FaUsers className="text-green-600 text-lg sm:text-xl" />
                                    <div>
                                        <p className="text-xs sm:text-sm text-gray-600">Applications</p>
                                        <p className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-800">{job.applications || 0}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-purple-50 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-purple-100">
                                <div className="flex items-center gap-2 sm:gap-3">
                                    <FaIdCard className="text-purple-600 text-lg sm:text-xl" />
                                    <div>
                                        <p className="text-xs sm:text-sm text-gray-600">Job ID</p>
                                        <p className="text-xs sm:text-sm font-bold text-gray-800 truncate">{job._id?.slice(-8)}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-orange-50 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-orange-100">
                                <div className="flex items-center gap-2 sm:gap-3">
                                    <BsFillCalendarDateFill className="text-orange-600 text-lg sm:text-xl" />
                                    <div>
                                        <p className="text-xs sm:text-sm text-gray-600">Posted</p>
                                        <p className="text-xs sm:text-sm font-bold text-gray-800">{timeAgo}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Two Column Layout for Main Details - Responsive */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
                            {/* Left Column - Main Content */}
                            <div className="lg:col-span-2 space-y-6 sm:space-y-8">
                                {/* Job Description */}
                                <div className="bg-gray-50 rounded-xl sm:rounded-2xl p-4 sm:p-5 lg:p-6">
                                    <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-800 mb-3 sm:mb-4 flex items-center gap-2">
                                        <span className="text-2xl sm:text-3xl">📋</span>
                                        Job Description
                                    </h2>
                                    <div className="prose max-w-none">
                                        <p className="text-gray-700 leading-relaxed text-sm sm:text-base lg:text-lg whitespace-pre-line">
                                            {job.jobDescription || "No detailed description provided."}
                                        </p>
                                    </div>
                                </div>

                                {/* Job Requirements */}
                                {jobRequirements.length > 0 && (
                                    <div className="bg-blue-50 rounded-xl sm:rounded-2xl p-4 sm:p-5 lg:p-6">
                                        <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-800 mb-3 sm:mb-4 flex items-center gap-2">
                                            <span className="text-2xl sm:text-3xl">✅</span>
                                            Requirements
                                        </h2>
                                        <ul className="space-y-2 sm:space-y-3">
                                            {jobRequirements.map((requirement, index) => (
                                                <li key={index} className="flex items-start">
                                                    <span className="text-blue-600 font-bold mr-2 sm:mr-3 text-sm sm:text-base">•</span>
                                                    <span className="text-gray-700 text-sm sm:text-base lg:text-lg">{requirement}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {/* Location Details */}
                                {locationObj && (
                                    <div className="bg-green-50 rounded-xl sm:rounded-2xl p-4 sm:p-5 lg:p-6">
                                        <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-800 mb-3 sm:mb-4 flex items-center gap-2">
                                            <span className="text-2xl sm:text-3xl">📍</span>
                                            Location Details
                                        </h2>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                            <div className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4">
                                                <p className="text-xs sm:text-sm text-gray-500 mb-1">Full Address</p>
                                                <p className="text-sm sm:text-base font-semibold text-gray-800 break-words">{fullLocation}</p>
                                            </div>
                                            {locationObj.streetAddress && (
                                                <div className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4">
                                                    <p className="text-xs sm:text-sm text-gray-500 mb-1">Street Address</p>
                                                    <p className="text-sm sm:text-base font-semibold text-gray-800 break-words">{locationObj.streetAddress}</p>
                                                </div>
                                            )}
                                            {locationObj.city && (
                                                <div className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4">
                                                    <p className="text-xs sm:text-sm text-gray-500 mb-1">City</p>
                                                    <p className="text-sm sm:text-base font-semibold text-gray-800">{locationObj.city}</p>
                                                </div>
                                            )}
                                            {locationObj.state && (
                                                <div className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4">
                                                    <p className="text-xs sm:text-sm text-gray-500 mb-1">State</p>
                                                    <p className="text-sm sm:text-base font-semibold text-gray-800">{locationObj.state}</p>
                                                </div>
                                            )}
                                            {locationObj.country && (
                                                <div className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4">
                                                    <p className="text-xs sm:text-sm text-gray-500 mb-1">Country</p>
                                                    <p className="text-sm sm:text-base font-semibold text-gray-800">{locationObj.country}</p>
                                                </div>
                                            )}
                                            {locationObj.zipCode && (
                                                <div className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4">
                                                    <p className="text-xs sm:text-sm text-gray-500 mb-1">Zip Code</p>
                                                    <p className="text-sm sm:text-base font-semibold text-gray-800">{locationObj.zipCode}</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Right Column - Sidebar - Responsive */}
                            <div className="space-y-4 sm:space-y-6">
                                {/* Company/Poster Info */}
                                <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl sm:rounded-2xl p-4 sm:p-5 lg:p-6 border border-indigo-100">
                                    <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-3 sm:mb-4">Posted By</h3>
                                    <div className="space-y-3 sm:space-y-4">
                                        {job.userEmail && (
                                            <div className="flex items-center gap-2 sm:gap-3">
                                                <div className="bg-indigo-100 p-2 sm:p-3 rounded-full flex-shrink-0">
                                                    <FaEnvelope className="text-indigo-600 text-sm sm:text-base" />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-xs sm:text-sm text-gray-500">Email</p>
                                                    <p className="text-sm sm:text-base font-semibold text-gray-800 break-words">{job.userEmail}</p>
                                                </div>
                                            </div>
                                        )}
                                        {job.userId && (
                                            <div className="flex items-center gap-2 sm:gap-3">
                                                <div className="bg-purple-100 p-2 sm:p-3 rounded-full flex-shrink-0">
                                                    <FaUser className="text-purple-600 text-sm sm:text-base" />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-xs sm:text-sm text-gray-500">User ID</p>
                                                    <p className="text-xs sm:text-sm font-semibold text-gray-800 break-words">{job.userId}</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Salary Details */}
                                {job.salaryRange && (
                                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl sm:rounded-2xl p-4 sm:p-5 lg:p-6 border border-green-100">
                                        <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-3 sm:mb-4">Salary Details</h3>
                                        <div className="space-y-2 sm:space-y-3">
                                            <div className="flex justify-between items-center">
                                                <span className="text-xs sm:text-sm text-gray-600">Minimum:</span>
                                                <span className="text-sm sm:text-base font-bold text-gray-800">
                                                    {job.salaryRange.currency || '$'}{job.salaryRange.min?.toLocaleString() || 0}
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-xs sm:text-sm text-gray-600">Maximum:</span>
                                                <span className="text-sm sm:text-base font-bold text-gray-800">
                                                    {job.salaryRange.currency || '$'}{job.salaryRange.max?.toLocaleString() || 0}
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center pt-2 border-t border-green-200">
                                                <span className="text-xs sm:text-sm text-gray-600">Currency:</span>
                                                <span className="text-sm sm:text-base font-bold text-gray-800">{job.salaryRange.currency || 'USD'}</span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Category Details */}
                                {categoryObj && (
                                    <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl sm:rounded-2xl p-4 sm:p-5 lg:p-6 border border-orange-100">
                                        <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-3 sm:mb-4">Category</h3>
                                        <div className="space-y-2 sm:space-y-3">
                                            {categoryObj.name && (
                                                <div className="flex items-center gap-2">
                                                    <MdCategory className="text-orange-600 text-base sm:text-lg flex-shrink-0" />
                                                    <span className="text-sm sm:text-base font-semibold text-gray-800 break-words">{categoryObj.name}</span>
                                                </div>
                                            )}
                                            {categoryObj.subcategory && (
                                                <div className="flex items-center gap-2">
                                                    <MdWork className="text-orange-600 text-base sm:text-lg flex-shrink-0" />
                                                    <span className="text-sm sm:text-base text-gray-700 break-words">{categoryObj.subcategory}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Timeline */}
                                <div className="bg-gradient-to-br from-gray-50 to-blue-50 rounded-xl sm:rounded-2xl p-4 sm:p-5 lg:p-6 border border-gray-200">
                                    <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-3 sm:mb-4">Timeline</h3>
                                    <div className="space-y-2 sm:space-y-3">
                                        <div>
                                            <p className="text-xs sm:text-sm text-gray-500">Posted Date</p>
                                            <p className="text-xs sm:text-sm font-semibold text-gray-800 break-words">{postedDate}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs sm:text-sm text-gray-500">Last Updated</p>
                                            <p className="text-xs sm:text-sm font-semibold text-gray-800 break-words">{updatedDate}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default JobPostDetails;