import { useState, useRef, useContext, useEffect } from "react";
import { FormContext } from "../../../../all-contextApi/FormContext/FormContext";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { authContext } from "../../../../all-contextApi/auth-context/AuthProviderFirebase";
import PageHead from "../../../PageHead";

const Media = () => {
    const { userProfile } = useContext(authContext);
    const { formData, setFormData } = useContext(FormContext);
    const [photos, setPhotos] = useState([]);
    const [selectedPhoto, setSelectedPhoto] = useState(null);
    const [editCaption, setEditCaption] = useState("");
    const [uploading, setUploading] = useState(false);
    const [validationError, setValidationError] = useState("");
    const [isDragOver, setIsDragOver] = useState(false);
    const fileInputRef = useRef(null);
    const dropZoneRef = useRef(null);
    const navigate = useNavigate();

    // ✅ Check validation whenever photos change
    useEffect(() => {
        if (photos.length === 0) {
            setValidationError("At least one photo is required");
        } else {
            setValidationError("");
        }
    }, [photos]);

    // ✅ Drag and Drop Event Handlers
    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(true);
    };

    const handleDragEnter = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();

        // Only set drag over to false if leaving the drop zone
        if (!dropZoneRef.current?.contains(e.relatedTarget)) {
            setIsDragOver(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);

        const files = Array.from(e.dataTransfer.files);
        const imageFiles = files.filter(file => file.type.startsWith('image/'));

        if (imageFiles.length > 0) {
            handleFileUpload(imageFiles);
        } else {
            Swal.fire({
                title: '❌ Invalid Files',
                text: 'Please drop only image files',
                icon: 'error',
                confirmButtonText: 'OK',
                confirmButtonColor: '#EF4444'
            });
        }
    };

    // ✅ Handle file upload from both drag & drop and file input
    const handleFileUpload = async (files) => {
        if (!files.length) return;

        setUploading(true);
        setValidationError(""); // Clear error when user starts uploading

        const uploadedPhotos = [];
        let successCount = 0;
        let errorCount = 0;

        try {
            // ✅ নতুন API ব্যবহার করে একসাথে সব ফাইল আপলোড
            const formDataFile = new FormData();

            // সিঙ্গেল বা মাল্টিপল যেকোনো ক্ষেত্রে কাজ করবে
            files.forEach(file => {
                formDataFile.append("images", file); // একই ফিল্ড নামে সব ফাইল
            });

            const response = await axios.post(
                "https://zilloway-server-with-ver.vercel.app/api/rent-post/upload-image",
                formDataFile,
                {
                    headers: { "Content-Type": "multipart/form-data" },
                    withCredentials: true,
                    timeout: 60000, // 60 seconds timeout
                }
            );

            // ✅ API রেসপন্স হ্যান্ডলিং
            if (response.data.success) {
                const responseData = response.data.payload;

                // সিঙ্গেল ইমেজ রেসপন্স হ্যান্ডলিং
                if (responseData.imageUrl) {
                    const newPhoto = {
                        id: Math.random().toString(36).substr(2, 9),
                        file: files[0],
                        url: responseData.imageUrl,
                        publicId: responseData.publicId,
                        name: files[0].name,
                        caption: "",
                        isPrimary: photos.length === 0
                    };
                    uploadedPhotos.push(newPhoto);
                    successCount = 1;
                }
                // মাল্টিপল ইমেজ রেসপন্স হ্যান্ডলিং
                else if (Array.isArray(responseData)) {
                    responseData.forEach((item, index) => {
                        const newPhoto = {
                            id: Math.random().toString(36).substr(2, 9),
                            file: files[index],
                            url: item.imageUrl,
                            publicId: item.publicId,
                            name: files[index].name,
                            caption: "",
                            isPrimary: photos.length === 0 && index === 0
                        };
                        uploadedPhotos.push(newPhoto);
                    });
                    successCount = responseData.length;
                }

                // ✅ Update progress alert with success
                Swal.update({
                    html: `
                        <div class="text-center">
                            <div class="mb-4">
                                <div class="w-12 h-12 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mx-auto"></div>
                            </div>
                            <p class="text-gray-700">Processing ${files.length} image(s)...</p>
                            <p class="text-sm text-green-600 mt-2">✅ ${successCount}/${files.length} processed successfully</p>
                            <p class="text-sm text-gray-500">Finalizing upload...</p>
                        </div>
                    `
                });

            } else {
                throw new Error(response.data.message || "Upload failed");
            }

        } catch (err) {
            console.error("Upload failed:", err);
            errorCount = files.length;

            // ✅ এরর মেসেজ হ্যান্ডলিং
            let errorMessage = "Upload failed. Please try again.";

            if (err.response?.data?.message) {
                errorMessage = err.response.data.message;
            } else if (err.message.includes("timeout")) {
                errorMessage = "Upload timeout. Please try again with smaller files.";
            } else if (err.message.includes("Network Error")) {
                errorMessage = "Network error. Please check your connection.";
            }

            // ✅ Update progress alert with error
            Swal.update({
                html: `
                    <div class="text-center">
                        <div class="mb-4">
                            <div class="w-12 h-12 border-4 border-red-200 border-t-red-600 rounded-full animate-spin mx-auto"></div>
                        </div>
                        <p class="text-gray-700">Uploading ${files.length} image(s)...</p>
                        <p class="text-sm text-red-600">❌ All ${files.length} images failed</p>
                        <p class="text-sm text-gray-500">Error: ${errorMessage}</p>
                    </div>
                `
            });
        }

        // Close the progress alert
        await Swal.close();

        // ✅ শুধুমাত্র সফল আপলোড করা ফটো যোগ করুন
        if (uploadedPhotos.length > 0) {
            const updatedPhotos = [...photos, ...uploadedPhotos];
            setPhotos(updatedPhotos);

            setFormData((prev) => ({
                ...prev,
                photos: updatedPhotos.map(p => ({
                    id: p.id,
                    url: p.url,
                    publicId: p.publicId,
                    caption: p.caption,
                    isPrimary: p.isPrimary
                })),
            }));
        }

        setUploading(false);

        // ✅ Show completion alert
        if (uploadedPhotos.length > 0) {
            Swal.fire({
                title: '✅ Upload Complete!',
                html: `
                    <div class="text-center">
                        <p class="text-gray-700 mb-3">Successfully uploaded ${successCount} image(s)</p>
                        ${errorCount > 0 ?
                        `<p class="text-red-600 text-sm">${errorCount} image(s) failed to upload</p>` :
                        `<p class="text-green-600 text-sm">All images uploaded successfully!</p>`
                    }
                        <div class="mt-4 grid grid-cols-3 gap-2 max-h-32 overflow-y-auto">
                            ${uploadedPhotos.slice(0, 6).map(photo => `
                                <div class="bg-gray-100 rounded p-1">
                                    <img src="${photo.url}" alt="${photo.name}" class="w-full h-12 object-cover rounded" />
                                    <p class="text-xs text-gray-600 truncate mt-1">${photo.name.substring(0, 10)}...</p>
                                </div>
                            `).join('')}
                        </div>
                        ${uploadedPhotos.length > 6 ?
                        `<p class="text-sm text-gray-500 mt-2">+ ${uploadedPhotos.length - 6} more images</p>` :
                        ''
                    }
                    </div>
                `,
                icon: successCount > 0 ? 'success' : 'error',
                confirmButtonText: 'Continue',
                confirmButtonColor: '#10B981',
                timer: errorCount > 0 ? 5000 : 3000,
                timerProgressBar: true
            });
        } else {
            // All uploads failed
            Swal.fire({
                title: '❌ Upload Failed',
                text: 'All images failed to upload. Please try again.',
                icon: 'error',
                confirmButtonText: 'OK',
                confirmButtonColor: '#EF4444'
            });
        }
    };

    // Handle image upload from file input - Updated for new API
    const handlePhotoUpload = async (event) => {
        const files = Array.from(event.target.files);
        if (!files.length) return;
        await handleFileUpload(files);
        event.target.value = ""; // Reset file input
    };

    // Set photo as primary
    const setAsPrimary = (photoId) => {
        const updatedPhotos = photos.map(photo => ({
            ...photo,
            isPrimary: photo.id === photoId
        }));
        setPhotos(updatedPhotos);

        setFormData(prev => ({
            ...prev,
            photos: prev.photos?.map(photo => ({
                ...photo,
                isPrimary: photo.id === photoId
            }))
        }));

        // ✅ Show success message for primary photo change
        Swal.fire({
            title: '✅ Primary Photo Set!',
            text: 'This photo will be shown as the main image in your listing',
            icon: 'success',
            confirmButtonText: 'OK',
            confirmButtonColor: '#10B981',
            timer: 2000,
            timerProgressBar: true
        });
    };

    // Remove photo with Cloudinary deletion
    const removePhoto = async (id) => {
        const photoToRemove = photos.find(photo => photo.id === id);
        const wasPrimary = photoToRemove?.isPrimary;

        // ✅ Cloudinary থেকে ইমেজ ডিলিট করুন (ঐচ্ছিক)
        if (photoToRemove?.publicId) {
            try {
                await axios.delete(
                    "https://zilloway-server-with-ver.vercel.app/api/rent-post/delete-images",
                    {
                        data: { publicIds: photoToRemove.publicId },
                        withCredentials: true,
                    }
                );
            } catch (error) {
                console.error("Failed to delete from Cloudinary:", error);
                // Cloudinary ডিলিট ফেইল হলেও লোকালি রিমুভ করবে
            }
        }

        const updatedPhotos = photos.filter(photo => photo.id !== id);
        setPhotos(updatedPhotos);

        setFormData(prev => ({
            ...prev,
            photos: prev.photos?.filter(photo => photo.id !== id)
        }));

        if (wasPrimary && updatedPhotos.length > 0) {
            setAsPrimary(updatedPhotos[0].id);
        }

        if (selectedPhoto && selectedPhoto.id === id) {
            setSelectedPhoto(null);
        }

        // ✅ Show deletion confirmation
        Swal.fire({
            title: '🗑️ Photo Removed',
            text: 'The photo has been successfully removed from your listing',
            icon: 'info',
            confirmButtonText: 'OK',
            confirmButtonColor: '#6B7280',
            timer: 2000,
            timerProgressBar: true
        });
    };

    const openEditModal = (photo) => {
        setSelectedPhoto(photo);
        setEditCaption(photo.caption || "");
    };

    const closeEditModal = () => {
        setSelectedPhoto(null);
        setEditCaption("");
    };

    const saveCaption = () => {
        if (!selectedPhoto) return;

        const updatedPhotos = photos.map(photo =>
            photo.id === selectedPhoto.id ? { ...photo, caption: editCaption } : photo
        );
        setPhotos(updatedPhotos);

        setFormData(prev => ({
            ...prev,
            photos: prev.photos?.map(photo =>
                photo.id === selectedPhoto.id ? { ...photo, caption: editCaption } : photo
            ),
        }));

        closeEditModal();

        // ✅ Show caption saved confirmation
        Swal.fire({
            title: '✅ Caption Saved!',
            text: 'Your photo caption has been updated successfully',
            icon: 'success',
            confirmButtonText: 'OK',
            confirmButtonColor: '#10B981',
            timer: 2000,
            timerProgressBar: true
        });
    };

    const deleteSelectedPhoto = () => {
        if (selectedPhoto) {
            removePhoto(selectedPhoto.id);
            closeEditModal();
        }
    };

    // ✅ Validate before proceeding
    const validateMedia = () => {
        if (photos.length === 0) {
            setValidationError("Please upload at least one photo to continue");

            // ✅ Show validation error alert
            Swal.fire({
                title: '⚠️ Photos Required',
                text: 'Please upload at least one photo to continue',
                icon: 'warning',
                confirmButtonText: 'Upload Photos',
                confirmButtonColor: '#3B82F6'
            }).then(() => {
                // Focus on upload button
                fileInputRef.current?.click();
            });
            return false;
        }
        return true;
    };

    // ✅ Check if location requires premium service
    const checkLocationForPremium = () => {
        const country = formData.state?.country;
        const state = formData.state?.state;

        // Premium required states
        const usStates = ["New York", "Nevada", "Illinois", "California", "Florida", "Texas"];

        // Check if country is US and state is NOT in the premium list
        if (country === "United States" && !usStates.includes(state)) {
            return true; // Show premium alert
        }

        return false; // Don't show premium alert
    };

    // Handle Next Button Click with Premium Service Alert - UPDATED
    const handleNextClick = () => {
        // ✅ First validate media
        if (!validateMedia()) {
            // Scroll to top to show error message
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        // ✅ Check if user already has premium (paymentTicket or VOUCHER)
        if (userProfile.paymentTicket || userProfile.lastPaymentMethod === "VOUCHER") {

            // Update form data with needPremium=false (since they already have premium)
            setFormData(prev => ({
                ...prev,
                needPremium: false,
                isPremium: true, // They are already premium
                premiumAmount: 0, // Already paid
                premiumFeatures: [
                    "Featured listing placement",
                    "Priority in search results",
                    "Enhanced visibility",
                    "Professional badge",
                    "10x more views"
                ]
            }));

            // Navigate directly to review page
            navigate("/get-info-property/riview-publish");
            return;
        }

        // ✅ Check location for premium service requirement
        const shouldShowPremiumAlert = checkLocationForPremium();

        if (shouldShowPremiumAlert) {
            // ✅ Show premium service alert for users without premium
            Swal.fire({
                title: 'Premium Service',
                html: `
                    <div class="text-left">
                        <p class="mb-4 text-gray-700">Do you want to post this with our premium service?</p>
                        <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                            <h4 class="font-semibold text-blue-800 mb-2">Premium Benefits:</h4>
                            <ul class="list-disc list-inside text-sm text-blue-700 space-y-1">
                                <li>Featured listing placement</li>
                                <li>Priority in search results</li>
                                <li>Enhanced visibility</li>
                                <li>Professional badge</li>
                                <li>10x more views</li>
                            </ul>
                        </div>
                        <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                            <p class="font-semibold text-lg text-yellow-700 text-center">Cost: $2.00 (one-time fee)</p>
                        </div>
                    </div>
                `,
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'Yes, Go Premium ($2)',
                cancelButtonText: 'No, Post for Free',
                confirmButtonColor: '#3085d6',
                cancelButtonColor: '#6b7280',
                reverseButtons: true,
                customClass: {
                    popup: 'premium-alert-popup'
                }
            }).then((result) => {
                if (result.isConfirmed) {
                    // User selected Premium service - set needPremium=true
                    setFormData(prev => ({
                        ...prev,
                        needPremium: true, // ✅ User wants premium
                        isPremium: false,  // Not yet premium (needs payment)
                        premiumAmount: 2.00,
                        premiumFeatures: [
                            "Featured listing placement",
                            "Priority in search results",
                            "Enhanced visibility",
                            "Professional badge",
                            "10x more views"
                        ]
                    }));

                    // Show confirmation
                    Swal.fire({
                        title: '✅ Premium Selected',
                        text: 'Your listing will be posted with premium features.',
                        icon: 'info',
                        confirmButtonText: 'Continue to Review',
                        confirmButtonColor: '#10B981',
                        timer: 2000,
                        timerProgressBar: true
                    }).then(() => {
                        navigate("/get-info-property/riview-publish");
                    });

                } else {
                    // User selected Free service - set needPremium=false
                    setFormData(prev => ({
                        ...prev,
                        needPremium: false, // ✅ User wants free posting
                        isPremium: false,
                        premiumAmount: 0
                    }));

                    Swal.fire({
                        title: '✅ Free Listing',
                        text: 'Your listing will be posted as a free listing.',
                        icon: 'info',
                        confirmButtonText: 'Continue to Review',
                        confirmButtonColor: '#6B7280',
                        timer: 2000,
                        timerProgressBar: true
                    }).then(() => {
                        navigate("/get-info-property/riview-publish");
                    });
                }
            });
        } else {
            // Location doesn't require premium service, proceed directly
            setFormData(prev => ({
                ...prev,
                needPremium: false,
                isPremium: false,
                premiumAmount: 0
            }));

            navigate("/get-info-property/riview-publish");
        }
    };

    return (
        <div className="w-full mx-auto p-4 sm:p-6">
            {/* 🔥 HERE: Add Page Head for SEO */}
            <PageHead
                title="zylowhub | upload-images"
            />
            {/* Header Section */}
            <div className="mb-6 sm:mb-8">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 sm:mb-4">Add photos</h1>
                <p className="text-base sm:text-lg text-gray-700">
                    Photos help renters imagine living in your place.
                </p>

                {/* ✅ Validation Error Message */}
                {validationError && (
                    <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <div className="flex items-center gap-2">
                            <span className="text-red-500">⚠</span>
                            <p className="text-red-700 font-medium">{validationError}</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Main Content */}
            <div className="flex flex-col lg:flex-row gap-4 sm:gap-5">
                {/* Image Upload Section */}
                <div className="bg-white w-full lg:flex-1 rounded-lg border border-gray-200 shadow-sm p-4 sm:p-6">
                    <div className="mb-4 sm:mb-6">
                        {/* ✅ Drag and Drop Zone */}
                        <div
                            ref={dropZoneRef}
                            className={`border-2 border-dashed rounded-xl p-6 sm:p-8 text-center transition-all duration-300 cursor-pointer mb-4
                                ${isDragOver
                                    ? 'border-blue-500 bg-blue-50 border-2'
                                    : 'border-gray-300 hover:border-blue-400 hover:bg-blue-25'
                                }
                                ${uploading ? 'opacity-50 cursor-not-allowed' : ''}
                            `}
                            onDragOver={handleDragOver}
                            onDragEnter={handleDragEnter}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            onClick={() => !uploading && fileInputRef.current?.click()}
                        >
                            <div className="flex flex-col items-center justify-center space-y-4">
                                {/* Drag Icon */}
                                <div className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors
                                    ${isDragOver ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'}
                                `}>
                                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                    </svg>
                                </div>

                                {/* Text Content */}
                                <div className="space-y-2">
                                    <h3 className="text-lg font-semibold text-gray-900">
                                        {isDragOver ? 'Drop images here' : 'Drag & drop images here'}
                                    </h3>
                                    <p className="text-sm text-gray-600">
                                        or{' '}
                                        <span className="text-blue-600 font-medium hover:text-blue-700">
                                            click to browse
                                        </span>
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        Supports JPG, PNG, WEBP • Max 10MB per image
                                    </p>
                                </div>

                                {/* Upload Progress */}
                                {uploading && (
                                    <div className="w-full max-w-xs">
                                        <div className="flex items-center justify-center space-x-2 text-sm text-blue-600">
                                            <div className="w-4 h-4 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                                            <span>Uploading...</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Hidden File Input */}
                            <input
                                ref={fileInputRef}
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={handlePhotoUpload}
                                className="hidden"
                                disabled={uploading}
                            />
                        </div>

                        {/* ✅ Photo Requirement Note */}
                        <div className="text-center">
                            <p className="text-sm text-gray-600">
                                <span className="text-red-500">*</span> At least one photo is required
                            </p>
                            <p className="text-xs text-green-600 mt-1">
                                ✅ Fast bulk upload supported • Drag & drop enabled
                            </p>
                        </div>
                    </div>

                    {photos.length > 0 ? (
                        <div className="border-t border-gray-200 pt-4 sm:pt-6">
                            <h3 className="text-lg font-medium text-gray-900 mb-3 sm:mb-4">
                                Uploaded Photos ({photos.length})
                            </h3>

                            {/* Photos Grid */}
                            <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
                                {photos.map((photo, index) => (
                                    <div
                                        key={photo.id}
                                        className="relative group bg-gray-100 rounded-lg overflow-hidden aspect-square cursor-pointer"
                                        onClick={() => openEditModal(photo)}
                                    >
                                        <img
                                            src={photo.url}
                                            alt={photo.name}
                                            className="w-full h-full object-cover"
                                            loading="lazy"
                                        />

                                        <div className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 bg-black bg-opacity-50 text-white text-[10px] xs:text-xs px-1.5 py-0.5 sm:px-2 sm:py-1 rounded">
                                            {index + 1}
                                        </div>

                                        {photo.isPrimary && (
                                            <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 bg-green-600 text-white text-[10px] xs:text-xs px-1.5 py-0.5 sm:px-2 sm:py-1 rounded font-medium">
                                                Primary
                                            </div>
                                        )}

                                        {!photo.isPrimary && (
                                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setAsPrimary(photo.id);
                                                    }}
                                                    className="opacity-0 group-hover:opacity-100 bg-blue-600 text-white text-[10px] xs:text-xs px-2 py-1 sm:px-3 sm:py-1 rounded hover:bg-blue-700 transition-opacity duration-200"
                                                >
                                                    Set Primary
                                                </button>
                                            </div>
                                        )}

                                        {photo.caption && (
                                            <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-[10px] xs:text-xs p-1.5 sm:p-2 truncate">
                                                {photo.caption}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {photos.some(photo => photo.isPrimary) && (
                                <div className="mt-3 sm:mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                    <p className="text-xs sm:text-sm text-blue-800">
                                        <strong>Primary photo:</strong> This will be the main photo that renters see first in your listing.
                                    </p>
                                </div>
                            )}
                        </div>
                    ) : (
                        // ✅ Empty State with Clear Message
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                            <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <p className="text-gray-600 mb-2">No photos uploaded yet</p>
                            <p className="text-sm text-gray-500">
                                Drag & drop images or click the upload area above
                            </p>
                        </div>
                    )}
                </div>

                {/* Tips Section */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 sm:p-6 lg:w-80 xl:w-96">
                    <h3 className="text-lg font-semibold text-gray-800 mb-3 sm:mb-4">Photo Tips</h3>
                    <ul className="space-y-2 text-gray-700 text-sm sm:text-base">
                        <li className="flex items-start">
                            <span className="text-yellow-600 mr-2 mt-1">•</span>
                            <span>Upload high-quality, well-lit photos</span>
                        </li>
                        <li className="flex items-start">
                            <span className="text-yellow-600 mr-2 mt-1">•</span>
                            <span>Show different angles of each room</span>
                        </li>
                        <li className="flex items-start">
                            <span className="text-yellow-600 mr-2 mt-1">•</span>
                            <span>Include photos of amenities and common areas</span>
                        </li>
                        <li className="flex items-start font-semibold text-green-600">
                            <span className="mr-2 mt-1">•</span>
                            <span>The first photo uploaded becomes your primary photo</span>
                        </li>
                        <li className="flex items-start font-semibold text-red-600">
                            <span className="mr-2 mt-1">•</span>
                            <span>At least one photo is required</span>
                        </li>
                        <li className="flex items-start text-blue-600">
                            <span className="mr-2 mt-1">•</span>
                            <span>Drag & drop supported for easy upload</span>
                        </li>
                        <li className="flex items-start text-blue-600">
                            <span className="mr-2 mt-1">•</span>
                            <span>Fast bulk upload supported</span>
                        </li>
                    </ul>
                </div>
            </div>

            {/* Edit Photo Modal */}
            {selectedPhoto && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-3 sm:p-4 z-50">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-xs sm:max-w-sm mx-auto">
                        <div className="p-3 sm:p-4 border-b border-gray-200">
                            <h2 className="text-lg font-semibold text-gray-800 text-center">Edit Photo</h2>
                            {selectedPhoto.isPrimary && (
                                <p className="text-xs text-green-600 text-center mt-1">✓ Primary Photo</p>
                            )}
                        </div>

                        <div className="p-3">
                            <div className="bg-gray-100 rounded-lg overflow-hidden aspect-square mb-3">
                                <img
                                    src={selectedPhoto.url}
                                    alt={selectedPhoto.name}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        </div>

                        <div className="px-3 pb-3">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Caption</label>
                            <textarea
                                value={editCaption}
                                onChange={(e) => setEditCaption(e.target.value)}
                                placeholder="Describe this photo"
                                rows="2"
                                maxLength={255}
                                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
                            />
                            <div className="flex justify-between items-center mt-1 text-xs">
                                <span className="text-gray-500">Max 255 characters</span>
                                <span className={editCaption.length >= 255 ? 'text-red-600' : 'text-gray-500'}>
                                    {editCaption.length}/255
                                </span>
                            </div>
                        </div>

                        <div className="p-3 border-t border-gray-200 bg-gray-50 rounded-b-xl">
                            <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-2">
                                <button
                                    onClick={deleteSelectedPhoto}
                                    className="py-2 px-3 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 text-sm col-span-1"
                                >
                                    Delete
                                </button>
                                {!selectedPhoto.isPrimary && (
                                    <button
                                        onClick={() => {
                                            setAsPrimary(selectedPhoto.id);
                                            closeEditModal();
                                        }}
                                        className="py-2 px-3 border border-green-300 text-green-600 rounded-lg hover:bg-green-50 text-sm col-span-1"
                                    >
                                        Set Primary
                                    </button>
                                )}
                                <button
                                    onClick={closeEditModal}
                                    className={`py-2 px-3 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100 text-sm ${!selectedPhoto.isPrimary ? 'col-span-2 sm:col-span-1' : 'col-span-1'}`}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={saveCaption}
                                    className="py-2 px-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm col-span-2 sm:col-span-1"
                                >
                                    Save
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Next Button */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 py-4 px-6 shadow-lg">
                <div className="max-w-4xl mx-auto flex justify-end">
                    <button
                        onClick={handleNextClick}
                        disabled={photos.length === 0}
                        className={`px-8 py-3 rounded-lg transition-colors ${photos.length === 0
                            ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                            }`}
                    >
                        Next
                    </button>
                </div>

                {/* ✅ Validation Message for Next Button */}
                {photos.length === 0 && (
                    <div className="max-w-4xl mx-auto mt-2">
                        <p className="text-xs text-red-600 text-center">
                            ⚠ Please upload at least one photo to continue
                        </p>
                    </div>
                )}
            </div>

            {/* Bottom padding for mobile navigation */}
            <div className="h-16 sm:h-20"></div>
        </div>
    );
};

export default Media;