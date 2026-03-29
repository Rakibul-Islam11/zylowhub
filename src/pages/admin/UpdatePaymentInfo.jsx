import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import Swal from "sweetalert2";

const UpdatePaymentInfo = () => {
    const [paymentData, setPaymentData] = useState({
        binanceUID: { UID: "" },
        binanceQR: {
            binanceQR: "",
            binanceBTC: ""
        },
        redPayUID: { UID: "" },
        redPayQR: {
            redPayQR: "",
            redPayBTC: ""
        },
        voucher: { voucherId: "" }
    });

    // ইমেজ প্রিভিউ স্টেট
    const [imagePreviews, setImagePreviews] = useState({
        binanceQR: null,
        binanceBTC: null,
        redPayQR: null,
        redPayBTC: null
    });

    // টেম্পোরারি ইমেজ ফাইলস
    const [imageFiles, setImageFiles] = useState({
        binanceQR: null,
        binanceBTC: null,
        redPayQR: null,
        redPayBTC: null
    });

    const [loading, setLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(null);

    // রেফারেন্স ফর ফাইল ইনপুট
    const fileInputRefs = {
        binanceQR: useRef(null),
        binanceBTC: useRef(null),
        redPayQR: useRef(null),
        redPayBTC: useRef(null)
    };

    // Fetch existing data
    useEffect(() => {
        fetchPaymentInfo();
    }, []);

    const fetchPaymentInfo = async () => {
        try {
            setIsFetching(true);
            const response = await axios.get("https://zilloway-server-with-ver.vercel.app/api/payment-info-update");

            if (response.data.success && response.data.data) {
                const data = response.data.data;
                setPaymentData(() => ({
                    binanceUID: data.binanceUID || { UID: "" },
                    binanceQR: data.binanceQR || { binanceQR: "", binanceBTC: "" },
                    redPayUID: data.redPayUID || { UID: "" },
                    redPayQR: data.redPayQR || { redPayQR: "", redPayBTC: "" },
                    voucher: data.voucher || { voucherId: "" }
                }));

                // ইমেজ URL থেকে প্রিভিউ সেট করুন
                if (data.binanceQR) {
                    setImagePreviews(prev => ({
                        ...prev,
                        binanceQR: data.binanceQR.binanceQR || null,
                        binanceBTC: data.binanceQR.binanceBTC || null
                    }));
                }
                if (data.redPayQR) {
                    setImagePreviews(prev => ({
                        ...prev,
                        redPayQR: data.redPayQR.redPayQR || null,
                        redPayBTC: data.redPayQR.redPayBTC || null
                    }));
                }

                Swal.fire({
                    icon: 'success',
                    title: 'Data Loaded!',
                    text: 'Payment information loaded successfully',
                    timer: 2000,
                    showConfirmButton: false,
                });
            }
        } catch (error) {
            console.log(error);

            Swal.fire({
                icon: 'error',
                title: 'Error!',
                text: 'Failed to load payment information',
            });
        } finally {
            setIsFetching(false);
        }
    };

    // টেক্সট ইনপুট হ্যান্ডলার
    const handleInputChange = (section, field, value) => {
        setPaymentData(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [field]: value
            }
        }));
    };

    // ইমেজ সিলেক্ট হ্যান্ডলার
    const handleImageSelect = async (field, e) => {
        const file = e.target.files[0];
        if (!file) return;

        // ফাইল ভ্যালিডেশন
        if (!file.type.startsWith('image/')) {
            Swal.fire({
                icon: 'error',
                title: 'Invalid File',
                text: 'Please select an image file',
            });
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            Swal.fire({
                icon: 'error',
                title: 'File Too Large',
                text: 'Image must be less than 5MB',
            });
            return;
        }

        // প্রিভিউ ক্রিয়েট
        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreviews(prev => ({
                ...prev,
                [field]: reader.result
            }));
        };
        reader.readAsDataURL(file);

        // ফাইল স্টোর করুন
        setImageFiles(prev => ({
            ...prev,
            [field]: file
        }));
    };

    // ইমেজ রিমুভ হ্যান্ডলার
    const handleImageRemove = (field) => {
        Swal.fire({
            title: 'Remove Image?',
            text: "Are you sure you want to remove this image?",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, remove it!',
            cancelButtonText: 'Cancel'
        }).then((result) => {
            if (result.isConfirmed) {
                setImagePreviews(prev => ({
                    ...prev,
                    [field]: null
                }));
                setImageFiles(prev => ({
                    ...prev,
                    [field]: null
                }));

                // Clear the file input
                if (fileInputRefs[field].current) {
                    fileInputRefs[field].current.value = '';
                }

                // Update payment data
                if (field.includes('binance')) {
                    const qrField = field === 'binanceQR' ? 'binanceQR' : 'binanceBTC';
                    setPaymentData(prev => ({
                        ...prev,
                        binanceQR: {
                            ...prev.binanceQR,
                            [qrField]: ""
                        }
                    }));
                } else {
                    const qrField = field === 'redPayQR' ? 'redPayQR' : 'redPayBTC';
                    setPaymentData(prev => ({
                        ...prev,
                        redPayQR: {
                            ...prev.redPayQR,
                            [qrField]: ""
                        }
                    }));
                }

                Swal.fire(
                    'Removed!',
                    'Image has been removed.',
                    'success'
                );
            }
        });
    };

    // ফর্ম সাবমিট হ্যান্ডলার - FIXED VERSION
    const handleSubmit = async (e) => {
        e.preventDefault();

        const result = await Swal.fire({
            title: 'Update All Information?',
            text: "This will update all payment information",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, update all!',
            cancelButtonText: 'Cancel'
        });

        if (!result.isConfirmed) return;

        try {
            setLoading(true);

            Swal.fire({
                title: 'Processing...',
                html: `
                    <div style="display: flex; flex-direction: column; align-items: center; padding: 20px;">
                        <div style="width: 50px; height: 50px; border: 5px solid #f3f3f3; border-top: 5px solid #3b82f6; border-radius: 50%; animation: spin 1s linear infinite;"></div>
                        <p style="margin-top: 20px; font-size: 16px; color: #555;">Updating payment information...</p>
                    </div>
                `,
                allowOutsideClick: false,
                showConfirmButton: false,
            });

            // Create FormData for file upload
            const formData = new FormData();

            // Add JSON data as individual fields
            formData.append('binanceUID', JSON.stringify(paymentData.binanceUID));
            formData.append('binanceQR', JSON.stringify(paymentData.binanceQR));
            formData.append('redPayUID', JSON.stringify(paymentData.redPayUID));
            formData.append('redPayQR', JSON.stringify(paymentData.redPayQR));
            formData.append('voucher', JSON.stringify(paymentData.voucher));

            // Add image files if available
            if (imageFiles.binanceQR) {
                formData.append('binanceQRImage', imageFiles.binanceQR);
            }
            if (imageFiles.binanceBTC) {
                formData.append('binanceBTCImage', imageFiles.binanceBTC);
            }
            if (imageFiles.redPayQR) {
                formData.append('redPayQRImage', imageFiles.redPayQR);
            }
            if (imageFiles.redPayBTC) {
                formData.append('redPayBTCImage', imageFiles.redPayBTC);
            }


            const response = await axios.put(
                "https://zilloway-server-with-ver.vercel.app/api/payment-info-update",
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );

            if (response.data.success) {
                Swal.close();
                Swal.fire({
                    icon: 'success',
                    title: 'Success!',
                    text: 'All payment information updated successfully!',
                    timer: 3000,
                    showConfirmButton: false,
                });

                // Clear temporary files
                setImageFiles({
                    binanceQR: null,
                    binanceBTC: null,
                    redPayQR: null,
                    redPayBTC: null
                });

                // Refresh data
                fetchPaymentInfo();
            }
        } catch (error) {
            console.error("Update error:", error);
            Swal.close();
            Swal.fire({
                icon: 'error',
                title: 'Update Failed!',
                text: error.response?.data?.message || "Failed to update payment information",
            });
        } finally {
            setLoading(false);
        }
    };

    // Individual section update with image - FIXED VERSION
    const handleSectionUpdate = async (sectionName) => {
        const sectionNames = {
            binanceUID: "Binance UID",
            binanceQR: "Binance QR Codes",
            redPayUID: "RedPay UID",
            redPayQR: "RedPay QR Codes",
            voucher: "Voucher Information"
        };

        const result = await Swal.fire({
            title: `Update ${sectionNames[sectionName]}?`,
            text: "This will update this section only",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, update!',
            cancelButtonText: 'Cancel'
        });

        if (!result.isConfirmed) return;

        try {
            setLoading(true);

            Swal.fire({
                title: 'Updating...',
                html: `
                    <div style="display: flex; flex-direction: column; align-items: center; padding: 20px;">
                        <div style="width: 40px; height: 40px; border: 4px solid rgba(59, 130, 246, 0.3); border-radius: 50%; border-top-color: #3b82f6; animation: spin 0.8s ease-in-out infinite;"></div>
                        <p style="margin-top: 20px; font-size: 16px; color: #555;">Updating ${sectionNames[sectionName]}...</p>
                    </div>
                `,
                allowOutsideClick: false,
                showConfirmButton: false,
            });

            let response;

            if (sectionName === 'binanceQR' || sectionName === 'redPayQR') {
                const formData = new FormData();

                // Add section data as JSON string
                formData.append(sectionName, JSON.stringify(paymentData[sectionName]));

                if (sectionName === 'binanceQR') {
                    if (imageFiles.binanceQR) {
                        formData.append('image1', imageFiles.binanceQR);
                    }
                    if (imageFiles.binanceBTC) {
                        formData.append('image2', imageFiles.binanceBTC);
                    }
                } else if (sectionName === 'redPayQR') {
                    if (imageFiles.redPayQR) {
                        formData.append('image1', imageFiles.redPayQR);
                    }
                    if (imageFiles.redPayBTC) {
                        formData.append('image2', imageFiles.redPayBTC);
                    }
                }

                response = await axios.put(
                    `https://zilloway-server-with-ver.vercel.app/api/payment-info-update/section/${sectionName}`,
                    formData,
                    {
                        headers: {
                            'Content-Type': 'multipart/form-data',
                        },
                    }
                );
            } else {
                // For non-image sections, send JSON directly
                response = await axios.put(
                    `https://zilloway-server-with-ver.vercel.app/api/payment-info-update/section/${sectionName}`,
                    { [sectionName]: paymentData[sectionName] },
                    {
                        headers: {
                            'Content-Type': 'application/json',
                        },
                    }
                );
            }

            if (response.data.success) {
                Swal.close();
                Swal.fire({
                    icon: 'success',
                    title: 'Updated!',
                    text: `${sectionNames[sectionName]} has been updated!`,
                    timer: 2000,
                    showConfirmButton: false,
                });

                // Clear temporary files for this section
                if (sectionName === 'binanceQR') {
                    setImageFiles(prev => ({
                        ...prev,
                        binanceQR: null,
                        binanceBTC: null
                    }));
                } else if (sectionName === 'redPayQR') {
                    setImageFiles(prev => ({
                        ...prev,
                        redPayQR: null,
                        redPayBTC: null
                    }));
                }
            }
        } catch (error) {
            console.error(`Update error for ${sectionName}:`, error);
            Swal.close();
            Swal.fire({
                icon: 'error',
                title: 'Update Failed!',
                text: `Failed to update ${sectionNames[sectionName]}`,
            });
        } finally {
            setLoading(false);
        }
    };

    const handleClearAll = async () => {
        const result = await Swal.fire({
            title: 'Clear All?',
            text: "This will clear all form data including images",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, clear all!',
            cancelButtonText: 'Cancel'
        });

        if (result.isConfirmed) {
            setPaymentData({
                binanceUID: { UID: "" },
                binanceQR: { binanceQR: "", binanceBTC: "" },
                redPayUID: { UID: "" },
                redPayQR: { redPayQR: "", redPayBTC: "" },
                voucher: { voucherId: "" }
            });

            setImagePreviews({
                binanceQR: null,
                binanceBTC: null,
                redPayQR: null,
                redPayBTC: null
            });

            setImageFiles({
                binanceQR: null,
                binanceBTC: null,
                redPayQR: null,
                redPayBTC: null
            });

            // Clear file inputs
            Object.values(fileInputRefs).forEach(ref => {
                if (ref.current) ref.current.value = '';
            });

            Swal.fire('Cleared!', 'All data has been cleared.', 'success');
        }
    };

    // Image Preview Component
    const ImagePreview = ({ field, label, previewUrl, existingUrl }) => {
        const displayUrl = previewUrl || existingUrl;

        return (
            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>

                {displayUrl ? (
                    <div className="relative group">
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                            <div className="flex flex-col items-center">
                                <img
                                    src={displayUrl}
                                    alt={label}
                                    className="max-h-48 rounded-lg mb-3 shadow-md"
                                />
                                <div className="flex space-x-2">
                                    <a
                                        href={displayUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm hover:bg-blue-200 transition"
                                    >
                                        View Full
                                    </a>
                                    <button
                                        type="button"
                                        onClick={() => handleImageRemove(field)}
                                        className="px-3 py-1 bg-red-100 text-red-700 rounded-lg text-sm hover:bg-red-200 transition"
                                        disabled={uploadingImage === field}
                                    >
                                        {uploadingImage === field ? 'Removing...' : 'Remove'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition cursor-pointer"
                        onClick={() => fileInputRefs[field].current?.click()}>
                        <svg className="w-12 h-12 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <p className="mt-2 text-sm text-gray-600">Click to upload image</p>
                        <p className="text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
                    </div>
                )}

                <input
                    type="file"
                    ref={fileInputRefs[field]}
                    onChange={(e) => handleImageSelect(field, e)}
                    accept="image/*"
                    className="hidden"
                />

                {!displayUrl && (
                    <div className="mt-2">
                        <button
                            type="button"
                            onClick={() => fileInputRefs[field].current?.click()}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
                        >
                            Select Image
                        </button>
                    </div>
                )}
            </div>
        );
    };

    // Full page loader
    if (isFetching && !paymentData.binanceUID.UID) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen">
                <div className="w-24 h-24 border-8 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
                <p className="mt-8 text-xl font-semibold text-gray-700">Loading Payment Information</p>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto p-4">
            <h2 className="text-3xl font-bold mb-8 text-center text-gray-800">
                Update Payment Information
            </h2>

            {isFetching && (
                <div className="mb-6 p-4 bg-blue-50 rounded-xl flex items-center justify-center">
                    <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
                        <p className="text-blue-700 font-medium">Refreshing data...</p>
                    </div>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Binance UID Section */}
                <div className="bg-white p-6 rounded-xl shadow-lg border">
                    <h3 className="text-xl font-bold mb-4">Binance UID</h3>
                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-gray-700">UID Number</label>
                        <input
                            type="text"
                            value={paymentData.binanceUID.UID || ""}
                            onChange={(e) => handleInputChange("binanceUID", "UID", e.target.value)}
                            className="w-full p-3.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="Enter Binance UID"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={() => handleSectionUpdate("binanceUID")}
                        disabled={loading}
                        className="mt-6 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    >
                        Update Binance UID Only
                    </button>
                </div>

                {/* Binance QR Section */}
                <div className="bg-white p-6 rounded-xl shadow-lg border">
                    <div className="flex items-center mb-4">
                        <div className="w-3 h-8 bg-blue-600 rounded-full mr-3"></div>
                        <h3 className="text-xl font-bold">Binance QR Codes</h3>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        {/* Binance QR Image Upload */}
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <ImagePreview
                                field="binanceQR"
                                label="Binance QR Code"
                                previewUrl={imagePreviews.binanceQR}
                                existingUrl={paymentData.binanceQR?.binanceQR}
                            />
                        </div>

                        {/* Binance BTC QR Image Upload */}
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <ImagePreview
                                field="binanceBTC"
                                label="Binance BTC QR Code"
                                previewUrl={imagePreviews.binanceBTC}
                                existingUrl={paymentData.binanceQR?.binanceBTC}
                            />
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => handleSectionUpdate("binanceQR")}
                        disabled={loading || uploadingImage}
                        className="mt-6 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    >
                        {uploadingImage ? 'Uploading...' : 'Update Binance QR Only'}
                    </button>
                </div>

                {/* RedPay UID Section */}
                <div className="bg-white p-6 rounded-xl shadow-lg border">
                    <h3 className="text-xl font-bold mb-4">RedPay UID</h3>
                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-gray-700">UID Number</label>
                        <input
                            type="text"
                            value={paymentData.redPayUID.UID || ""}
                            onChange={(e) => handleInputChange("redPayUID", "UID", e.target.value)}
                            className="w-full p-3.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="Enter RedPay UID"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={() => handleSectionUpdate("redPayUID")}
                        disabled={loading}
                        className="mt-6 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    >
                        Update RedPay UID Only
                    </button>
                </div>

                {/* RedPay QR Section */}
                <div className="bg-white p-6 rounded-xl shadow-lg border">
                    <div className="flex items-center mb-4">
                        <div className="w-3 h-8 bg-red-600 rounded-full mr-3"></div>
                        <h3 className="text-xl font-bold">RedPay QR Codes</h3>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        {/* RedPay QR Image Upload */}
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <ImagePreview
                                field="redPayQR"
                                label="RedPay QR Code"
                                previewUrl={imagePreviews.redPayQR}
                                existingUrl={paymentData.redPayQR?.redPayQR}
                            />
                        </div>

                        {/* RedPay BTC QR Image Upload */}
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <ImagePreview
                                field="redPayBTC"
                                label="RedPay BTC QR Code"
                                previewUrl={imagePreviews.redPayBTC}
                                existingUrl={paymentData.redPayQR?.redPayBTC}
                            />
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => handleSectionUpdate("redPayQR")}
                        disabled={loading || uploadingImage}
                        className="mt-6 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                    >
                        {uploadingImage ? 'Uploading...' : 'Update RedPay QR Only'}
                    </button>
                </div>

                {/* Voucher Section */}
                <div className="bg-white p-6 rounded-xl shadow-lg border">
                    <h3 className="text-xl font-bold mb-4">Voucher Information</h3>
                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-gray-700">Voucher ID</label>
                        <input
                            type="text"
                            value={paymentData.voucher.voucherId || ""}
                            onChange={(e) => handleInputChange("voucher", "voucherId", e.target.value)}
                            className="w-full p-3.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="Enter Voucher ID"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={() => handleSectionUpdate("voucher")}
                        disabled={loading}
                        className="mt-6 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    >
                        Update Voucher Only
                    </button>
                </div>

                {/* Form Actions */}
                <div className="flex flex-col lg:flex-row justify-between items-center pt-8 space-y-6 lg:space-y-0">
                    <button
                        type="button"
                        onClick={fetchPaymentInfo}
                        disabled={isFetching || loading}
                        className="px-6 py-3.5 bg-gray-600 text-white rounded-xl hover:bg-gray-700 disabled:opacity-50"
                    >
                        {isFetching ? 'Refreshing...' : 'Refresh Data'}
                    </button>

                    <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6">
                        <button
                            type="button"
                            onClick={handleClearAll}
                            disabled={loading || isFetching}
                            className="px-6 py-3.5 bg-red-500 text-white rounded-xl hover:bg-red-600 disabled:opacity-50"
                        >
                            Clear All Fields
                        </button>

                        <button
                            type="submit"
                            disabled={loading || isFetching || uploadingImage}
                            className="px-8 py-3.5 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 disabled:opacity-50"
                        >
                            {loading ? 'Updating...' : 'Update All Information'}
                        </button>
                    </div>
                </div>
            </form>

            {/* Current Data Preview */}
            <div className="mt-12 bg-gray-50 p-6 rounded-xl border">
                <h3 className="text-xl font-bold mb-4">Current Data Preview</h3>
                <pre className="text-sm bg-white p-4 rounded-lg overflow-auto border max-h-96">
                    {JSON.stringify(paymentData, null, 2)}
                </pre>
            </div>
        </div>
    );
};

export default UpdatePaymentInfo;