import { useContext, useState, useEffect } from "react";
import { authContext } from "../../all-contextApi/auth-context/AuthProviderFirebase";
import axios from "axios";
import { useNavigate } from "react-router-dom"; // React Router ব্যবহার করুন

const BookmarkPost = () => {
    const { user, userProfile } = useContext(authContext);
    const [savedPosts, setSavedPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate(); // React Router hook

    // Fetch user's saved posts
    const fetchSavedPosts = async () => {
        if (!user?.uid) return;

        try {
            setLoading(true);
            const response = await axios.get(`https://zilloway-server-with-ver.vercel.app/api/bookmark/user-saved-posts-with-details/${user.uid}`);

            if (response.data.success) {
                setSavedPosts(response.data.data);
                ("Fetched saved posts:", response.data.data);
            }
        } catch (err) {
            console.error("Error fetching saved posts:", err);
            setError("Failed to load saved posts");
        } finally {
            setLoading(false);
        }
    };

    // Remove post from bookmark
    const removeFromBookmark = async (postId, postType) => {
        try {
            const response = await axios.delete("https://zilloway-server-with-ver.vercel.app/api/bookmark/remove-saved-post", {
                data: {
                    userId: user.uid,
                    postId: postId,
                    postType: postType
                }
            });

            if (response.data.success) {
                // Remove from local state
                setSavedPosts(prev => prev.filter(post =>
                    !(post.postId === postId && post.postType === postType)
                ));
                alert("Post removed from bookmarks!");
            }
        } catch (err) {
            console.error("Error removing from bookmark:", err);
            alert("Failed to remove from bookmark");
        }
    };

    // Navigate to post details page
    const navigateToPostDetails = (postId, postType) => {
        switch (postType) {
            case 'rent':
                navigate(`/rent/${postId}`);
                break;
            case 'sell':
                navigate(`/sell-product/${postId}`);
                break;
            case 'job':
                navigate(`/job-post/${postId}`);
                break;
            default:
                console.warn(`Unknown post type: ${postType}`);
                break;
        }
    };

    useEffect(() => {
        if (user?.uid) {
            fetchSavedPosts();
        }
    }, [user?.uid]);

    // Format currency
    const formatCurrency = (amount) => {
        if (!amount) return "N/A";
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(parseFloat(amount));
    };

    // Get primary image
    const getPrimaryImage = (images) => {
        if (!images || images.length === 0) return null;
        const primary = images.find(img => img.isPrimary);
        return primary ? primary.url : images[0].url;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-center items-center h-64">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                            <p className="mt-4 text-gray-600">Loading your saved posts...</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                        <div className="text-red-600 mb-2">
                            <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <h3 className="text-red-800 text-lg font-medium">{error}</h3>
                        <button
                            onClick={fetchSavedPosts}
                            className="mt-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Group posts by type
    const groupedPosts = {
        rent: savedPosts.filter(post => post.postType === 'rent' && post.postDetails),
        sell: savedPosts.filter(post => post.postType === 'sell' && post.postDetails),
        job: savedPosts.filter(post => post.postType === 'job' && post.postDetails)
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Your Saved Posts</h1>
                    <p className="text-gray-600 mt-2">Manage all your bookmarked posts in one place</p>
                </div>

                {savedPosts.length === 0 ? (
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                        <div className="text-gray-400 mb-4">
                            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No saved posts yet</h3>
                        <p className="text-gray-500">Start saving posts to see them here!</p>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {/* Rent Posts */}
                        {groupedPosts.rent.length > 0 && (
                            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                                <div className="bg-blue-50 px-6 py-4 border-b border-blue-100">
                                    <h2 className="text-xl font-semibold text-blue-900 flex items-center">
                                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                                        </svg>
                                        Rent Posts ({groupedPosts.rent.length})
                                    </h2>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
                                    {groupedPosts.rent.map((post) => (
                                        <div key={`${post.postId}-${post.postType}`} className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow duration-200 bg-white">
                                            {/* Image */}
                                            {post.postDetails?.photos?.[0] && (
                                                <div className="relative h-48 bg-gray-200">
                                                    <img
                                                        src={getPrimaryImage(post.postDetails.photos)}
                                                        alt={post.postDetails.postingTitle}
                                                        className="w-full h-full object-cover"
                                                    />
                                                    {post.postDetails.isPremium && (
                                                        <span className="absolute top-2 left-2 bg-yellow-500 text-white px-2 py-1 rounded text-xs font-medium">
                                                            Premium
                                                        </span>
                                                    )}
                                                </div>
                                            )}

                                            <div className="p-4">
                                                <div className="flex justify-between items-start mb-3">
                                                    <h3 className="font-semibold text-gray-900 text-lg line-clamp-2">
                                                        {post.postDetails?.postingTitle || `Rent Post`}
                                                    </h3>
                                                    <button
                                                        className="text-red-600 hover:text-red-800 p-1 rounded-full hover:bg-red-50 transition-colors duration-200 shrink-0 ml-2"
                                                        onClick={() => removeFromBookmark(post.postId, 'rent')}
                                                        title="Remove from saved"
                                                    >
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                    </button>
                                                </div>

                                                {/* Price */}
                                                {post.postDetails?.monthlyRent && (
                                                    <p className="text-2xl font-bold text-blue-600 mb-2">
                                                        {formatCurrency(post.postDetails.monthlyRent)}/month
                                                    </p>
                                                )}

                                                {/* Location */}
                                                {post.postDetails?.state && (
                                                    <p className="text-gray-600 mb-2 flex items-center text-sm">
                                                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                        </svg>
                                                        {post.postDetails.state.city}, {post.postDetails.state.state}
                                                    </p>
                                                )}

                                                {/* Property Details */}
                                                <div className="grid grid-cols-2 gap-2 text-sm text-gray-600 mb-3">
                                                    {post.postDetails?.bedrooms && (
                                                        <span>🛏️ {post.postDetails.bedrooms} Bed</span>
                                                    )}
                                                    {post.postDetails?.bathrooms && (
                                                        <span>🚿 {post.postDetails.bathrooms} Bath</span>
                                                    )}
                                                    {post.postDetails?.squareFootage && (
                                                        <span>📐 {post.postDetails.squareFootage} sq ft</span>
                                                    )}
                                                </div>

                                                <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                                                    <span className="text-xs text-gray-500">
                                                        Saved: {new Date(post.savedAt).toLocaleDateString()}
                                                    </span>
                                                    <button
                                                        className="bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors duration-200 text-sm font-medium"
                                                        onClick={() => navigateToPostDetails(post.postId, 'rent')}
                                                    >
                                                        View Details
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Sell Posts */}
                        {groupedPosts.sell.length > 0 && (
                            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                                <div className="bg-green-50 px-6 py-4 border-b border-green-100">
                                    <h2 className="text-xl font-semibold text-green-900 flex items-center">
                                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        Sell Posts ({groupedPosts.sell.length})
                                    </h2>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
                                    {groupedPosts.sell.map((post) => (
                                        <div key={`${post.postId}-${post.postType}`} className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow duration-200 bg-white">
                                            {/* Image */}
                                            {post.postDetails?.images?.[0] && (
                                                <div className="relative h-48 bg-gray-200">
                                                    <img
                                                        src={getPrimaryImage(post.postDetails.images)}
                                                        alt={post.postDetails.productName}
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                            )}

                                            <div className="p-4">
                                                <div className="flex justify-between items-start mb-3">
                                                    <h3 className="font-semibold text-gray-900 text-lg line-clamp-2">
                                                        {post.postDetails?.productName || `Product for Sale`}
                                                    </h3>
                                                    <button
                                                        className="text-red-600 hover:text-red-800 p-1 rounded-full hover:bg-red-50 transition-colors duration-200 shrink-0 ml-2"
                                                        onClick={() => removeFromBookmark(post.postId, 'sell')}
                                                        title="Remove from saved"
                                                    >
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                    </button>
                                                </div>

                                                {/* Price */}
                                                {post.postDetails?.price && (
                                                    <p className="text-2xl font-bold text-green-600 mb-2">
                                                        {formatCurrency(post.postDetails.price)}
                                                        {post.postDetails.negotiable && (
                                                            <span className="text-sm font-normal text-gray-500 ml-2">(Negotiable)</span>
                                                        )}
                                                    </p>
                                                )}

                                                {/* Product Details */}
                                                <div className="space-y-1 text-sm text-gray-600 mb-3">
                                                    {post.postDetails?.brand && (
                                                        <p><span className="font-medium">Brand:</span> {post.postDetails.brand}</p>
                                                    )}
                                                    {post.postDetails?.condition && (
                                                        <p><span className="font-medium">Condition:</span> {post.postDetails.condition}</p>
                                                    )}
                                                </div>

                                                {/* Description */}
                                                {post.postDetails?.description && (
                                                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                                                        {post.postDetails.description}
                                                    </p>
                                                )}

                                                <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                                                    <span className="text-xs text-gray-500">
                                                        Saved: {new Date(post.savedAt).toLocaleDateString()}
                                                    </span>
                                                    <button
                                                        className="bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors duration-200 text-sm font-medium"
                                                        onClick={() => navigateToPostDetails(post.postId, 'sell')}
                                                    >
                                                        View Details
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Job Posts */}
                        {groupedPosts.job.length > 0 && (
                            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                                <div className="bg-purple-50 px-6 py-4 border-b border-purple-100">
                                    <h2 className="text-xl font-semibold text-purple-900 flex items-center">
                                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                        </svg>
                                        Job Posts ({groupedPosts.job.length})
                                    </h2>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
                                    {groupedPosts.job.map((post) => (
                                        <div key={`${post.postId}-${post.postType}`} className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow duration-200 bg-white">
                                            {/* Image */}
                                            {post.postDetails?.images?.[0] && (
                                                <div className="relative h-48 bg-gray-200">
                                                    <img
                                                        src={getPrimaryImage(post.postDetails.images)}
                                                        alt={post.postDetails.jobTitle}
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                            )}

                                            <div className="p-4">
                                                <div className="flex justify-between items-start mb-3">
                                                    <h3 className="font-semibold text-gray-900 text-lg line-clamp-2">
                                                        {post.postDetails?.jobTitle || `Job Opportunity`}
                                                    </h3>
                                                    <button
                                                        className="text-red-600 hover:text-red-800 p-1 rounded-full hover:bg-red-50 transition-colors duration-200 shrink-0 ml-2"
                                                        onClick={() => removeFromBookmark(post.postId, 'job')}
                                                        title="Remove from saved"
                                                    >
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                    </button>
                                                </div>

                                                {/* Job Details */}
                                                <div className="space-y-2 text-sm text-gray-600 mb-3">
                                                    {post.postDetails?.jobDescription && (
                                                        <p className="line-clamp-2">{post.postDetails.jobDescription}</p>
                                                    )}

                                                    {post.postDetails?.jobRequirements && (
                                                        <p className="line-clamp-2 text-xs">
                                                            <span className="font-medium">Requirements:</span> {post.postDetails.jobRequirements}
                                                        </p>
                                                    )}
                                                </div>

                                                {/* Status */}
                                                <div className="flex justify-between items-center mb-3">
                                                    {post.postDetails?.status && (
                                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${post.postDetails.status === 'approved'
                                                            ? 'bg-green-100 text-green-800'
                                                            : 'bg-yellow-100 text-yellow-800'
                                                            }`}>
                                                            {post.postDetails.status}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                                                    <span className="text-xs text-gray-500">
                                                        Saved: {new Date(post.savedAt).toLocaleDateString()}
                                                    </span>
                                                    <button
                                                        className="bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 transition-colors duration-200 text-sm font-medium"
                                                        onClick={() => navigateToPostDetails(post.postId, 'job')}
                                                    >
                                                        View Details
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default BookmarkPost;