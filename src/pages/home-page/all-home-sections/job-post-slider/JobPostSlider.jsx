import React, { useEffect, useState, useRef, useContext } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import { Link, useNavigate } from "react-router-dom";
import { FaMoneyBillWave, FaCalendarAlt, FaStar, FaBookmark, FaRegBookmark } from "react-icons/fa";
import { HiOutlineLocationMarker } from "react-icons/hi";
import { MdKeyboardArrowRight } from "react-icons/md";
import { CiSearch, CiCalendar } from "react-icons/ci";
import './jobPostSlider.css'
import { authContext } from "../../../../all-contextApi/auth-context/AuthProviderFirebase";
import axios from "axios";

const JobPostSlider = () => {
    const { user } = useContext(authContext);
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isBeginning, setIsBeginning] = useState(true);
    const [isEnd, setIsEnd] = useState(false);
    const [savedPosts, setSavedPosts] = useState(new Set()); // Track saved posts
    const [savingPost, setSavingPost] = useState(null); // Track currently saving post
    const swiperRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                setLoading(true);
                const res = await fetch(
                    "https://zilloway-server-with-ver.vercel.app/api/for-job/get-all-job-post?limit=10"
                );
                const data = await res.json();
                if (res.ok) {
                    setJobs(data.users || []);
                } else {
                    console.error("Failed to fetch jobs", data);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchJobs();
        if (user?.uid) {
            fetchSavedPosts();
        }
    }, [user]);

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

    // const handleJobClick = (jobId, e) => {
    //     if (e) {
    //         e.stopPropagation();
    //     }
    //     navigate(`/job-post/${jobId}`);
    // };

    const handleSlideChange = (swiper) => {
        setIsBeginning(swiper.isBeginning);
        setIsEnd(swiper.isEnd);
    };

    const handlePrevClick = () => {
        if (swiperRef.current && !isBeginning) {
            swiperRef.current.slidePrev();
        }
    };

    const handleNextClick = () => {
        if (swiperRef.current && !isEnd) {
            swiperRef.current.slideNext();
        }
    };

    // Helper function to format number into K, M, B format
    const formatPrice = (num) => {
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

    if (loading)
        return (
            <div className="flex justify-center items-center h-80 text-xl font-semibold">
                Loading jobs...
            </div>
        );

    if (!jobs.length)
        return (
            <p className="text-center text-gray-500 text-lg">No jobs found.</p>
        );

    return (
        <div className="w-full mx-auto px-2 md:px-15 py-10 relative">
            {/* Header with title - Top right arrows removed */}
            <div className="flex justify-between items-center md:mb-6">
                <div className="flex flex-row items-center gap-4">
                    <h1 className="text-lg md:text-2xl font-bold text-gray-800">
                        Trending Job Posts
                    </h1>
                    <div>
                        <Link to={'/all-job-post'} className="text-blue-600 hover:text-blue-800 font-medium">
                            view all
                        </Link>
                    </div>
                </div>
                {/* Top right navigation container completely removed */}
            </div>

            {/* Swiper Container with relative positioning for custom arrows */}
            <div className="relative">
                {/* Custom Navigation Arrows - Positioned on sides of slider */}
                <div className="hidden md:block">
                    {/* Left Arrow - Completely hidden when at beginning */}
                    {!isBeginning && (
                        <button
                            onClick={handlePrevClick}
                            className="absolute left-0 top-1/2 transform -translate-y-1/2 z-10 w-12 h-12 flex items-center justify-center rounded-full cursor-pointer transition-all duration-300 shadow-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 hover:shadow-xl"
                            style={{ left: '-25px' }}
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                    )}

                    {/* Right Arrow - Completely hidden when at end */}
                    {!isEnd && (
                        <button
                            onClick={handleNextClick}
                            className="absolute right-0 top-1/2 transform -translate-y-1/2 z-10 w-12 h-12 flex items-center justify-center rounded-full cursor-pointer transition-all duration-300 shadow-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 hover:shadow-xl"
                            style={{ right: '-25px' }}
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    )}
                </div>

                {/* Swiper */}
                <Swiper
                    slidesPerView={2}
                    spaceBetween={2}
                    navigation={false}
                    pagination={false}
                    modules={[Navigation]}
                    onSwiper={(swiper) => {
                        swiperRef.current = swiper;
                        setIsBeginning(swiper.isBeginning);
                        setIsEnd(swiper.isEnd);
                    }}
                    onSlideChange={(swiper) => handleSlideChange(swiper)}
                    breakpoints={{
                        0: {
                            slidesPerView: 1,
                            spaceBetween: 3
                        },
                        640: {
                            slidesPerView: 3,
                            spaceBetween: 5
                        },
                        1024: {
                            slidesPerView: 3,
                            spaceBetween: 5
                        },
                        1280: {
                            slidesPerView: 3,
                            spaceBetween: 30
                        },
                    }}
                    className="rentPostSwiper"
                >
                    {jobs.map((job) => {
                        const isSaved = savedPosts.has(job._id);

                        return (
                            <SwiperSlide key={job._id}>
                                <div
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


                                    {/* Job Icon/Image Section */}
                                    <div className="relative w-full h-58 bg-linear-to-r from-blue-500 to-purple-600 flex items-center justify-center p-5 group-hover:from-blue-600 group-hover:to-purple-700 transition-all duration-300">
                                        <div className="text-white text-center">
                                            <FaMoneyBillWave className="text-4xl mx-auto mb-2 group-hover:scale-110 transition-transform duration-300" />
                                            <h3 className="text-lg font-semibold">Job Opportunity</h3>
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="px-12 py-1 pb-10">
                                        {/* Top section with JOB POST and location */}
                                        <div className="text-[11px] uppercase text-gray-500 font-medium flex justify-between items-center mb-1">
                                            <span className="text-caption text-neutral-500 text-[14px] uppercase tracking-wider">
                                                JOB POST
                                            </span>
                                            <span className="flex text-[12px] gap-1 items-center text-caption text-neutral-500">
                                                <HiOutlineLocationMarker className="text-black" />
                                                {typeof job.location === 'object'
                                                    ? (job.location.city || job.location.state || job.location.country || "Remote")
                                                    : (job.location || "Remote")}
                                            </span>
                                        </div>

                                        {/* Job Title */}
                                        <h2 className="text-2xl font-semibold text-title text-neutral-900 mb-3 group-hover:text-blue-600 transition-colors duration-300 capitalize roboto_flex">
                                            {job.jobTitle || "Untitled Job"}
                                        </h2>

                                        {/* Salary and rating section */}
                                        <div className="flex flex-row justify-between">
                                            <div className="text-4xl mb-2 text-headline text-neutral-900 font-light">
                                                ${job.salaryRange ? formatPrice(job.salaryRange.min) : "0"}
                                                {job.salaryRange?.max && (
                                                    <span className="text-sm text-gray-500 ml-1">
                                                        - ${formatPrice(job.salaryRange.max)}
                                                    </span>
                                                )}
                                            </div>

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
                            </SwiperSlide>
                        );
                    })}
                </Swiper>
            </div>
        </div>
    );
};

export default JobPostSlider;