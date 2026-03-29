import { useContext, useEffect, useState } from "react";
import { authContext } from "../../all-contextApi/auth-context/AuthProviderFirebase";
import axios from "axios";
import { FaEdit, FaTrash, FaHome, FaShoppingCart, FaCalendarAlt, FaDollarSign, FaBed, FaBath, FaRulerCombined, FaParking, FaPaw, FaMapMarkerAlt, FaSave, FaTimes, FaCamera, FaImage, FaBriefcase, FaUserTie, FaBuilding, FaSearch, FaClock, FaCheckCircle, FaList, FaFilter, FaEye, FaEyeSlash, FaChevronDown } from "react-icons/fa";
import { useNavigate } from "react-router-dom"; // Import useNavigate

const MyPost = () => {
    const { user } = useContext(authContext);
    const navigate = useNavigate(); // Add navigate
    const [activeTab, setActiveTab] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [posts, setPosts] = useState({
        rentPosts: [],
        sellPosts: [],
        jobPosts: [],
        allPosts: []
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editingPost, setEditingPost] = useState(null);
    const [editFormData, setEditFormData] = useState({});
    const [selectedImages, setSelectedImages] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [deletingImages, setDeletingImages] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        approved: 0,
        rent: { total: 0, pending: 0, approved: 0 },
        sell: { total: 0, pending: 0, approved: 0 },
        job: { total: 0, pending: 0, approved: 0 }
    });

    // URL-friendly string তৈরি করার ফাংশন
    const formatUrlSegment = (text) => {
        if (!text) return 'unknown';
        return text.toString()
            .toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^\w-]+/g, '')
            .replace(/--+/g, '-')
            .replace(/^-+|-+$/g, '');
    };

    // Rent Post থেকে state এবং city বের করার ফাংশন
    const getRentStateAndCity = (post) => {
        let state = 'unknown';
        let city = 'unknown';

        if (post.state) {
            if (typeof post.state === 'object') {
                state = formatUrlSegment(post.state.state || post.state);
                city = formatUrlSegment(post.state.city || post.city || 'unknown');
            } else {
                state = formatUrlSegment(post.state);
                city = formatUrlSegment(post.city || 'unknown');
            }
        } else if (post.location) {
            if (typeof post.location === 'object') {
                state = formatUrlSegment(post.location.state || 'unknown');
                city = formatUrlSegment(post.location.city || 'unknown');
            }
        }

        return { state, city };
    };

    // Sell Post থেকে city বের করার ফাংশন
    const getSellCity = (post) => {
        let city = 'unknown';

        if (post.sellingLocation) {
            city = formatUrlSegment(post.sellingLocation);
        } else if (post.location) {
            if (typeof post.location === 'object') {
                city = formatUrlSegment(post.location.address || post.location.city || 'unknown');
            } else if (typeof post.location === 'string') {
                city = formatUrlSegment(post.location);
            }
        } else if (post.city) {
            city = formatUrlSegment(post.city);
        }

        return city;
    };

    // Job Post থেকে state এবং city বের করার ফাংশন
    const getJobStateAndCity = (post) => {
        let state = 'unknown';
        let city = 'unknown';

        if (post.location) {
            if (typeof post.location === 'object') {
                const address = post.location.address || '';
                const parts = address.split(',').map(p => p.trim());
                if (parts.length >= 2) {
                    city = formatUrlSegment(parts[0]);
                    state = formatUrlSegment(parts[1]);
                } else {
                    city = formatUrlSegment(address);
                }
            } else if (typeof post.location === 'string') {
                const parts = post.location.split(',').map(p => p.trim());
                if (parts.length >= 2) {
                    city = formatUrlSegment(parts[0]);
                    state = formatUrlSegment(parts[1]);
                } else {
                    city = formatUrlSegment(post.location);
                }
            }
        }

        return { state, city };
    };

    useEffect(() => {
        if (user?.uid) {
            fetchMyPosts();
        }
    }, [user]);

    useEffect(() => {
        calculateStats();
    }, [posts]);

    const calculateStats = () => {
        const allPosts = posts.allPosts || [];
        const rentPosts = posts.rentPosts || [];
        const sellPosts = posts.sellPosts || [];
        const jobPosts = posts.jobPosts || [];

        const newStats = {
            total: allPosts.length,
            pending: allPosts.filter(post => {
                if (!post) return false;
                if (post.postType === 'sell') {
                    return post.isApprove === false || post.isApprove === "pending" || post.isApprove === null || post.isApprove === undefined;
                } else {
                    return post.status === "pending";
                }
            }).length,
            approved: allPosts.filter(post => {
                if (!post) return false;
                if (post.postType === 'sell') {
                    return post.isApprove === true || post.isApprove === "approved";
                } else {
                    return post.status === "approved";
                }
            }).length,
            rent: {
                total: rentPosts.length,
                pending: rentPosts.filter(post => post && post.status === "pending").length,
                approved: rentPosts.filter(post => post && post.status === "approved").length
            },
            sell: {
                total: sellPosts.length,
                pending: sellPosts.filter(post => post && (post.isApprove === false || post.isApprove === "pending" || post.isApprove === null || post.isApprove === undefined)).length,
                approved: sellPosts.filter(post => post && (post.isApprove === true || post.isApprove === "approved")).length
            },
            job: {
                total: jobPosts.length,
                pending: jobPosts.filter(post => post && post.status === "pending").length,
                approved: jobPosts.filter(post => post && post.status === "approved").length
            }
        };

        setStats(newStats);
    };

    const fetchMyPosts = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await axios.get(
                `https://zilloway-server-with-ver.vercel.app/api/my-post/get-all-my-posts/${user.uid}`
            );

            if (response.data.success) {
                setPosts(response.data.data);
            } else {
                setError("Failed to fetch posts");
            }
        } catch (error) {
            console.error("Error fetching posts:", error);
            setError("Failed to load your posts");
        } finally {
            setLoading(false);
        }
    };

    // আপডেটেড handlePostClick ফাংশন - state/city সহ URL এ নেভিগেট করে
    const handlePostClick = (post, e) => {
        if (e.target.closest('button')) {
            return;
        }

        if (!post || !post._id) return;

        if (post.postType === 'rent') {
            const { state, city } = getRentStateAndCity(post);
            navigate(`/rent/${state}/${city}/${post._id}`);
        }
        else if (post.postType === 'sell') {
            const city = getSellCity(post);
            navigate(`/sell-product/${city}/${post._id}`);
        }
        else if (post.postType === 'job') {
            const { state, city } = getJobStateAndCity(post);
            navigate(`/job/${state}/${city}/${post._id}`);
        }
    };

    const handleDeletePost = async (postId, postType) => {
        if (!window.confirm("Are you sure you want to delete this post? This action cannot be undone.")) {
            return;
        }

        try {
            const endpoint = postType === 'rent'
                ? `/delete-rent-post/${postId}`
                : postType === 'sell'
                    ? `/delete-sell-post/${postId}`
                    : `/delete-job-post/${postId}`;

            const response = await axios.delete(
                `https://zilloway-server-with-ver.vercel.app/api/my-post${endpoint}`
            );

            if (response.data.success) {
                if (postType === 'rent') {
                    setPosts(prev => ({
                        ...prev,
                        rentPosts: prev.rentPosts.filter(post => post._id !== postId),
                        allPosts: prev.allPosts.filter(post => post._id !== postId)
                    }));
                } else if (postType === 'sell') {
                    setPosts(prev => ({
                        ...prev,
                        sellPosts: prev.sellPosts.filter(post => post._id !== postId),
                        allPosts: prev.allPosts.filter(post => post._id !== postId)
                    }));
                } else {
                    setPosts(prev => ({
                        ...prev,
                        jobPosts: prev.jobPosts.filter(post => post._id !== postId),
                        allPosts: prev.allPosts.filter(post => post._id !== postId)
                    }));
                }

                alert("Post deleted successfully!");
            } else {
                alert("Failed to delete post");
            }
        } catch (error) {
            console.error("Error deleting post:", error);
            alert("Failed to delete post");
        }
    };

    const handleEditPost = (post) => {
        setEditingPost(post._id);
        setEditFormData({ ...post });
        setSelectedImages([]);
        setImagePreviews([]);
    };

    const handleCancelEdit = () => {
        setEditingPost(null);
        setEditFormData({});
        setSelectedImages([]);
        setImagePreviews([]);
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setEditFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        setSelectedImages(files);

        const previews = files.map(file => URL.createObjectURL(file));
        setImagePreviews(previews);
    };

    const removeImagePreview = (index) => {
        const newPreviews = [...imagePreviews];
        const newImages = [...selectedImages];

        URL.revokeObjectURL(newPreviews[index]);
        newPreviews.splice(index, 1);
        newImages.splice(index, 1);

        setImagePreviews(newPreviews);
        setSelectedImages(newImages);
    };

    const handleDeleteImage = async (postId, postType, imageIndex, imagePublicId) => {
        if (!window.confirm("Are you sure you want to delete this image?")) {
            return;
        }

        try {
            setDeletingImages(prev => [...prev, imagePublicId]);

            const endpoint = postType === 'rent'
                ? `/delete-rent-post-image/${postId}`
                : postType === 'sell'
                    ? `/delete-sell-post-image/${postId}`
                    : `/delete-job-post-image/${postId}`;

            const response = await axios.put(
                `https://zilloway-server-with-ver.vercel.app/api/my-post${endpoint}`,
                { imagePublicId, imageIndex }
            );

            if (response.data.success) {
                if (postType === 'rent') {
                    setPosts(prev => ({
                        ...prev,
                        rentPosts: prev.rentPosts.map(post =>
                            post._id === postId
                                ? {
                                    ...post,
                                    photos: post.photos.filter((_, index) => index !== imageIndex)
                                }
                                : post
                        ),
                        allPosts: prev.allPosts.map(post =>
                            post._id === postId && post.postType === 'rent'
                                ? {
                                    ...post,
                                    photos: post.photos.filter((_, index) => index !== imageIndex)
                                }
                                : post
                        )
                    }));
                } else if (postType === 'sell') {
                    setPosts(prev => ({
                        ...prev,
                        sellPosts: prev.sellPosts.map(post =>
                            post._id === postId
                                ? {
                                    ...post,
                                    images: post.images.filter((_, index) => index !== imageIndex)
                                }
                                : post
                        ),
                        allPosts: prev.allPosts.map(post =>
                            post._id === postId && post.postType === 'sell'
                                ? {
                                    ...post,
                                    images: post.images.filter((_, index) => index !== imageIndex)
                                }
                                : post
                        )
                    }));
                } else {
                    setPosts(prev => ({
                        ...prev,
                        jobPosts: prev.jobPosts.map(post =>
                            post._id === postId
                                ? {
                                    ...post,
                                    images: post.images.filter((_, index) => index !== imageIndex)
                                }
                                : post
                        ),
                        allPosts: prev.allPosts.map(post =>
                            post._id === postId && post.postType === 'job'
                                ? {
                                    ...post,
                                    images: post.images.filter((_, index) => index !== imageIndex)
                                }
                                : post
                        )
                    }));
                }

                alert("Image deleted successfully!");
            } else {
                alert("Failed to delete image");
            }
        } catch (error) {
            console.error("Error deleting image:", error);
            alert("Failed to delete image");
        } finally {
            setDeletingImages(prev => prev.filter(id => id !== imagePublicId));
        }
    };

    const handleSaveEdit = async (postId, postType) => {
        try {
            const endpoint = postType === 'rent'
                ? `/update-rent-post/${postId}`
                : postType === 'sell'
                    ? `/update-sell-post/${postId}`
                    : `/update-job-post/${postId}`;

            const formData = new FormData();

            Object.keys(editFormData).forEach(key => {
                if (key !== 'photos' && key !== 'images' && key !== 'state' && key !== 'location') {
                    formData.append(key, editFormData[key]);
                }
            });

            // Handle nested objects properly
            if (editFormData.state && typeof editFormData.state === 'object') {
                Object.keys(editFormData.state).forEach(key => {
                    formData.append(`state.${key}`, editFormData.state[key] || '');
                });
            }

            if (editFormData.location && typeof editFormData.location === 'object') {
                Object.keys(editFormData.location).forEach(key => {
                    formData.append(`location.${key}`, editFormData.location[key] || '');
                });
            }

            if (selectedImages.length > 0) {
                selectedImages.forEach((image) => {
                    formData.append(postType === 'rent' ? 'photos' : 'images', image);
                });
            }

            const response = await axios.put(
                `https://zilloway-server-with-ver.vercel.app/api/my-post${endpoint}`,
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );

            if (response.data.success) {
                await fetchMyPosts();
                setEditingPost(null);
                setEditFormData({});
                setSelectedImages([]);
                setImagePreviews([]);
                alert("Post updated successfully!");
            } else {
                alert("Failed to update post");
            }
        } catch (error) {
            console.error("Error updating post:", error);
            alert("Failed to update post");
        }
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-IN').format(price || 0);
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getPostLocation = (post) => {
        try {
            if (!post) return '';

            if (post.postType === 'rent' && post.state) {
                if (typeof post.state === 'object') {
                    const city = post.state.city || '';
                    const streetAddress = post.state.streetAddress || '';
                    return `${city} ${streetAddress}`.toLowerCase().trim();
                } else if (typeof post.state === 'string') {
                    return post.state.toLowerCase().trim();
                }
            }

            if (post.postType === 'sell' && post.location) {
                if (typeof post.location === 'object') {
                    const address = post.location?.address || '';
                    return address.toLowerCase().trim();
                } else if (typeof post.location === 'string') {
                    return post.location.toLowerCase().trim();
                }
            }

            if (post.postType === 'job' && post.location) {
                if (typeof post.location === 'object') {
                    return post.location?.address?.toLowerCase().trim() || '';
                } else if (typeof post.location === 'string') {
                    return post.location.toLowerCase().trim();
                }
            }

            return '';
        } catch (error) {
            console.error('Error getting post location:', error, post);
            return '';
        }
    };

    const getDisplayPosts = () => {
        let filteredPosts = [];

        switch (activeTab) {
            case 'rent':
                filteredPosts = (posts.rentPosts || []).map(post => ({ ...post, postType: 'rent' }));
                break;
            case 'sell':
                filteredPosts = (posts.sellPosts || []).map(post => ({ ...post, postType: 'sell' }));
                break;
            case 'job':
                filteredPosts = (posts.jobPosts || []).map(post => ({ ...post, postType: 'job' }));
                break;
            default:
                filteredPosts = posts.allPosts || [];
        }

        if (statusFilter !== "all") {
            filteredPosts = filteredPosts.filter(post => {
                if (!post) return false;
                if (post.postType === 'sell') {
                    if (statusFilter === "approved") {
                        return post.isApprove === true || post.isApprove === "approved";
                    } else if (statusFilter === "pending") {
                        return post.isApprove === false || post.isApprove === "pending" || post.isApprove === null || post.isApprove === undefined;
                    }
                } else {
                    return post.status === statusFilter;
                }
                return false;
            });
        }

        if (searchTerm.trim()) {
            const searchLower = searchTerm.toLowerCase().trim();
            filteredPosts = filteredPosts.filter(post => {
                if (!post) return false;
                const location = getPostLocation(post);
                return location && location.includes(searchLower);
            });
        }

        return filteredPosts;
    };

    const clearSearch = () => {
        setSearchTerm("");
    };

    const clearStatusFilter = () => {
        setStatusFilter("all");
    };

    const clearAllFilters = () => {
        setSearchTerm("");
        setStatusFilter("all");
        setActiveTab("all");
    };

    const StatusBadge = ({ post }) => {
        if (!post) return null;

        let status;
        let statusText = "";
        let bgColor = "";
        let icon = null;

        if (post.postType === 'sell') {
            if (post.isApprove === true || post.isApprove === "approved") {
                status = "approved";
                statusText = "Approved";
                bgColor = "bg-green-100 text-green-800";
                icon = <FaCheckCircle className="mr-1.5" />;
            } else {
                status = "pending";
                statusText = "Pending";
                bgColor = "bg-yellow-100 text-yellow-800";
                icon = <FaClock className="mr-1.5" />;
            }
        } else {
            status = post.status || "pending";
            if (status === "approved") {
                statusText = "Approved";
                bgColor = "bg-green-100 text-green-800";
                icon = <FaCheckCircle className="mr-1.5" />;
            } else {
                statusText = "Pending";
                bgColor = "bg-yellow-100 text-yellow-800";
                icon = <FaClock className="mr-1.5" />;
            }
        }

        return (
            <span className={`${bgColor} px-3 py-1 rounded-full text-xs font-medium flex items-center shadow-sm`}>
                {icon}
                {statusText}
            </span>
        );
    };

    const StatCard = ({ title, count, icon, color, subTitle }) => (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between">
                <div className="flex-1">
                    <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
                    <p className={`text-3xl font-bold ${color} mb-2`}>{count}</p>
                    {subTitle && (
                        <p className="text-xs text-gray-500 font-medium">{subTitle}</p>
                    )}
                </div>
                <div className={`p-3 rounded-full ${color.replace('text', 'bg').split('-')[0] + '-100'} ${color}`}>
                    {icon}
                </div>
            </div>
        </div>
    );

    const RentPostCard = ({ post }) => {
        if (!post) return null;

        const mainImage = post.photos?.find(img => img.isPrimary)?.url || post.photos?.[0]?.url;

        // Get location string safely
        const getLocationString = () => {
            if (!post.state) return '';
            if (typeof post.state === 'object') {
                return `${post.state.streetAddress?.split(',')[0] || ''}, ${post.state.city || ''}`;
            }
            return post.state;
        };

        if (editingPost === post._id) {
            return (
                <div className="bg-white rounded-2xl shadow-2xl border-2 border-blue-400 overflow-hidden transform transition-all duration-300 hover:shadow-3xl">
                    <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 text-white font-bold flex justify-between items-center">
                        <span className="flex items-center text-lg">
                            🏠 Editing Rent Post
                        </span>
                        <StatusBadge post={post} />
                    </div>

                    <div className="p-6">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-800 mb-3">
                                    Update Images
                                </label>
                                <div className="border-2 border-dashed border-blue-200 rounded-xl p-6 text-center bg-blue-50 hover:bg-blue-100 transition-colors duration-200">
                                    <input
                                        type="file"
                                        multiple
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="hidden"
                                        id="rent-image-upload"
                                    />
                                    <label
                                        htmlFor="rent-image-upload"
                                        className="cursor-pointer flex flex-col items-center justify-center"
                                    >
                                        <FaCamera className="text-3xl text-blue-400 mb-3" />
                                        <span className="text-sm font-medium text-gray-700">
                                            Click to upload new images
                                        </span>
                                        <span className="text-xs text-gray-500 mt-1">
                                            (Will replace all existing images)
                                        </span>
                                    </label>
                                </div>

                                {imagePreviews.length > 0 && (
                                    <div className="mt-4">
                                        <h4 className="text-sm font-semibold text-gray-800 mb-3">New Images:</h4>
                                        <div className="grid grid-cols-3 gap-3">
                                            {imagePreviews.map((preview, index) => (
                                                <div key={index} className="relative group">
                                                    <img
                                                        src={preview}
                                                        alt={`Preview ${index + 1}`}
                                                        className="w-full h-24 object-cover rounded-lg shadow-md"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => removeImagePreview(index)}
                                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600 transition-all duration-200 shadow-lg"
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {!imagePreviews.length && post.photos && post.photos.length > 0 && (
                                    <div className="mt-4">
                                        <h4 className="text-sm font-semibold text-gray-800 mb-3">Current Images:</h4>
                                        <div className="grid grid-cols-3 gap-3">
                                            {post.photos.map((photo, index) => (
                                                <div key={index} className="relative group">
                                                    <img
                                                        src={photo.url}
                                                        alt={`Current ${index + 1}`}
                                                        className="w-full h-24 object-cover rounded-lg shadow-md group-hover:opacity-75 transition-opacity duration-200"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteImage(post._id, 'rent', index, photo.publicId)}
                                                        disabled={deletingImages.includes(photo.publicId)}
                                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600 transition-all duration-200 shadow-lg"
                                                    >
                                                        {deletingImages.includes(photo.publicId) ? '⋯' : '×'}
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                        <p className="text-xs text-gray-500 mt-2 text-center">
                                            Click × to delete individual images
                                        </p>
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-800 mb-2">Title</label>
                                    <input
                                        type="text"
                                        name="postingTitle"
                                        value={editFormData.postingTitle || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-800 mb-2">Housing Type</label>
                                    <select
                                        name="housingType"
                                        value={editFormData.housingType || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                    >
                                        <option value="apartment">Apartment</option>
                                        <option value="house">House</option>
                                        <option value="condo">Condo</option>
                                        <option value="townhouse">Townhouse</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-800 mb-2">Monthly Rent ($)</label>
                                    <input
                                        type="number"
                                        name="monthlyRent"
                                        value={editFormData.monthlyRent || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-800 mb-2">Deposit ($)</label>
                                    <input
                                        type="number"
                                        name="securityDeposit"
                                        value={editFormData.securityDeposit || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-800 mb-2">Bedrooms</label>
                                    <select
                                        name="bedrooms"
                                        value={editFormData.bedrooms || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                    >
                                        <option value="1">1</option>
                                        <option value="2">2</option>
                                        <option value="3">3</option>
                                        <option value="4+">4+</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-800 mb-2">Bathrooms</label>
                                    <select
                                        name="bathrooms"
                                        value={editFormData.bathrooms || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                    >
                                        <option value="1">1</option>
                                        <option value="2">2</option>
                                        <option value="3">3</option>
                                        <option value="4+">4+</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-800 mb-2">Laundry</label>
                                    <select
                                        name="laundry"
                                        value={editFormData.laundry || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                    >
                                        <option value="in-unit">In Unit</option>
                                        <option value="in-building">In Building</option>
                                        <option value="none">None</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-800 mb-2">Parking</label>
                                    <select
                                        name="parking"
                                        value={editFormData.parking || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                    >
                                        <option value="off-street">Off Street</option>
                                        <option value="street">Street</option>
                                        <option value="garage">Garage</option>
                                        <option value="none">None</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-800 mb-2">Square Footage</label>
                                <input
                                    type="text"
                                    name="squareFootage"
                                    value={editFormData.squareFootage || ''}
                                    onChange={handleInputChange}
                                    className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                    placeholder="e.g., 1200"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-800 mb-2">Description</label>
                                <textarea
                                    name="description"
                                    value={editFormData.description || ''}
                                    onChange={handleInputChange}
                                    rows="4"
                                    className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        name="petsAllowed"
                                        checked={editFormData.petsAllowed === "Yes"}
                                        onChange={(e) => handleInputChange({
                                            target: {
                                                name: 'petsAllowed',
                                                value: e.target.checked ? "Yes" : "No"
                                            }
                                        })}
                                        className="mr-3 w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                                    />
                                    <label className="text-sm font-medium text-gray-700">Pets Allowed</label>
                                </div>
                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        name="petPolicyNegotiable"
                                        checked={editFormData.petPolicyNegotiable || false}
                                        onChange={handleInputChange}
                                        className="mr-3 w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                                    />
                                    <label className="text-sm font-medium text-gray-700">Pet Policy Negotiable</label>
                                </div>
                            </div>
                        </div>

                        <div className="flex space-x-3 mt-6">
                            <button
                                onClick={() => handleSaveEdit(post._id, 'rent')}
                                className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white py-3 px-4 rounded-xl font-semibold transition-all duration-200 transform hover:-translate-y-0.5 shadow-lg hover:shadow-xl flex items-center justify-center"
                            >
                                <FaSave className="mr-2" />
                                Save Changes
                            </button>
                            <button
                                onClick={handleCancelEdit}
                                className="flex-1 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white py-3 px-4 rounded-xl font-semibold transition-all duration-200 transform hover:-translate-y-0.5 shadow-lg hover:shadow-xl flex items-center justify-center"
                            >
                                <FaTimes className="mr-2" />
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <div
                className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 cursor-pointer transform hover:-translate-y-1"
                onClick={(e) => handlePostClick(post, e)}
            >
                <div className="bg-gradient-to-r from-green-500 to-green-600 px-6 py-4 text-white font-bold flex justify-between items-center">
                    <span className="flex items-center text-lg">
                        🏠 For Rent
                    </span>
                    <StatusBadge post={post} />
                </div>

                {mainImage ? (
                    <img
                        src={mainImage}
                        alt={post.postingTitle || 'Rent property'}
                        className="w-full h-56 object-cover"
                    />
                ) : (
                    <div className="w-full h-56 bg-gradient-to-r from-gray-100 to-gray-200 flex items-center justify-center text-gray-400">
                        <FaHome className="text-5xl opacity-50" />
                    </div>
                )}

                <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-3 capitalize line-clamp-2">
                        {post.postingTitle || 'Untitled'}
                    </h3>

                    {post.state && (
                        <div className="flex items-center text-sm text-gray-600 mb-4">
                            <FaMapMarkerAlt className="mr-2 text-red-500 shrink-0" />
                            <span className="truncate">{getLocationString()}</span>
                        </div>
                    )}

                    <div className="flex items-center justify-between mb-4">
                        <span className="text-2xl font-bold text-blue-600">
                            ${formatPrice(post.monthlyRent || 0)}
                            <span className="text-sm text-gray-500 font-normal ml-1">/month</span>
                        </span>
                        {post.securityDeposit && (
                            <span className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-full font-medium">
                                Deposit: ${formatPrice(post.securityDeposit)}
                            </span>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-4 text-sm text-gray-600">
                        <div className="flex items-center">
                            <FaBed className="mr-2 text-blue-500 shrink-0" />
                            <span>{post.bedrooms || 'N/A'} Bed</span>
                        </div>
                        <div className="flex items-center">
                            <FaBath className="mr-2 text-green-500 shrink-0" />
                            <span>{post.bathrooms || 'N/A'} Bath</span>
                        </div>
                        {post.squareFootage && (
                            <div className="flex items-center">
                                <FaRulerCombined className="mr-2 text-purple-500 shrink-0" />
                                <span>{post.squareFootage} sq ft</span>
                            </div>
                        )}
                        <div className="flex items-center">
                            <FaHome className="mr-2 text-orange-500 shrink-0" />
                            <span className="capitalize">{post.housingType || 'N/A'}</span>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-4">
                        {post.laundry && (
                            <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-medium">
                                🧺 {post.laundry}
                            </span>
                        )}
                        {post.parking && (
                            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-medium">
                                <FaParking className="inline mr-1" /> {post.parking}
                            </span>
                        )}
                        {post.petsAllowed === "Yes" && (
                            <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs font-medium">
                                <FaPaw className="inline mr-1" /> Pets
                            </span>
                        )}
                    </div>

                    <p className="text-gray-600 text-sm mb-4 line-clamp-2 leading-relaxed">
                        {post.description?.slice(0, 120)}...
                    </p>

                    <div className="flex items-center justify-between text-sm text-gray-500 mb-6">
                        <span className="flex items-center">
                            <FaCalendarAlt className="mr-2" />
                            {formatDate(post.createdAt)}
                        </span>
                        {post.contactName && (
                            <span className="text-xs bg-gray-100 px-3 py-1 rounded-full font-medium">
                                Contact: {post.contactName}
                            </span>
                        )}
                    </div>

                    <div className="flex space-x-3" onClick={(e) => e.stopPropagation()}>
                        <button
                            onClick={() => handleDeletePost(post._id, 'rent')}
                            className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-2.5 px-4 rounded-xl font-semibold transition-all duration-200 transform hover:-translate-y-0.5 shadow-lg hover:shadow-xl flex items-center justify-center"
                        >
                            <FaTrash className="mr-2" />
                            Delete
                        </button>
                        <button
                            onClick={() => handleEditPost(post)}
                            className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-2.5 px-4 rounded-xl font-semibold transition-all duration-200 transform hover:-translate-y-0.5 shadow-lg hover:shadow-xl flex items-center justify-center"
                        >
                            <FaEdit className="mr-2" />
                            Edit
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    const SellPostCard = ({ post }) => {
        if (!post) return null;

        const mainImage = post.images?.find(img => img.isPrimary)?.url || post.images?.[0]?.url;

        // Get location string safely
        const getLocationString = () => {
            if (!post.location) return '';
            if (typeof post.location === 'object') {
                return post.location.address || '';
            }
            return post.location;
        };

        if (editingPost === post._id) {
            return (
                <div className="bg-white rounded-2xl shadow-2xl border-2 border-purple-400 overflow-hidden transform transition-all duration-300 hover:shadow-3xl">
                    <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-6 py-4 text-white font-bold flex justify-between items-center">
                        <span className="flex items-center text-lg">
                            🛍️ Editing Sell Post
                        </span>
                        <StatusBadge post={post} />
                    </div>

                    <div className="p-6">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-800 mb-3">
                                    Update Images
                                </label>
                                <div className="border-2 border-dashed border-purple-200 rounded-xl p-6 text-center bg-purple-50 hover:bg-purple-100 transition-colors duration-200">
                                    <input
                                        type="file"
                                        multiple
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="hidden"
                                        id="sell-image-upload"
                                    />
                                    <label
                                        htmlFor="sell-image-upload"
                                        className="cursor-pointer flex flex-col items-center justify-center"
                                    >
                                        <FaImage className="text-3xl text-purple-400 mb-3" />
                                        <span className="text-sm font-medium text-gray-700">
                                            Click to upload new images
                                        </span>
                                        <span className="text-xs text-gray-500 mt-1">
                                            (Will replace all existing images)
                                        </span>
                                    </label>
                                </div>

                                {imagePreviews.length > 0 && (
                                    <div className="mt-4">
                                        <h4 className="text-sm font-semibold text-gray-800 mb-3">New Images:</h4>
                                        <div className="grid grid-cols-3 gap-3">
                                            {imagePreviews.map((preview, index) => (
                                                <div key={index} className="relative group">
                                                    <img
                                                        src={preview}
                                                        alt={`Preview ${index + 1}`}
                                                        className="w-full h-24 object-cover rounded-lg shadow-md"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => removeImagePreview(index)}
                                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600 transition-all duration-200 shadow-lg"
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {!imagePreviews.length && post.images && post.images.length > 0 && (
                                    <div className="mt-4">
                                        <h4 className="text-sm font-semibold text-gray-800 mb-3">Current Images:</h4>
                                        <div className="grid grid-cols-3 gap-3">
                                            {post.images.map((image, index) => (
                                                <div key={index} className="relative group">
                                                    <img
                                                        src={image.url}
                                                        alt={`Current ${index + 1}`}
                                                        className="w-full h-24 object-cover rounded-lg shadow-md group-hover:opacity-75 transition-opacity duration-200"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteImage(post._id, 'sell', index, image.publicId)}
                                                        disabled={deletingImages.includes(image.publicId)}
                                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600 transition-all duration-200 shadow-lg"
                                                    >
                                                        {deletingImages.includes(image.publicId) ? '⋯' : '×'}
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                        <p className="text-xs text-gray-500 mt-2 text-center">
                                            Click × to delete individual images
                                        </p>
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-800 mb-2">Product Name</label>
                                    <input
                                        type="text"
                                        name="productName"
                                        value={editFormData.productName || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-800 mb-2">Brand</label>
                                    <input
                                        type="text"
                                        name="brand"
                                        value={editFormData.brand || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-800 mb-2">Price ($)</label>
                                    <input
                                        type="number"
                                        name="price"
                                        value={editFormData.price || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-800 mb-2">Category</label>
                                    <select
                                        name="category"
                                        value={editFormData.category || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                                    >
                                        <option value="electronics">Electronics</option>
                                        <option value="furniture">Furniture</option>
                                        <option value="clothing">Clothing</option>
                                        <option value="vehicles">Vehicles</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-800 mb-2">Condition</label>
                                    <select
                                        name="condition"
                                        value={editFormData.condition || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                                    >
                                        <option value="excellent">Excellent</option>
                                        <option value="good">Good</option>
                                        <option value="fair">Fair</option>
                                        <option value="poor">Poor</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-800 mb-2">Listed By</label>
                                    <input
                                        type="text"
                                        name="listedBy"
                                        value={editFormData.listedBy || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-800 mb-2">Description</label>
                                <textarea
                                    name="description"
                                    value={editFormData.description || ''}
                                    onChange={handleInputChange}
                                    rows="4"
                                    className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                                />
                            </div>

                            {post.location && (
                                <div>
                                    <label className="block text-sm font-semibold text-gray-800 mb-2">Location Address</label>
                                    <input
                                        type="text"
                                        name="location.address"
                                        value={editFormData.location?.address || ''}
                                        onChange={(e) => setEditFormData(prev => ({
                                            ...prev,
                                            location: {
                                                ...(prev.location || {}),
                                                address: e.target.value
                                            }
                                        }))}
                                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                                    />
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-800 mb-2">Phone Number</label>
                                    <input
                                        type="text"
                                        name="phoneNumber"
                                        value={editFormData.phoneNumber || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                                    />
                                </div>
                                <div className="flex items-center justify-end space-x-4">
                                    <div className="flex items-center">
                                        <input
                                            type="checkbox"
                                            name="negotiable"
                                            checked={editFormData.negotiable || false}
                                            onChange={handleInputChange}
                                            className="mr-3 w-5 h-5 text-purple-600 rounded focus:ring-purple-500"
                                        />
                                        <label className="text-sm font-medium text-gray-700">Price Negotiable</label>
                                    </div>
                                    <div className="flex items-center">
                                        <input
                                            type="checkbox"
                                            name="hideNumber"
                                            checked={editFormData.hideNumber || false}
                                            onChange={handleInputChange}
                                            className="mr-3 w-5 h-5 text-purple-600 rounded focus:ring-purple-500"
                                        />
                                        <label className="text-sm font-medium text-gray-700">Hide Number</label>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex space-x-3 mt-6">
                            <button
                                onClick={() => handleSaveEdit(post._id, 'sell')}
                                className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white py-3 px-4 rounded-xl font-semibold transition-all duration-200 transform hover:-translate-y-0.5 shadow-lg hover:shadow-xl flex items-center justify-center"
                            >
                                <FaSave className="mr-2" />
                                Save Changes
                            </button>
                            <button
                                onClick={handleCancelEdit}
                                className="flex-1 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white py-3 px-4 rounded-xl font-semibold transition-all duration-200 transform hover:-translate-y-0.5 shadow-lg hover:shadow-xl flex items-center justify-center"
                            >
                                <FaTimes className="mr-2" />
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <div
                className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 cursor-pointer transform hover:-translate-y-1"
                onClick={(e) => handlePostClick(post, e)}
            >
                <div className="bg-gradient-to-r from-purple-500 to-purple-600 px-6 py-4 text-white font-bold flex justify-between items-center">
                    <span className="flex items-center text-lg">
                        🛍️ For Sale
                    </span>
                    <StatusBadge post={post} />
                </div>

                {mainImage ? (
                    <img
                        src={mainImage}
                        alt={post.productName || 'Product'}
                        className="w-full h-56 object-cover"
                    />
                ) : (
                    <div className="w-full h-56 bg-gradient-to-r from-gray-100 to-gray-200 flex items-center justify-center text-gray-400">
                        <FaShoppingCart className="text-5xl opacity-50" />
                    </div>
                )}

                <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-3 capitalize line-clamp-2">
                        {post.productName || 'Untitled'}
                    </h3>

                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm text-gray-600 capitalize font-medium">
                            {post.brand || 'N/A'} • {post.category || 'N/A'}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${post.condition === 'excellent'
                            ? 'bg-green-100 text-green-800'
                            : post.condition === 'good'
                                ? 'bg-blue-100 text-blue-800'
                                : post.condition === 'fair'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-gray-100 text-gray-800'
                            }`}>
                            {post.condition || 'N/A'} Condition
                        </span>
                    </div>

                    {post.location && (
                        <div className="flex items-center text-sm text-gray-600 mb-4">
                            <FaMapMarkerAlt className="mr-2 text-red-500 shrink-0" />
                            <span className="truncate">{getLocationString()}</span>
                        </div>
                    )}

                    <div className="flex items-center justify-between mb-4">
                        <span className="text-2xl font-bold text-blue-600">
                            ${formatPrice(post.price || 0)}
                        </span>
                        {post.negotiable && (
                            <span className="text-xs bg-green-100 text-green-700 px-3 py-1.5 rounded-full font-bold">
                                Negotiable
                            </span>
                        )}
                    </div>

                    <p className="text-gray-600 text-sm mb-4 line-clamp-2 leading-relaxed">
                        {post.description?.slice(0, 120)}...
                    </p>

                    <div className="space-y-2 mb-4">
                        {post.phoneNumber && (
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600 font-medium">Phone:</span>
                                <span className="font-mono font-semibold text-gray-800">
                                    {post.hideNumber
                                        ? `${post.phoneNumber.slice(0, 4)}${'×'.repeat(post.phoneNumber.length - 4)}`
                                        : post.phoneNumber
                                    }
                                </span>
                            </div>
                        )}
                        {post.listedBy && (
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600 font-medium">Listed By:</span>
                                <span className="font-semibold text-gray-800">{post.listedBy}</span>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-between text-sm text-gray-500 mb-6">
                        <span className="flex items-center">
                            <FaCalendarAlt className="mr-2" />
                            {formatDate(post.createdAt)}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${post.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                            }`}>
                            {post.status || 'N/A'}
                        </span>
                    </div>

                    <div className="flex space-x-3" onClick={(e) => e.stopPropagation()}>
                        <button
                            onClick={() => handleDeletePost(post._id, 'sell')}
                            className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-2.5 px-4 rounded-xl font-semibold transition-all duration-200 transform hover:-translate-y-0.5 shadow-lg hover:shadow-xl flex items-center justify-center"
                        >
                            <FaTrash className="mr-2" />
                            Delete
                        </button>
                        <button
                            onClick={() => handleEditPost(post)}
                            className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-2.5 px-4 rounded-xl font-semibold transition-all duration-200 transform hover:-translate-y-0.5 shadow-lg hover:shadow-xl flex items-center justify-center"
                        >
                            <FaEdit className="mr-2" />
                            Edit
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    const JobPostCard = ({ post }) => {
        if (!post) return null;

        const mainImage = post.images?.find(img => img.isPrimary)?.url || post.images?.[0]?.url;

        // Get location string safely
        const getLocationString = () => {
            if (!post.location) return '';
            if (typeof post.location === 'object') {
                return post.location.address || '';
            }
            return post.location;
        };

        if (editingPost === post._id) {
            return (
                <div className="bg-white rounded-2xl shadow-2xl border-2 border-orange-400 overflow-hidden transform transition-all duration-300 hover:shadow-3xl">
                    <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4 text-white font-bold flex justify-between items-center">
                        <span className="flex items-center text-lg">
                            💼 Editing Job Post
                        </span>
                        <StatusBadge post={post} />
                    </div>

                    <div className="p-6">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-800 mb-3">
                                    Update Images
                                </label>
                                <div className="border-2 border-dashed border-orange-200 rounded-xl p-6 text-center bg-orange-50 hover:bg-orange-100 transition-colors duration-200">
                                    <input
                                        type="file"
                                        multiple
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="hidden"
                                        id="job-image-upload"
                                    />
                                    <label
                                        htmlFor="job-image-upload"
                                        className="cursor-pointer flex flex-col items-center justify-center"
                                    >
                                        <FaImage className="text-3xl text-orange-400 mb-3" />
                                        <span className="text-sm font-medium text-gray-700">
                                            Click to upload new images
                                        </span>
                                        <span className="text-xs text-gray-500 mt-1">
                                            (Will replace all existing images)
                                        </span>
                                    </label>
                                </div>

                                {imagePreviews.length > 0 && (
                                    <div className="mt-4">
                                        <h4 className="text-sm font-semibold text-gray-800 mb-3">New Images:</h4>
                                        <div className="grid grid-cols-3 gap-3">
                                            {imagePreviews.map((preview, index) => (
                                                <div key={index} className="relative group">
                                                    <img
                                                        src={preview}
                                                        alt={`Preview ${index + 1}`}
                                                        className="w-full h-24 object-cover rounded-lg shadow-md"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => removeImagePreview(index)}
                                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600 transition-all duration-200 shadow-lg"
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {!imagePreviews.length && post.images && post.images.length > 0 && (
                                    <div className="mt-4">
                                        <h4 className="text-sm font-semibold text-gray-800 mb-3">Current Images:</h4>
                                        <div className="grid grid-cols-3 gap-3">
                                            {post.images.map((image, index) => (
                                                <div key={index} className="relative group">
                                                    <img
                                                        src={image.url}
                                                        alt={`Current ${index + 1}`}
                                                        className="w-full h-24 object-cover rounded-lg shadow-md group-hover:opacity-75 transition-opacity duration-200"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteImage(post._id, 'job', index, image.publicId)}
                                                        disabled={deletingImages.includes(image.publicId)}
                                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600 transition-all duration-200 shadow-lg"
                                                    >
                                                        {deletingImages.includes(image.publicId) ? '⋯' : '×'}
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                        <p className="text-xs text-gray-500 mt-2 text-center">
                                            Click × to delete individual images
                                        </p>
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-800 mb-2">Job Title</label>
                                    <input
                                        type="text"
                                        name="jobTitle"
                                        value={editFormData.jobTitle || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-800 mb-2">Company Name</label>
                                    <input
                                        type="text"
                                        name="companyName"
                                        value={editFormData.companyName || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-800 mb-2">Job Type</label>
                                    <select
                                        name="jobType"
                                        value={editFormData.jobType || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200"
                                    >
                                        <option value="full-time">Full Time</option>
                                        <option value="part-time">Part Time</option>
                                        <option value="contract">Contract</option>
                                        <option value="internship">Internship</option>
                                        <option value="remote">Remote</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-800 mb-2">Experience Level</label>
                                    <select
                                        name="experienceLevel"
                                        value={editFormData.experienceLevel || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200"
                                    >
                                        <option value="entry">Entry Level</option>
                                        <option value="mid">Mid Level</option>
                                        <option value="senior">Senior Level</option>
                                        <option value="executive">Executive</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-800 mb-2">Salary Range</label>
                                    <input
                                        type="text"
                                        name="salary"
                                        value={editFormData.salary || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200"
                                        placeholder="e.g., $50,000 - $70,000"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-800 mb-2">Location</label>
                                    <input
                                        type="text"
                                        name="location"
                                        value={editFormData.location || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200"
                                        placeholder="e.g., New York, NY or Remote"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-800 mb-2">Job Description</label>
                                <textarea
                                    name="jobDescription"
                                    value={editFormData.jobDescription || ''}
                                    onChange={handleInputChange}
                                    rows="4"
                                    className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-800 mb-2">Requirements</label>
                                <textarea
                                    name="requirements"
                                    value={editFormData.requirements || ''}
                                    onChange={handleInputChange}
                                    rows="3"
                                    className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200"
                                    placeholder="List job requirements..."
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-800 mb-2">Benefits</label>
                                <textarea
                                    name="benefits"
                                    value={editFormData.benefits || ''}
                                    onChange={handleInputChange}
                                    rows="3"
                                    className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200"
                                    placeholder="List company benefits..."
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-800 mb-2">Application Email</label>
                                    <input
                                        type="email"
                                        name="applicationEmail"
                                        value={editFormData.applicationEmail || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-800 mb-2">Application Deadline</label>
                                    <input
                                        type="date"
                                        name="applicationDeadline"
                                        value={editFormData.applicationDeadline || ''}
                                        onChange={handleInputChange}
                                        className="w-full p-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        name="remoteWork"
                                        checked={editFormData.remoteWork || false}
                                        onChange={handleInputChange}
                                        className="mr-3 w-5 h-5 text-orange-600 rounded focus:ring-orange-500"
                                    />
                                    <label className="text-sm font-medium text-gray-700">Remote Work Available</label>
                                </div>
                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        name="urgent"
                                        checked={editFormData.urgent || false}
                                        onChange={handleInputChange}
                                        className="mr-3 w-5 h-5 text-orange-600 rounded focus:ring-orange-500"
                                    />
                                    <label className="text-sm font-medium text-gray-700">Urgent Hiring</label>
                                </div>
                            </div>
                        </div>

                        <div className="flex space-x-3 mt-6">
                            <button
                                onClick={() => handleSaveEdit(post._id, 'job')}
                                className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white py-3 px-4 rounded-xl font-semibold transition-all duration-200 transform hover:-translate-y-0.5 shadow-lg hover:shadow-xl flex items-center justify-center"
                            >
                                <FaSave className="mr-2" />
                                Save Changes
                            </button>
                            <button
                                onClick={handleCancelEdit}
                                className="flex-1 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white py-3 px-4 rounded-xl font-semibold transition-all duration-200 transform hover:-translate-y-0.5 shadow-lg hover:shadow-xl flex items-center justify-center"
                            >
                                <FaTimes className="mr-2" />
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <div
                className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 cursor-pointer transform hover:-translate-y-1"
                onClick={(e) => handlePostClick(post, e)}
            >
                <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4 text-white font-bold flex justify-between items-center">
                    <span className="flex items-center text-lg">
                        💼 Job Post
                    </span>
                    <StatusBadge post={post} />
                </div>

                {mainImage ? (
                    <img
                        src={mainImage}
                        alt={post.jobTitle || 'Job'}
                        className="w-full h-56 object-cover"
                    />
                ) : (
                    <div className="w-full h-56 bg-gradient-to-r from-gray-100 to-gray-200 flex items-center justify-center text-gray-400">
                        <FaBriefcase className="text-5xl opacity-50" />
                    </div>
                )}

                <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2">
                        {post.jobTitle || 'Untitled'}
                    </h3>

                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm text-gray-600 font-medium">
                            {post.companyName || 'N/A'}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${post.jobType === 'full-time'
                            ? 'bg-blue-100 text-blue-800'
                            : post.jobType === 'part-time'
                                ? 'bg-green-100 text-green-800'
                                : post.jobType === 'remote'
                                    ? 'bg-purple-100 text-purple-800'
                                    : 'bg-gray-100 text-gray-800'
                            }`}>
                            {post.jobType || 'N/A'}
                        </span>
                    </div>

                    <div className="flex items-center text-sm text-gray-600 mb-4">
                        <FaMapMarkerAlt className="mr-2 text-red-500 shrink-0" />
                        <span>{getLocationString()}</span>
                    </div>

                    <div className="flex items-center justify-between mb-4">
                        <span className="text-2xl font-bold text-blue-600">
                            {post.salary || 'Salary Negotiable'}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${post.experienceLevel === 'entry'
                            ? 'bg-green-100 text-green-800'
                            : post.experienceLevel === 'mid'
                                ? 'bg-yellow-100 text-yellow-800'
                                : post.experienceLevel === 'senior'
                                    ? 'bg-orange-100 text-orange-800'
                                    : 'bg-red-100 text-red-800'
                            }`}>
                            {post.experienceLevel || 'N/A'}
                        </span>
                    </div>

                    <p className="text-gray-600 text-sm mb-4 line-clamp-2 leading-relaxed">
                        {post.jobDescription?.slice(0, 120)}...
                    </p>

                    <div className="flex flex-wrap gap-2 mb-4">
                        {post.remoteWork && (
                            <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-medium">
                                🌍 Remote
                            </span>
                        )}
                        {post.urgent && (
                            <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-medium">
                                ⚡ Urgent
                            </span>
                        )}
                    </div>

                    <div className="space-y-2 mb-4">
                        {post.applicationEmail && (
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600 font-medium">Apply To:</span>
                                <span className="font-semibold text-blue-600">{post.applicationEmail}</span>
                            </div>
                        )}
                        {post.applicationDeadline && (
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600 font-medium">Deadline:</span>
                                <span className="font-semibold text-gray-800">{formatDate(post.applicationDeadline)}</span>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-between text-sm text-gray-500 mb-6">
                        <span className="flex items-center">
                            <FaCalendarAlt className="mr-2" />
                            {formatDate(post.createdAt)}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${post.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                            }`}>
                            {post.status || 'N/A'}
                        </span>
                    </div>

                    <div className="flex space-x-3" onClick={(e) => e.stopPropagation()}>
                        <button
                            onClick={() => handleDeletePost(post._id, 'job')}
                            className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-2.5 px-4 rounded-xl font-semibold transition-all duration-200 transform hover:-translate-y-0.5 shadow-lg hover:shadow-xl flex items-center justify-center"
                        >
                            <FaTrash className="mr-2" />
                            Delete
                        </button>
                        <button
                            onClick={() => handleEditPost(post)}
                            className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-2.5 px-4 rounded-xl font-semibold transition-all duration-200 transform hover:-translate-y-0.5 shadow-lg hover:shadow-xl flex items-center justify-center"
                        >
                            <FaEdit className="mr-2" />
                            Edit
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-gradient-to-r from-blue-50 to-indigo-100">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-20 w-20 border-b-2 border-blue-600 mx-auto mb-6"></div>
                    <p className="text-gray-700 text-xl font-semibold">Loading your posts...</p>
                    <p className="text-gray-500 mt-2">Please wait while we fetch your content</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-gradient-to-r from-blue-50 to-indigo-100">
                <div className="text-center max-w-md bg-white rounded-2xl shadow-2xl p-8">
                    <div className="text-red-500 text-6xl mb-6">⚠️</div>
                    <h2 className="text-3xl font-bold text-gray-800 mb-4">Oops! Something went wrong</h2>
                    <p className="text-gray-600 mb-8 text-lg">{error}</p>
                    <button
                        onClick={fetchMyPosts}
                        className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-10 py-4 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:-translate-y-0.5 shadow-lg hover:shadow-xl"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    const displayPosts = getDisplayPosts();

    return (
        <div className="min-h-screen bg-gradient-to-r from-blue-50 to-indigo-100 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header Section */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                        My Posts Dashboard
                    </h1>
                </div>

                {/* Statistics Overview */}
                <div className="mb-12">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                            <FaList className="mr-3 text-blue-500" />
                            Overview Statistics
                        </h2>
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                            <FaFilter className="text-blue-500" />
                            <span>Real-time Analytics</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <StatCard
                            title="Total Posts"
                            count={stats.total}
                            icon={<FaList className="text-2xl" />}
                            color="text-blue-600"
                            subTitle="All your posts"
                        />
                        <StatCard
                            title="Pending Approval"
                            count={stats.pending}
                            icon={<FaClock className="text-2xl" />}
                            color="text-yellow-600"
                            subTitle="Awaiting review"
                        />
                        <StatCard
                            title="Approved Posts"
                            count={stats.approved}
                            icon={<FaCheckCircle className="text-2xl" />}
                            color="text-green-600"
                            subTitle="Live and active"
                        />
                        <StatCard
                            title="Active Posts"
                            count={stats.total}
                            icon={<FaEye className="text-2xl" />}
                            color="text-purple-600"
                            subTitle="Currently visible"
                        />
                    </div>

                    {/* Category-wise Statistics */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                            <div className="flex items-center mb-4">
                                <div className="p-3 bg-green-100 rounded-xl mr-4">
                                    <FaHome className="text-2xl text-green-600" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">Rent Posts</h3>
                                    <p className="text-sm text-gray-500">Property listings</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-2 text-center">
                                <div>
                                    <p className="text-2xl font-bold text-gray-900">{stats.rent.total}</p>
                                    <p className="text-xs text-gray-500">Total</p>
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-yellow-600">{stats.rent.pending}</p>
                                    <p className="text-xs text-gray-500">Pending</p>
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-green-600">{stats.rent.approved}</p>
                                    <p className="text-xs text-gray-500">Approved</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                            <div className="flex items-center mb-4">
                                <div className="p-3 bg-purple-100 rounded-xl mr-4">
                                    <FaShoppingCart className="text-2xl text-purple-600" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">Sell Posts</h3>
                                    <p className="text-sm text-gray-500">Product listings</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-2 text-center">
                                <div>
                                    <p className="text-2xl font-bold text-gray-900">{stats.sell.total}</p>
                                    <p className="text-xs text-gray-500">Total</p>
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-yellow-600">{stats.sell.pending}</p>
                                    <p className="text-xs text-gray-500">Pending</p>
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-green-600">{stats.sell.approved}</p>
                                    <p className="text-xs text-gray-500">Approved</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                            <div className="flex items-center mb-4">
                                <div className="p-3 bg-orange-100 rounded-xl mr-4">
                                    <FaBriefcase className="text-2xl text-orange-600" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">Job Posts</h3>
                                    <p className="text-sm text-gray-500">Job opportunities</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-2 text-center">
                                <div>
                                    <p className="text-2xl font-bold text-gray-900">{stats.job.total}</p>
                                    <p className="text-xs text-gray-500">Total</p>
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-yellow-600">{stats.job.pending}</p>
                                    <p className="text-xs text-gray-500">Pending</p>
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-green-600">{stats.job.approved}</p>
                                    <p className="text-xs text-gray-500">Approved</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters and Search Section */}
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-8">
                    <div className="flex flex-col lg:flex-row justify-between items-center gap-6">
                        {/* Search Box */}
                        <div className="w-full lg:w-1/4">
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <FaSearch className="text-gray-400 text-lg" />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Search by city or location..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-12 pr-12 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-lg font-medium bg-gray-50 hover:bg-white"
                                />
                                {searchTerm && (
                                    <button
                                        onClick={clearSearch}
                                        className="absolute inset-y-0 right-0 pr-4 flex items-center hover:text-gray-700 transition-colors duration-200"
                                    >
                                        <FaTimes className="text-gray-400 hover:text-gray-600 text-lg" />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Status Filter */}
                        <div className="w-full lg:w-1/4">
                            <div className="bg-gray-100 rounded-xl p-2 flex space-x-2">
                                <button
                                    onClick={() => setStatusFilter("all")}
                                    className={`flex-1 px-4 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center ${statusFilter === "all"
                                        ? "bg-white text-blue-600 shadow-lg transform -translate-y-0.5"
                                        : "text-gray-600 hover:text-gray-900 hover:bg-white"
                                        }`}
                                >
                                    All Status
                                </button>
                                <button
                                    onClick={() => setStatusFilter("pending")}
                                    className={`flex-1 px-4 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center ${statusFilter === "pending"
                                        ? "bg-white text-yellow-600 shadow-lg transform -translate-y-0.5"
                                        : "text-gray-600 hover:text-gray-900 hover:bg-white"
                                        }`}
                                >
                                    <FaClock className="mr-2" />
                                    Pending
                                </button>
                                <button
                                    onClick={() => setStatusFilter("approved")}
                                    className={`flex-1 px-4 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center ${statusFilter === "approved"
                                        ? "bg-white text-green-600 shadow-lg transform -translate-y-0.5"
                                        : "text-gray-600 hover:text-gray-900 hover:bg-white"
                                        }`}
                                >
                                    <FaCheckCircle className="mr-2" />
                                    Approved
                                </button>
                            </div>
                        </div>

                        {/* Category Tabs */}
                        <div className="w-full lg:w-2/4">
                            <div className="bg-gray-100 rounded-xl p-2 flex space-x-2">
                                <button
                                    onClick={() => setActiveTab("all")}
                                    className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center ${activeTab === "all"
                                        ? "bg-white text-blue-600 shadow-lg transform -translate-y-0.5"
                                        : "text-gray-600 hover:text-gray-900 hover:bg-white"
                                        }`}
                                >
                                    <FaList className="mr-2" />
                                    All Posts
                                </button>
                                <button
                                    onClick={() => setActiveTab("rent")}
                                    className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center ${activeTab === "rent"
                                        ? "bg-white text-green-600 shadow-lg transform -translate-y-0.5"
                                        : "text-gray-600 hover:text-gray-900 hover:bg-white"
                                        }`}
                                >
                                    <FaHome className="mr-2" />
                                    Rent
                                </button>
                                <button
                                    onClick={() => setActiveTab("sell")}
                                    className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center ${activeTab === "sell"
                                        ? "bg-white text-purple-600 shadow-lg transform -translate-y-0.5"
                                        : "text-gray-600 hover:text-gray-900 hover:bg-white"
                                        }`}
                                >
                                    <FaShoppingCart className="mr-2" />
                                    Sell
                                </button>
                                <button
                                    onClick={() => setActiveTab("job")}
                                    className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center ${activeTab === "job"
                                        ? "bg-white text-orange-600 shadow-lg transform -translate-y-0.5"
                                        : "text-gray-600 hover:text-gray-900 hover:bg-white"
                                        }`}
                                >
                                    <FaBriefcase className="mr-2" />
                                    Job
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Active Filters Display */}
                    {(searchTerm || statusFilter !== "all") && (
                        <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
                            <div className="flex flex-wrap items-center gap-3">
                                <span className="text-sm font-semibold text-blue-800 flex items-center">
                                    <FaFilter className="mr-2" />
                                    Active Filters:
                                </span>

                                {statusFilter !== "all" && (
                                    <span className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-semibold flex items-center shadow-sm">
                                        Status: {statusFilter === "pending" ? "Pending" : "Approved"}
                                        <button
                                            onClick={clearStatusFilter}
                                            className="ml-3 text-blue-600 hover:text-blue-800 transition-colors duration-200"
                                        >
                                            <FaTimes />
                                        </button>
                                    </span>
                                )}

                                {searchTerm && (
                                    <span className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-semibold flex items-center shadow-sm">
                                        Search: "{searchTerm}"
                                        <button
                                            onClick={clearSearch}
                                            className="ml-3 text-blue-600 hover:text-blue-800 transition-colors duration-200"
                                        >
                                            <FaTimes />
                                        </button>
                                    </span>
                                )}

                                <button
                                    onClick={clearAllFilters}
                                    className="ml-auto text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors duration-200 flex items-center"
                                >
                                    <FaTimes className="mr-1" />
                                    Clear All Filters
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Posts Grid */}
                {displayPosts.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-2xl shadow-lg border border-gray-100">
                        <div className="text-gray-400 text-8xl mb-6">
                            {searchTerm || statusFilter !== "all" ? "🔍" : "📝"}
                        </div>
                        <h3 className="text-2xl font-bold text-gray-700 mb-4">
                            {searchTerm || statusFilter !== "all" ? "No matching posts found" : "No posts found"}
                        </h3>
                        <p className="text-gray-500 text-lg max-w-md mx-auto mb-8">
                            {searchTerm
                                ? `No posts found matching "${searchTerm}". Try a different location or search term.`
                                : statusFilter !== "all"
                                    ? `No ${statusFilter} posts found in the ${activeTab === 'all' ? 'selected categories' : activeTab + ' category'}.`
                                    : activeTab === "all"
                                        ? "You haven't created any posts yet. Start by creating your first post!"
                                        : `You haven't created any ${activeTab} posts yet.`
                            }
                        </p>
                        {(searchTerm || statusFilter !== "all") && (
                            <button
                                onClick={clearAllFilters}
                                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:-translate-y-0.5 shadow-lg hover:shadow-xl"
                            >
                                Clear All Filters
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {displayPosts.map((post) => (
                            post.postType === 'rent'
                                ? <RentPostCard key={`rent-${post._id}`} post={post} />
                                : post.postType === 'sell'
                                    ? <SellPostCard key={`sell-${post._id}`} post={post} />
                                    : <JobPostCard key={`job-${post._id}`} post={post} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyPost;