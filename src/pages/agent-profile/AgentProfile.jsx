import React, { useContext, useState, useRef, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { FaCamera, FaUpload, FaTimes, FaBars, FaChevronLeft, FaUser, FaInfoCircle, FaCog, FaIdCard, FaEnvelope, FaPhone, FaCalendar, FaKey, FaTag, FaArrowLeft, FaHome, FaBell, FaShieldAlt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { authContext } from '../../all-contextApi/auth-context/AuthProviderFirebase';

const AgentProfile = () => {
    const { loading, userProfile } = useContext(authContext);
    const [activeMenu, setActiveMenu] = useState('general');
    const [editingField, setEditingField] = useState(null);
    const [formData, setFormData] = useState({});
    const [updating, setUpdating] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const fileInputRef = useRef(null);
    const navigate = useNavigate();

    // Check if mobile view
    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };

        checkMobile();
        window.addEventListener('resize', checkMobile);

        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // Fetch user data on component mount
    useEffect(() => {
        if (userProfile?.firebaseUid) {
            fetchUserProfile();
        }
    }, [userProfile]);

    // Fetch user profile from API
    const fetchUserProfile = async () => {
        try {
            const response = await axios.get(
                `https://zilloway-server-with-ver.vercel.app/api/user-update/${userProfile.firebaseUid}`,
                {
                    withCredentials: true,
                    headers: {
                        'Content-Type': 'application/json',
                    },
                }
            );

            if (response.data.success) {
                setCurrentUser(response.data.payload.user);
            }
        } catch (error) {
            console.error('Error fetching user profile:', error);
            Swal.fire('Error', 'Failed to load profile data', 'error');
        }
    };

    // Menu items
    const menuItems = [
        { id: 'general', label: 'General Info', icon: <FaInfoCircle />, mobileIcon: '📊' },
        { id: 'agentInfo', label: 'Agent Info', icon: <FaUser />, mobileIcon: '👤' },
        { id: 'profile', label: 'KYC Profile', icon: <FaIdCard />, mobileIcon: '👨‍💼' },
        { id: 'settings', label: 'Settings', icon: <FaCog />, mobileIcon: '⚙️' },
    ];

    // Handle menu click
    const handleMenuClick = (menuId) => {
        if (menuId === 'profile') {
            navigate('/kyc');
        } else {
            setActiveMenu(menuId);
            if (isMobile) {
                setIsMobileMenuOpen(false);
            }
        }
    };

    // Handle edit button click
    const handleEditClick = (field, value) => {
        setEditingField(field);
        setFormData(prev => ({
            ...prev,
            [field]: value || ''
        }));
    };

    // Handle input change
    const handleInputChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    // Handle save update
    const handleSaveUpdate = async (field) => {
        if (!formData[field]?.trim()) {
            Swal.fire('Error', 'Please enter a value', 'error');
            return;
        }

        setUpdating(true);
        try {
            const response = await axios.put(
                `https://zilloway-server-with-ver.vercel.app/api/user-update/${userProfile.firebaseUid}`,
                { [field]: formData[field] },
                {
                    withCredentials: true,
                    headers: {
                        'Content-Type': 'application/json',
                    },
                }
            );

            if (response.data.success) {
                setCurrentUser(response.data.payload.user);
                Swal.fire({
                    title: 'Success!',
                    text: 'Profile updated successfully!',
                    icon: 'success',
                    timer: 2000,
                    showConfirmButton: false
                });
                setEditingField(null);
                setFormData({});
            }
        } catch (error) {
            console.error('Update error:', error);
            Swal.fire('Error', 'Failed to update profile', 'error');
        } finally {
            setUpdating(false);
        }
    };

    // Handle image upload
    const handleImageUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const validTypes = [
            'image/jpeg',
            'image/jpg',
            'image/png',
            'image/gif',
            'image/webp',
            'image/svg+xml',
            'image/bmp',
            'image/tiff',
            'image/ico'
        ];

        if (!validTypes.includes(file.type)) {
            Swal.fire('Error', 'Please select a valid image file (JPEG, PNG, GIF, WEBP, SVG, BMP, TIFF, ICO)', 'error');
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            Swal.fire('Error', 'Image size should be less than 10MB', 'error');
            return;
        }

        setUploadingImage(true);

        try {
            const uploadFormData = new FormData();
            uploadFormData.append('image', file);

            const response = await axios.put(
                `https://zilloway-server-with-ver.vercel.app/api/user-update/${userProfile.firebaseUid}/image`,
                uploadFormData,
                {
                    withCredentials: true,
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                    timeout: 30000,
                }
            );

            if (response.data.success) {
                setCurrentUser(response.data.payload.user);
                Swal.fire({
                    title: 'Success!',
                    text: 'Profile image updated successfully!',
                    icon: 'success',
                    timer: 2000,
                    showConfirmButton: false
                });
            }
        } catch (error) {
            console.error('Image upload error:', error);
            let errorMessage = 'Failed to upload image';
            if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
            } else if (error.code === 'ECONNABORTED') {
                errorMessage = 'Upload timeout. Please try again.';
            }
            Swal.fire('Error', errorMessage, 'error');
        } finally {
            setUploadingImage(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    // Handle remove image
    const handleRemoveImage = async () => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: "You won't be able to revert this!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, remove it!',
            cancelButtonText: 'Cancel'
        });

        if (!result.isConfirmed) return;

        try {
            const response = await axios.delete(
                `https://zilloway-server-with-ver.vercel.app/api/user-update/${userProfile.firebaseUid}/image`,
                {
                    withCredentials: true,
                    headers: {
                        'Content-Type': 'application/json',
                    },
                }
            );

            if (response.data.success) {
                setCurrentUser(response.data.payload.user);
                Swal.fire('Success', 'Profile image removed successfully!', 'success');
            }
        } catch (error) {
            console.error('Remove image error:', error);
            Swal.fire('Error', 'Failed to remove image', 'error');
        }
    };

    // Handle cancel edit
    const handleCancelEdit = () => {
        setEditingField(null);
        setFormData({});
    };

    // Format date
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    // Get user initials for avatar
    const getUserInitials = () => {
        if (!currentUser) return "U";
        if (currentUser.name) {
            return currentUser.name
                .split(' ')
                .map(name => name[0])
                .join('')
                .toUpperCase()
                .slice(0, 2);
        }
        return "U";
    };

    // Trigger file input click
    const triggerFileInput = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    // Get file extension for display
    const getSupportedFormats = () => {
        return "JPEG, JPG, PNG, GIF, WEBP, SVG, BMP, TIFF, ICO";
    };

    // Content for each menu
    const renderContent = () => {
        switch (activeMenu) {
            default:
            case 'general':
                return (
                    <div className="p-4 sm:p-6">
                        <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6">General Information</h2>

                        {/* Profile Image Section */}
                        <div className="bg-white p-4 sm:p-6 rounded-lg sm:rounded-xl shadow-md border border-gray-200 mb-4 sm:mb-6">
                            <div className="flex items-center justify-between mb-3 sm:mb-4">
                                <h3 className="text-base sm:text-lg font-semibold text-gray-700">Profile Image</h3>
                                {currentUser?.image && (
                                    <button
                                        onClick={handleRemoveImage}
                                        className="text-red-600 hover:text-red-800 text-xs sm:text-sm font-medium flex items-center space-x-1"
                                    >
                                        <FaTimes size={10} className="sm:size-3" />
                                        <span className="hidden sm:inline">Remove</span>
                                    </button>
                                )}
                            </div>
                            <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4 md:space-x-6">
                                <div className="relative">
                                    {currentUser?.image ? (
                                        <div className="relative group">
                                            <img
                                                src={currentUser.image}
                                                alt="Profile"
                                                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-4 border-blue-500 shadow-lg transition-all duration-300 group-hover:opacity-90"
                                            />
                                            <div className="absolute inset-0  group-hover:bg-opacity-20 rounded-full transition-all duration-300 flex items-center justify-center">
                                                <FaCamera className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="w-20 h-20 sm:w-24 sm:h-24 bg-linear-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xl sm:text-2xl font-bold shadow-lg border-4 border-blue-500">
                                            {getUserInitials()}
                                        </div>
                                    )}
                                    <button
                                        onClick={triggerFileInput}
                                        disabled={uploadingImage}
                                        className="absolute -bottom-1 -right-1 sm:bottom-0 sm:right-0 bg-blue-600 text-white rounded-full p-1.5 sm:p-2 hover:bg-blue-700 transition duration-200 disabled:opacity-50 shadow-lg"
                                        title="Change profile picture"
                                    >
                                        {uploadingImage ? (
                                            <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        ) : (
                                            <FaCamera size={12} className="sm:size-4" />
                                        )}
                                    </button>
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        onChange={handleImageUpload}
                                        accept="image/*"
                                        className="hidden"
                                    />
                                </div>
                                <div className="flex-1 text-center sm:text-left">
                                    <p className="text-gray-600 text-sm sm:text-base mb-2">
                                        {currentUser?.image ? 'Update your profile picture' : 'Add a profile picture'}
                                    </p>
                                    <p className="text-xs sm:text-sm text-gray-500 mb-2">
                                        <strong className="hidden sm:inline">Supported formats:</strong>
                                        <span className="sm:hidden">Formats: </span>
                                        {getSupportedFormats()}
                                    </p>
                                    <p className="text-xs sm:text-sm text-gray-500 mb-3">
                                        <span className="hidden sm:inline"><strong>Max size:</strong> 10MB • <strong>Recommended:</strong> Square image, at least 200x200 pixels</span>
                                        <span className="sm:hidden">Max: 10MB • Square image recommended</span>
                                    </p>
                                    <button
                                        onClick={triggerFileInput}
                                        disabled={uploadingImage}
                                        className="bg-blue-600 text-white px-3 py-2 sm:px-4 sm:py-2 rounded-md hover:bg-blue-700 transition duration-200 disabled:opacity-50 flex items-center space-x-2 mx-auto sm:mx-0 text-sm sm:text-base"
                                    >
                                        {uploadingImage ? (
                                            <>
                                                <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                <span>Uploading...</span>
                                            </>
                                        ) : (
                                            <>
                                                <FaUpload size={12} className="sm:size-4" />
                                                <span>Choose Image</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                            {/* Name Field */}
                            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md border border-gray-200">
                                <div className="flex justify-between items-start mb-3 sm:mb-4">
                                    <h3 className="text-base sm:text-lg font-semibold text-gray-700">Name</h3>
                                    {editingField !== 'name' && (
                                        <button
                                            onClick={() => handleEditClick('name', currentUser?.name)}
                                            className="text-blue-600 hover:text-blue-800 text-xs sm:text-sm font-medium"
                                        >
                                            Edit
                                        </button>
                                    )}
                                </div>
                                {editingField === 'name' ? (
                                    <div className="space-y-2 sm:space-y-3">
                                        <input
                                            type="text"
                                            value={formData.name || ''}
                                            onChange={(e) => handleInputChange('name', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                                            placeholder="Enter your name"
                                            autoFocus
                                        />
                                        <div className="flex space-x-2">
                                            <button
                                                onClick={() => handleSaveUpdate('name')}
                                                disabled={updating}
                                                className="bg-blue-600 text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-md hover:bg-blue-700 transition duration-200 disabled:opacity-50 flex-1 text-sm"
                                            >
                                                {updating ? 'Saving...' : 'Save'}
                                            </button>
                                            <button
                                                onClick={handleCancelEdit}
                                                className="bg-gray-300 text-gray-700 px-3 py-1.5 sm:px-4 sm:py-2 rounded-md hover:bg-gray-400 transition duration-200 flex-1 text-sm"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="text-gray-600 text-base sm:text-lg">
                                        {currentUser?.name || 'Not provided'}
                                    </p>
                                )}
                            </div>

                            {/* Email Field */}
                            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md border border-gray-200">
                                <div className="flex items-start mb-3 sm:mb-4">
                                    <FaEnvelope className="text-gray-400 mr-2 mt-1 shrink-0" size={16} />
                                    <div className="flex-1">
                                        <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-1">Email</h3>
                                        <p className="text-gray-600 text-base sm:text-lg">
                                            {currentUser?.email || 'Not provided'}
                                        </p>
                                    </div>
                                </div>
                                <p className="text-xs text-gray-500 mt-2">Email cannot be changed</p>
                            </div>

                            {/* Phone Field */}
                            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md border border-gray-200">
                                <div className="flex justify-between items-start mb-3 sm:mb-4">
                                    <div className="flex items-start">
                                        <FaPhone className="text-gray-400 mr-2 mt-1 shrink-0" size={16} />
                                        <div>
                                            <h3 className="text-base sm:text-lg font-semibold text-gray-700">Phone</h3>
                                            {editingField !== 'phoneNumber' && currentUser?.phoneNumber ? (
                                                <p className="text-gray-600 text-base sm:text-lg">{currentUser.phoneNumber}</p>
                                            ) : editingField !== 'phoneNumber' ? (
                                                <p className="text-gray-400 text-sm">Not provided</p>
                                            ) : null}
                                        </div>
                                    </div>
                                    {editingField !== 'phoneNumber' && (
                                        <button
                                            onClick={() => handleEditClick('phoneNumber', currentUser?.phoneNumber)}
                                            className="text-blue-600 hover:text-blue-800 text-xs sm:text-sm font-medium"
                                        >
                                            {currentUser?.phoneNumber ? 'Edit' : 'Add'}
                                        </button>
                                    )}
                                </div>
                                {editingField === 'phoneNumber' && (
                                    <div className="space-y-2 sm:space-y-3">
                                        <input
                                            type="tel"
                                            value={formData.phoneNumber || ''}
                                            onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm sm:text-base"
                                            placeholder="Enter your phone number"
                                            autoFocus
                                        />
                                        <div className="flex space-x-2">
                                            <button
                                                onClick={() => handleSaveUpdate('phoneNumber')}
                                                disabled={updating}
                                                className="bg-blue-600 text-white px-3 py-1.5 sm:px-4 sm:py-2 rounded-md hover:bg-blue-700 transition duration-200 disabled:opacity-50 flex-1 text-sm"
                                            >
                                                {updating ? 'Saving...' : 'Save'}
                                            </button>
                                            <button
                                                onClick={handleCancelEdit}
                                                className="bg-gray-300 text-gray-700 px-3 py-1.5 sm:px-4 sm:py-2 rounded-md hover:bg-gray-400 transition duration-200 flex-1 text-sm"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Professional Type */}
                            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md border border-gray-200">
                                <div className="flex items-start">
                                    <FaUser className="text-gray-400 mr-2 mt-1 shrink-0" size={16} />
                                    <div>
                                        <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-1">Professional Type</h3>
                                        <p className="text-gray-600 text-base sm:text-lg">
                                            {currentUser?.professionalType || 'Not specified'}
                                        </p>
                                        <p className="text-xs text-gray-500 mt-1">Professional type cannot be changed</p>
                                    </div>
                                </div>
                            </div>

                            {/* Join Date */}
                            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md border border-gray-200">
                                <div className="flex items-start">
                                    <FaCalendar className="text-gray-400 mr-2 mt-1 shrink-0" size={16} />
                                    <div>
                                        <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-1">Member Since</h3>
                                        <p className="text-gray-600 text-base sm:text-lg">
                                            {currentUser?.createdAt ? formatDate(currentUser.createdAt) : 'N/A'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* User UID */}
                            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md border border-gray-200">
                                <div className="flex items-start">
                                    <FaKey className="text-gray-400 mr-2 mt-1 shrink-0" size={16} />
                                    <div>
                                        <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-1">User UID</h3>
                                        <p className="text-gray-600 text-sm sm:text-base font-mono truncate">
                                            {currentUser?.referCode || 'N/A'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* User Name */}
                            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md border border-gray-200">
                                <div className="flex items-start">
                                    <FaTag className="text-gray-400 mr-2 mt-1 shrink-0" size={16} />
                                    <div>
                                        <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-1">User Name</h3>
                                        <p className="text-gray-600 text-base sm:text-lg">
                                            {currentUser?.username || 'N/A'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Last Updated */}
                            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md border border-gray-200">
                                <div className="flex items-start">
                                    <FaCalendar className="text-gray-400 mr-2 mt-1 shrink-0" size={16} />
                                    <div>
                                        <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-1">Last Updated</h3>
                                        <p className="text-gray-600 text-base sm:text-lg">
                                            {currentUser?.updatedAt ? formatDate(currentUser.updatedAt) : 'N/A'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Referred By */}
                            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md border border-gray-200">
                                <div className="flex items-start">
                                    <FaUser className="text-gray-400 mr-2 mt-1 shrink-0" size={16} />
                                    <div>
                                        <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-1">Referred By</h3>
                                        <p className="text-gray-600 text-base sm:text-lg">
                                            {currentUser?.referredBy || 'N/A'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );

            case 'agentInfo':
                return (
                    <div className="p-4 sm:p-6">
                        <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6">Agent Profile</h2>
                        <div className="bg-white p-4 sm:p-6 rounded-lg sm:rounded-xl shadow-md border border-gray-200">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
                                <div className="flex items-center space-x-3 sm:space-x-4">
                                    <div className="relative">
                                        {currentUser?.image ? (
                                            <img
                                                src={currentUser.image}
                                                alt="Profile"
                                                className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full object-cover border-4 border-blue-500 shadow-lg"
                                            />
                                        ) : (
                                            <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 bg-linear-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-lg sm:text-xl md:text-2xl font-bold shadow-lg">
                                                {getUserInitials()}
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <h3 className="text-lg sm:text-xl md:text-2xl font-semibold text-gray-800">
                                            {currentUser?.name || 'Your Name'}
                                        </h3>
                                        <p className="text-gray-600 text-sm sm:text-base">{currentUser?.email}</p>
                                        <p className="text-gray-500 text-xs sm:text-sm mt-1">
                                            Agent since {currentUser?.createdAt ? formatDate(currentUser.createdAt) : 'recently'}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-2 bg-blue-50 px-4 py-2 rounded-lg">
                                    <p className="text-sm sm:text-base font-bold text-gray-700">Type:</p>
                                    <div className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">
                                        {currentUser?.professionalType || 'Agent'}
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-linear-to-r from-gray-50 to-blue-50 p-4 sm:p-6 rounded-xl border border-gray-200">
                                    <h4 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                                        <FaHome className="mr-2 text-blue-500" />
                                        My Team
                                    </h4>
                                    <p className="text-gray-600 mb-4">Coming soon....</p>
                                    <div className="flex items-center justify-center h-32 bg-linear-to-r from-white to-blue-50 rounded-lg border-2 border-dashed border-gray-300">
                                        <div className="text-center">
                                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                                <FaUser className="text-blue-500 text-xl" />
                                            </div>
                                            <p className="text-gray-500 text-sm">Team features coming soon</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-linear-to-r from-gray-50 to-green-50 p-4 sm:p-6 rounded-xl border border-gray-200">
                                    <h4 className="text-lg font-semibold text-gray-800 mb-3">Performance Stats</h4>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <span className="text-gray-600">Total Posts</span>
                                            <span className="font-bold text-blue-600">0</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-gray-600">Active Listings</span>
                                            <span className="font-bold text-green-600">0</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-gray-600">Completed Deals</span>
                                            <span className="font-bold text-purple-600">0</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );

            case 'settings':
                return (
                    <div className="p-4 sm:p-6">
                        <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6">Account Settings</h2>
                        <div className="bg-white p-4 sm:p-6 rounded-lg sm:rounded-xl shadow-md border border-gray-200">
                            <div className="space-y-6 sm:space-y-8">
                                <div>
                                    <h3 className="text-lg font-semibold mb-3 sm:mb-4 flex items-center">
                                        <FaBell className="mr-2 text-blue-500" />
                                        Notification Preferences
                                    </h3>
                                    <div className="space-y-2">
                                        <label className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                                            <input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" defaultChecked />
                                            <span className="text-gray-700 text-sm sm:text-base">Email notifications</span>
                                        </label>
                                        <label className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                                            <input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" defaultChecked />
                                            <span className="text-gray-700 text-sm sm:text-base">SMS notifications</span>
                                        </label>
                                        <label className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                                            <input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                                            <span className="text-gray-700 text-sm sm:text-base">Push notifications</span>
                                        </label>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold mb-3 sm:mb-4 flex items-center">
                                        <FaShieldAlt className="mr-2 text-green-500" />
                                        Privacy Settings
                                    </h3>
                                    <div className="space-y-2">
                                        <label className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                                            <input type="radio" name="privacy" className="rounded-full border-gray-300 text-blue-600 focus:ring-blue-500" defaultChecked />
                                            <span className="text-gray-700 text-sm sm:text-base">Public profile</span>
                                        </label>
                                        <label className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                                            <input type="radio" name="privacy" className="rounded-full border-gray-300 text-blue-600 focus:ring-blue-500" />
                                            <span className="text-gray-700 text-sm sm:text-base">Private profile</span>
                                        </label>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-gray-200">
                                    <button className="bg-green-600 text-white px-4 sm:px-6 py-2 sm:py-2.5 rounded-md hover:bg-green-700 transition duration-200 w-full sm:w-auto text-sm sm:text-base">
                                        Save Settings
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                );
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-linear-to-r from-blue-50 to-indigo-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-700 text-lg font-semibold">Loading profile...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col lg:flex-row min-h-screen bg-linear-to-r from-blue-50 to-indigo-50">
            {/* Mobile Header */}
            {isMobile && (
                <div className="sticky top-0 z-50 bg-white shadow-md">
                    <div className="flex items-center justify-between p-4">
                        <div className="flex items-center space-x-3">
                            <button
                                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                                className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"
                            >
                                {isMobileMenuOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
                            </button>
                            <h1 className="text-lg font-bold text-gray-800">
                                {menuItems.find(item => item.id === activeMenu)?.label}
                            </h1>
                        </div>
                        <div className="flex items-center space-x-2">
                            {activeMenu !== 'general' && (
                                <button
                                    onClick={() => setActiveMenu('general')}
                                    className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200"
                                >
                                    <FaArrowLeft size={16} />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Mobile Menu Overlay */}
            {isMobile && isMobileMenuOpen && (
                <>
                    <div className="fixed inset-0 bg-black bg-opacity-50 z-40" onClick={() => setIsMobileMenuOpen(false)}></div>
                    <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-xl z-50 transform transition-transform duration-300">
                        <div className="p-4 border-b border-gray-200">
                            <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 bg-linear-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                                    {getUserInitials()}
                                </div>
                                <div>
                                    <p className="font-bold text-gray-800 truncate">{currentUser?.name || 'User'}</p>
                                    <p className="text-xs text-gray-500 truncate">{currentUser?.email}</p>
                                </div>
                            </div>
                        </div>
                        <nav className="p-2">
                            {menuItems.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => handleMenuClick(item.id)}
                                    className={`w-full flex items-center space-x-3 px-4 py-3 text-left rounded-lg transition duration-200 mb-1 ${activeMenu === item.id
                                        ? 'bg-blue-50 text-blue-600'
                                        : 'text-gray-700 hover:bg-gray-50'
                                        }`}
                                >
                                    <span className="text-lg">{item.mobileIcon}</span>
                                    <span className="font-medium">{item.label}</span>
                                </button>
                            ))}
                        </nav>

                    </div>
                </>
            )}

            {/* Desktop Sidebar */}
            <div className={`hidden lg:block w-64 bg-white shadow-lg ${isMobile ? 'fixed inset-0 z-50' : ''}`}>
                <div className="p-6 border-b border-gray-200">
                    <h1 className="text-xl font-bold text-gray-800">Agent Portal</h1>
                    <p className="text-sm text-gray-600 mt-1 truncate">
                        Welcome back, {currentUser?.name || 'User'}!
                    </p>
                </div>

                <nav className="mt-6">
                    {menuItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => handleMenuClick(item.id)}
                            className={`w-full flex items-center space-x-3 px-6 py-3 text-left transition duration-200 ${activeMenu === item.id
                                ? 'bg-blue-50 text-blue-600 border-r-2 border-blue-600'
                                : 'text-gray-700 hover:bg-gray-50'
                                }`}
                        >
                            <span className="text-gray-500">{item.icon}</span>
                            <span className="font-medium">{item.label}</span>
                        </button>
                    ))}
                </nav>


            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-auto">
                {!isMobile && (
                    <header className="bg-white shadow-sm border-b border-gray-200">
                        <div className="px-6 py-4">
                            <h1 className="text-xl sm:text-2xl font-semibold text-gray-800">
                                {menuItems.find(item => item.id === activeMenu)?.label}
                            </h1>
                            <p className="text-sm text-gray-600 mt-1">
                                Manage your profile and account settings
                            </p>
                        </div>
                    </header>
                )}

                <main className="min-h-[calc(100vh-80px)]">
                    {renderContent()}
                </main>

                {/* Mobile Bottom Navigation */}
                {isMobile && !isMobileMenuOpen && (
                    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-40">
                        <div className="flex justify-around items-center p-2">
                            {menuItems.slice(0, 3).map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => handleMenuClick(item.id)}
                                    className={`flex flex-col items-center justify-center p-2 rounded-lg transition duration-200 ${activeMenu === item.id
                                        ? 'text-blue-600 bg-blue-50'
                                        : 'text-gray-500 hover:text-gray-700'
                                        }`}
                                >
                                    <span className="text-xl">{item.mobileIcon}</span>
                                    <span className="text-xs mt-1">{item.label.split(' ')[0]}</span>
                                </button>
                            ))}
                            <button
                                onClick={() => setIsMobileMenuOpen(true)}
                                className="flex flex-col items-center justify-center p-2 rounded-lg text-gray-500 hover:text-gray-700"
                            >
                                <FaBars className="text-xl" />
                                <span className="text-xs mt-1">More</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AgentProfile;