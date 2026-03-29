import { useContext, useState, useEffect } from "react";
import { authContext } from "../../all-contextApi/auth-context/AuthProviderFirebase";
import { useNavigate, useLocation } from "react-router-dom";
import Swal from "sweetalert2";
import axios from "axios";

// Import logo images
import voucherImage from '../../assets/payment-logo/voucher.jpg'
import payonerImage from '../../assets/payment-logo/payoner.jpg' // Payoner লোগো যোগ করুন

const PaymentPage = () => {
    const { user, userProfile } = useContext(authContext);
    const navigate = useNavigate();
    const location = useLocation();

    // ✅ Get state from navigation
    const {
        paymentType = "sellPost",
        amount = 2,
        productName = "",
        price = "",
        location: productLocation = "",
        category = "",
        country = "",
        state = "",
        city = "",
        formData = null,
        boostingPlan = null,
        // Rent specific
        isRentPostPayment = false,
        premiumAmount = null,
        isPremium = false,
        isPremiumMandatory = false,
        rentPhotos = []
    } = location.state || {};

    const [selectedMethod, setSelectedMethod] = useState("VOUCHER");
    const [selectedService, setSelectedService] = useState("sell");
    const [imagePreview, setImagePreview] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [transactionId, setTransactionId] = useState("");
    const [voucherCode, setVoucherCode] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    // State for payment info from database
    const [paymentInfo, setPaymentInfo] = useState(null);

    // ✅ Sell post form data
    const [sellPostFormData, setSellPostFormData] = useState(formData || {});

    // Fetch payment info from database
    useEffect(() => {
        const fetchPaymentInfo = async () => {
            try {
                setIsLoading(true);
                const response = await axios.get("https://zilloway-server-with-ver.vercel.app/api/payment-info-update");

                if (response.data.success && response.data.data) {
                    setPaymentInfo(response.data.data);
                }
            } catch (error) {
                console.error("Error fetching payment info:", error);
                Swal.fire({
                    icon: 'warning',
                    title: 'Info',
                    text: 'Payment information not loaded. Using default values.',
                    timer: 2000,
                    showConfirmButton: false,
                });
            } finally {
                setIsLoading(false);
            }
        };

        fetchPaymentInfo();
    }, []);

    // ✅ Update selectedService based on paymentType
    useEffect(() => {
        if (paymentType === "sellPost" || paymentType === "postBoosting") {
            setSelectedService("sell");
        }
        // Add rent post service types
        else if (paymentType === "rent_post_premium") {
            setSelectedService("rent_premium");
        } else if (paymentType === "rent_post_boosting") {
            setSelectedService("rent_boosting");
        } else if (paymentType === "rent_post_premium_boosted") {
            setSelectedService("rent_premium_boosted");
        }
    }, [paymentType]);

    // Service types with transaction fee calculation
    const serviceTypes = [
        {
            value: "sell",
            label: paymentType === "postBoosting" ? "Pay for Boosting" : "Pay for Sell Post",
            description: paymentType === "postBoosting"
                ? `Boost your post for ${boostingPlan?.days || 7} days for better visibility`
                : "Unlock premium selling features for your product listing",
            amount: amount,
        },
        // Rent post service types
        {
            value: "rent_premium",
            label: "Pay for Rent Post Premium",
            description: "Premium listing for rental property",
            amount: amount,
            isRentPost: true
        },
        {
            value: "rent_boosting",
            label: "Pay for Rent Post Boosting",
            description: `Boost rent post for ${boostingPlan?.days || 7} days`,
            amount: amount,
            isRentPost: true
        },
        {
            value: "rent_premium_boosted",
            label: "Pay for Rent Post Premium + Boosting",
            description: "Premium listing with boosting",
            amount: amount,
            isRentPost: true
        }
    ];

    // ✅ Function to determine if this is a rent post payment
    const isRentPost = () => {
        return isRentPostPayment ||
            paymentType?.includes("rent") ||
            selectedService?.includes("rent") ||
            formData?.postCategory === "rent" ||
            formData?.isRentPost === true;
    };

    // ✅ Display product info if available
    const displayProductInfo = productName;

    // Voucher code from database or empty
    const DEFAULT_VOUCHER_CODE = paymentInfo?.voucher?.voucherId || "73494673464";

    // Payoner information from database
    const PAYONER_INFO = {
        email: paymentInfo?.payoner?.email || "payment@example.com",
        accountNumber: paymentInfo?.payoner?.accountNumber || "1234567890",
        bankName: paymentInfo?.payoner?.bankName || "Example Bank"
    };

    // Transaction fee calculation function
    const calculateTransactionFee = (amount) => {
        const transactionFeeRate = 0.085;
        const vatRate = 0.085;
        const transactionFee = amount * transactionFeeRate;
        const vat = transactionFee * vatRate;
        const totalFee = transactionFee + vat;
        const totalAmount = amount + totalFee;

        return {
            baseAmount: amount,
            transactionFee: transactionFee,
            vat: vat,
            totalFee: totalFee,
            totalAmount: totalAmount
        };
    };

    // শুধুমাত্র Voucher এবং Payoner মেথড রাখা হয়েছে
    const methods = [
        {
            name: "VOUCHER",
            color: "from-blue-500 to-blue-600",
            borderColor: "border-blue-200",
            textColor: "text-blue-700",
            bgColor: "bg-blue-50",
            logo: voucherImage,
            icon: "🎫",
            hasVoucher: !!DEFAULT_VOUCHER_CODE,
            voucherLabel: "Voucher Code",
            description: "Use a voucher code for instant payment"
        },
        {
            name: "PAYONER",
            color: "from-green-500 to-green-600",
            borderColor: "border-green-200",
            textColor: "text-green-700",
            bgColor: "bg-green-50",
            logo: payonerImage,
            icon: "💳",
            hasPayoner: !!PAYONER_INFO.email,
            description: "Pay via Payoner bank transfer"
        }
    ];

    // Get current method details
    const currentMethod = methods.find(method => method.name === selectedMethod);

    // Get current service details
    const currentService = serviceTypes.find(service => service.value === selectedService);

    // Calculate fees for current service
    const feeCalculation = calculateTransactionFee(currentService?.amount || 2);

    // Handle copy to clipboard
    const handleCopyText = (text, label) => {
        if (!text || text === "N/A") {
            Swal.fire({
                icon: 'error',
                title: `No ${label} Available`,
                text: `${label} is not configured yet`,
                timer: 1500,
                showConfirmButton: false
            });
            return;
        }

        navigator.clipboard.writeText(text)
            .then(() => {
                Swal.fire({
                    icon: 'success',
                    title: 'Copied!',
                    text: `${label} copied to clipboard`,
                    timer: 1500,
                    showConfirmButton: false
                });
            })
            .catch(() => {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: `Failed to copy ${label}`,
                    timer: 1500,
                    showConfirmButton: false
                });
            });
    };

    // Handle file change
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    // Handle image remove
    const handleRemoveImage = () => {
        setSelectedFile(null);
        setImagePreview(null);
    };

    // ✅ Function to update user premium status
    const updateUserPremiumStatus = async (userId) => {
        try {
            const response = await fetch("https://zilloway-server-with-ver.vercel.app/api/post-sell-product/update-premium-ticket", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    firebaseUid: userId
                })
            });

            const data = await response.json();

            if (!response.ok) {
                console.warn("⚠️ Failed to update premium ticket:", data.message);
                return {
                    success: false,
                    message: data.message
                };
            }

            return {
                success: true,
                data: data.data
            };
        } catch (error) {
            console.error("❌ Error updating premium status:", error);
            return {
                success: false,
                message: error.message
            };
        }
    };

    // ✅ Function for rent post payment processing
    const handleRentPostPayment = async () => {
        // Create FormData for rent post
        const formDataToSend = new FormData();

        // ✅ ফটোগুলো প্রসেস করুন
        const processedPhotos = (formData?.photos || rentPhotos || []).map(photo => ({
            url: photo.url,
            publicId: photo.publicId,
            caption: photo.caption || '',
            isPrimary: photo.isPrimary || false,
            id: photo.id || Date.now().toString()
        }));

        // Add rent form data with photos
        const rentFormData = {
            ...formData,
            userId: user?.uid || '',
            userEmail: user?.email || '',
            userName: userProfile?.name || user.displayName || 'Unknown User',
            status: "pending",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            postCategory: "rent",
            postType: formData?.postType || 'normal',
            isRentPost: true,
            photos: processedPhotos
        };

        // Add payment data
        const paymentData = {
            userId: user.uid,
            userEmail: user.email || '',
            userName: userProfile?.name || user.displayName || 'Unknown User',
            paymentMethod: selectedMethod,
            transactionId: selectedMethod === "VOUCHER" ? voucherCode.trim() : transactionId.trim(),
            serviceType: paymentType,
            paymentType: paymentType,
            totalAmount: feeCalculation.totalAmount.toFixed(2),
            baseAmount: amount,
            transactionFee: feeCalculation.transactionFee.toFixed(2),
            vat: feeCalculation.vat.toFixed(2),
            productName: productName,
            productPrice: price,
            productLocation: productLocation,
            productCategory: category,
            isRentPost: true,
            boostingPlan: paymentType.includes("boosting") || selectedService.includes("boosting") ? boostingPlan : null,
            isPremium: isPremium || paymentType.includes("premium") || selectedService.includes("premium"),
            isPremiumMandatory: isPremiumMandatory,
            photosCount: processedPhotos.length
        };

        // Append data to FormData
        formDataToSend.append('combinedData', JSON.stringify({
            paymentData: paymentData,
            formData: rentFormData
        }));

        // Add payment screenshot (Payoner এর জন্য)
        if (selectedMethod === "PAYONER" && selectedFile) {
            formDataToSend.append('screenshot', selectedFile);
        }

        // Call rent post API
        const response = await fetch("https://zilloway-server-with-ver.vercel.app/api/rent-post/process-rent-post-payment", {
            method: 'POST',
            body: formDataToSend,
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Rent post request failed: ${errorText}`);
        }

        const result = await response.json();

        if (!result.success) {
            throw new Error(result.message || "Rent post processing failed");
        }

        Swal.close();

        // Show success message for rent post
        await Swal.fire({
            icon: 'success',
            title: paymentType.includes("boosting") || selectedService.includes("boosting") ? 'Rent Post Boosted! 🏠🚀' : 'Rent Post Created! 🏠🎉',
            html: `
                <div class="text-left">
                    <p class="mb-3 text-lg font-semibold">${paymentType.includes("boosting") || selectedService.includes("boosting") ? 'Your rent post has been boosted successfully!' : 'Your rental listing has been created successfully!'}</p>
                    <div class="bg-green-50 border border-green-200 rounded-lg p-4">
                        <h4 class="font-bold text-green-800 mb-2">Listing & Payment Details:</h4>
                        <div class="space-y-2 text-sm">
                            <div class="flex justify-between">
                                <span>Property:</span>
                                <span class="font-semibold">${productName}</span>
                            </div>
                            <div class="flex justify-between">
                                <span>Monthly Rent:</span>
                                <span class="font-semibold">$${price}</span>
                            </div>
                            <div class="flex justify-between">
                                <span>Location:</span>
                                <span class="font-semibold">${productLocation}</span>
                            </div>
                            <div class="flex justify-between">
                                <span>Payment Method:</span>
                                <span class="font-semibold">${selectedMethod}</span>
                            </div>
                            <div class="flex justify-between">
                                <span>Amount Paid:</span>
                                <span class="font-semibold text-green-600">$${feeCalculation.totalAmount.toFixed(2)}</span>
                            </div>
                            ${selectedMethod === "VOUCHER" ? `
                            <div class="flex justify-between">
                                <span>Voucher Used:</span>
                                <span class="font-semibold text-blue-600">✅ ${voucherCode}</span>
                            </div>
                            ` : `
                            <div class="flex justify-between">
                                <span>Transaction ID:</span>
                                <span class="font-semibold">${transactionId}</span>
                            </div>
                            <div class="flex justify-between">
                                <span>Screenshot:</span>
                                <span class="font-semibold text-green-600">✅ Uploaded</span>
                            </div>
                            `}
                            <div class="flex justify-between">
                                <span>Photos:</span>
                                <span class="font-semibold">${processedPhotos.length} uploaded</span>
                            </div>
                            <div class="flex justify-between">
                                <span>Status:</span>
                                <span class="font-semibold">${result.payload?.postStatus === "approved" ? "Approved ✅" : "Pending Review ⏳"}</span>
                            </div>
                        </div>
                    </div>
                    <p class="text-sm text-gray-600 mt-3">You will be redirected to your rent post...</p>
                </div>
            `,
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true
        });

        // Redirect to rent post
        if (result.payload?.postId) {
            navigate(`/rent/${result.payload.postId}`);
        } else {
            navigate("/my-rent-listings");
        }
    };

    // Existing sell post function
    const handleSellPostPayment = async () => {
        // ✅ Step 1: Create FormData with ALL data
        const formDataToSend = new FormData();

        // ✅ Step 2: Add sell post form data
        const locationString = productLocation || `${city ? city + ', ' : ''}${state}, ${country}`;

        // Required sell post fields
        formDataToSend.append('category', category || '');
        formDataToSend.append('condition', sellPostFormData?.condition || 'new');
        formDataToSend.append('productName', productName || '');
        formDataToSend.append('price', price || '0');
        formDataToSend.append('negotiable', sellPostFormData?.negotiable ? 'true' : 'false');
        formDataToSend.append('phoneNumber', sellPostFormData?.phoneNumber || '');
        formDataToSend.append('hideNumber', sellPostFormData?.hideNumber ? 'true' : 'false');
        formDataToSend.append('description', sellPostFormData?.description || '');
        formDataToSend.append('brand', sellPostFormData?.brand || '');

        // User info
        formDataToSend.append('userId', user?.uid || '');
        formDataToSend.append('email', user?.email || '');

        // Location info
        formDataToSend.append('location', locationString);
        formDataToSend.append('country', country || '');
        formDataToSend.append('state', state || '');
        formDataToSend.append('city', city || '');

        // ✅ Step 3: Add payment data
        formDataToSend.append('paymentReference', selectedMethod === "VOUCHER" ? voucherCode.trim() : transactionId.trim());
        formDataToSend.append('paymentMethod', selectedMethod);
        formDataToSend.append('paidAmount', feeCalculation.totalAmount.toFixed(2));
        formDataToSend.append('isPremiumPost', 'true');
        formDataToSend.append('paymentStatus', 'completed');
        formDataToSend.append('paymentTimestamp', new Date().toISOString());
        formDataToSend.append('transactionFee', feeCalculation.totalFee.toFixed(2));
        formDataToSend.append('paymentType', paymentType);

        // ✅ If voucher was used
        if (selectedMethod === "VOUCHER") {
            formDataToSend.append('voucherCode', voucherCode.trim());
            formDataToSend.append('isVoucherUsed', 'true');
        }

        // ✅ If boosting, add boosting plan info
        if (paymentType === "postBoosting" && boostingPlan) {
            formDataToSend.append('boostingPlanId', boostingPlan.id.toString());
            formDataToSend.append('boostingPlanName', boostingPlan.name);
            formDataToSend.append('boostingPlanPrice', boostingPlan.price.toString());
            formDataToSend.append('boostingPlanDays', boostingPlan.days.toString());
            formDataToSend.append('isBoostedPost', 'true');
            formDataToSend.append('postType', 'boosted');
        } else {
            formDataToSend.append('isBoostedPost', 'false');
            formDataToSend.append('postType', 'normal');
        }

        // ✅ Step 4: Add payment screenshot (Payoner এর জন্য)
        if (selectedMethod === "PAYONER" && selectedFile) {
            formDataToSend.append('paymentScreenshot', selectedFile);
        }

        // ✅ Step 5: Add product images from sell form data
        if (sellPostFormData?.images && sellPostFormData.images.length > 0) {
            sellPostFormData.images.forEach((img) => {
                if (img.file) {
                    formDataToSend.append('productImages', img.file);
                }
            });
        }

        // ✅ Step 6: Create combined paymentData JSON
        const combinedPaymentData = {
            userId: user.uid,
            userEmail: user.email || '',
            userName: userProfile?.name || user.displayName || 'Unknown User',
            paymentMethod: selectedMethod,
            transactionId: selectedMethod === "VOUCHER" ? voucherCode.trim() : transactionId.trim(),
            serviceType: paymentType === "postBoosting" ? 'post_boosting' : 'sell_post_premium',
            paymentType: paymentType,
            totalAmount: feeCalculation.totalAmount.toFixed(2),
            transactionFee: feeCalculation.transactionFee.toFixed(2),
            vat: feeCalculation.vat.toFixed(2),
            productName: productName,
            productPrice: price,
            productLocation: productLocation,
            productCategory: category,
            isSellPost: paymentType === "sellPost" || paymentType === "postBoosting",
            boostingPlan: paymentType === "postBoosting" ? boostingPlan : null
        };

        formDataToSend.append('paymentData', JSON.stringify(combinedPaymentData));

        const response = await fetch("https://zilloway-server-with-ver.vercel.app/api/post-sell-product/combined-payment-post", {
            method: 'POST',
            body: formDataToSend,
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Request failed: ${errorText}`);
        }

        const result = await response.json();

        if (!result.success) {
            throw new Error(result.message || "Request processing failed");
        }

        // ✅ Step 8: Update user premium status (only for sellPost)
        if (paymentType === "sellPost") {
            await updateUserPremiumStatus(user.uid);
        }

        Swal.close();

        // ✅ Step 9: Show success message
        await Swal.fire({
            icon: 'success',
            title: paymentType === "postBoosting" ? 'Boosted Post Created! 🚀' : 'Success! 🎉',
            html: `
                <div class="text-left">
                    <p class="mb-3 text-lg font-semibold">${paymentType === "postBoosting" ? 'Your post has been boosted successfully!' : 'Your product has been listed successfully!'}</p>
                    <div class="bg-green-50 border border-green-200 rounded-lg p-4">
                        <h4 class="font-bold text-green-800 mb-2">Listing & Payment Details:</h4>
                        <div class="space-y-2 text-sm">
                            <div class="flex justify-between">
                                <span>Product:</span>
                                <span class="font-semibold">${productName}</span>
                            </div>
                            <div class="flex justify-between">
                                <span>Price:</span>
                                <span class="font-semibold">$${price}</span>
                            </div>
                            <div class="flex justify-between">
                                <span>Location:</span>
                                <span class="font-semibold">${locationString}</span>
                            </div>
                            <div class="flex justify-between">
                                <span>Payment Method:</span>
                                <span class="font-semibold">${selectedMethod}</span>
                            </div>
                            <div class="flex justify-between">
                                <span>Amount Paid:</span>
                                <span class="font-semibold text-green-600">$${feeCalculation.totalAmount.toFixed(2)}</span>
                            </div>
                            ${selectedMethod === "VOUCHER" ? `
                            <div class="flex justify-between">
                                <span>Voucher Used:</span>
                                <span class="font-semibold text-blue-600">✅ ${voucherCode}</span>
                            </div>
                            ` : `
                            <div class="flex justify-between">
                                <span>Transaction ID:</span>
                                <span class="font-semibold">${transactionId}</span>
                            </div>
                            <div class="flex justify-between">
                                <span>Screenshot:</span>
                                <span class="font-semibold text-green-600">✅ Uploaded</span>
                            </div>
                            `}
                            <div class="flex justify-between">
                                <span>Status:</span>
                                <span class="font-semibold">Under Review (4 hours max)</span>
                            </div>
                        </div>
                    </div>
                    <p class="text-sm text-gray-600 mt-3">You will be redirected to your product page...</p>
                </div>
            `,
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true
        });

        // ✅ Step 10: Redirect
        if (result.data?.postId) {
            navigate(`/sell-product/${result.data.postId}`);
        } else {
            navigate("/my-products");
        }
    };

    // ✅ COMBINED handleSubmit function for payment + post in one request
    const handleSubmit = async () => {
        // Validation
        if (selectedMethod === "VOUCHER") {
            if (!voucherCode.trim()) {
                Swal.fire({
                    icon: 'error',
                    title: 'Missing Voucher Code',
                    text: 'Please enter your voucher code',
                    confirmButtonColor: '#3B82F6'
                });
                return;
            }
        } else if (selectedMethod === "PAYONER") {
            if (!transactionId.trim()) {
                Swal.fire({
                    icon: 'error',
                    title: 'Missing Information',
                    text: 'Please enter Transaction ID',
                    confirmButtonColor: '#3B82F6'
                });
                return;
            }

            if (!selectedFile) {
                Swal.fire({
                    icon: 'error',
                    title: 'Missing Screenshot',
                    text: 'Please upload payment screenshot',
                    confirmButtonColor: '#3B82F6'
                });
                return;
            }
        }

        if (!user?.uid) {
            Swal.fire({
                icon: 'error',
                title: 'Authentication Required',
                text: 'Please login to continue',
                confirmButtonColor: '#3B82F6'
            });
            return;
        }

        if (!formData || Object.keys(formData).length === 0) {
            Swal.fire({
                icon: 'error',
                title: 'Missing Data',
                text: 'Form information is missing. Please try again from the form.',
                confirmButtonColor: '#3B82F6'
            });
            return;
        }

        try {
            setIsSubmitting(true);

            Swal.fire({
                title: isRentPost() ? 'Processing Payment & Creating Rent Post...' : 'Processing Payment & Creating Post...',
                html: '<div>Processing your payment and creating your listing...</div>',
                allowOutsideClick: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });

            // ✅ Step 1: Check if this is a rent post
            if (isRentPost()) {
                await handleRentPostPayment();
            } else {
                // Existing sell post logic
                await handleSellPostPayment();
            }

        } catch (error) {
            console.error('❌ Combined submission error:', error);
            Swal.close();
            Swal.fire({
                icon: 'error',
                title: 'Submission Failed',
                html: `<div class="text-left"><p class="mb-2"><strong>Error:</strong> ${error.message}</p></div>`,
                confirmButtonColor: '#EF4444'
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    // Check if current method has required data
    const isMethodConfigured = () => {
        if (selectedMethod === "VOUCHER") {
            return currentMethod?.hasVoucher;
        } else if (selectedMethod === "PAYONER") {
            return currentMethod?.hasPayoner;
        }
        return true;
    };

    return (
        <div className="min-h-screen bg-linear-to-r from-blue-50 to-indigo-100 flex flex-col items-center py-4 sm:py-8">
            <div className="w-full md:max-w-6xl mx-auto px-1 sm:px-4">
                {/* Header */}
                <div className="text-center">
                    {/* User Info */}
                    {user && (
                        <div className="bg-linear-to-r from-blue-500 to-blue-600 rounded-2xl shadow-lg p-2 sm:p-6 text-white mb-6 sm:mb-8">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div className="flex items-center gap-3 sm:gap-4">
                                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/20 rounded-full flex items-center justify-center">
                                        <span className="text-lg sm:text-xl">👤</span>
                                    </div>
                                    <div className="text-left">
                                        <h3 className="font-semibold text-base sm:text-lg">{userProfile?.name || user.displayName || 'User'}</h3>
                                        <p className="text-blue-100 text-sm sm:text-base">{user.email}</p>

                                        {/* ✅ Product Info */}
                                        {displayProductInfo && (
                                            <div className="mt-2 p-2 bg-white/10 rounded-lg">
                                                <p className="text-sm font-medium">
                                                    {isRentPost() ? "Property" : "Product"}: {productName}
                                                </p>
                                                {price && (
                                                    <p className="text-xs">
                                                        {isRentPost() ? "Monthly Rent" : "Price"}: ${price}
                                                    </p>
                                                )}
                                                {productLocation && (
                                                    <p className="text-xs">Location: {productLocation}</p>
                                                )}
                                                {category && (
                                                    <p className="text-xs">Category: {category}</p>
                                                )}
                                                {isRentPost() && isPremium && (
                                                    <p className="text-xs text-purple-300 font-bold">
                                                        💎 Premium Listing
                                                    </p>
                                                )}
                                                {isRentPost() && boostingPlan && (
                                                    <p className="text-xs text-yellow-300 font-bold">
                                                        🚀 Boosting Plan: {boostingPlan.name} (${boostingPlan.price})
                                                    </p>
                                                )}
                                                {!isRentPost() && paymentType === "postBoosting" && boostingPlan && (
                                                    <p className="text-xs text-yellow-300 font-bold">
                                                        🚀 Boosting Plan: {boostingPlan.name} (${boostingPlan.price})
                                                    </p>
                                                )}
                                                {isRentPost() && formData?.photos && (
                                                    <p className="text-xs text-green-300 font-bold">
                                                        📸 Photos: {formData.photos.length} uploaded
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="flex flex-col items-start sm:items-end gap-1">
                                    <span className="bg-white/20 px-3 py-1 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm font-medium backdrop-blur-sm">
                                        {isRentPost() ? "Rent Post Payment" : paymentType === "postBoosting" ? "Post Boosting" : "Sell Post Payment"}
                                    </span>
                                    {isRentPost() ? (
                                        <span className="bg-green-500 px-3 py-1 rounded-full text-xs sm:text-sm font-medium">
                                            Rent Post
                                        </span>
                                    ) : paymentType === "postBoosting" ? (
                                        <span className="bg-yellow-500 px-3 py-1 rounded-full text-xs sm:text-sm font-medium">
                                            Boosting Post
                                        </span>
                                    ) : (
                                        <span className="bg-purple-500 px-3 py-1 rounded-full text-xs sm:text-sm font-medium">
                                            Sell Post
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex flex-col lg:grid lg:grid-cols-3 gap-6 sm:gap-8">
                    {/* Left Sidebar - Service Selection */}
                    <div className="lg:col-span-1 order-2 lg:order-1">
                        <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 sticky top-4">
                            <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4 flex items-center gap-2">
                                Selected Service
                            </h2>

                            <div className="space-y-2 sm:space-y-3">
                                <div
                                    className="p-3 sm:p-4 rounded-xl border-2 border-blue-500 bg-blue-50 shadow-md"
                                >
                                    <div className="flex items-center justify-between mb-1 sm:mb-2">
                                        <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                                            <span className="text-xl sm:text-2xl">
                                                {isRentPost() ? "🏠" : paymentType === "postBoosting" ? "🚀" : "💰"}
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <h3 className="font-semibold text-gray-800 text-sm sm:text-base truncate">
                                                    {currentService?.label}
                                                </h3>
                                                <p className="text-gray-600 text-xs sm:text-sm truncate">
                                                    {currentService?.description}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right ml-2">
                                            <div className="text-base sm:text-lg font-bold text-green-600">${amount}</div>
                                        </div>
                                    </div>
                                    <div className="mt-1 sm:mt-2 p-1 sm:p-2 bg-blue-100 rounded-lg">
                                        <p className="text-xs text-blue-700 text-center truncate">
                                            ✅ {isRentPost() ?
                                                (currentService?.value.includes("premium") && currentService?.value.includes("boosting") ?
                                                    "Premium + Boosting for maximum visibility" :
                                                    currentService?.value.includes("premium") ?
                                                        "Premium listing for rental property" :
                                                        "Boosting your rent post for better visibility")
                                                : paymentType === "postBoosting" ?
                                                    "Boosting your post for better visibility" :
                                                    "Required for selling in premium locations"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Current Selection Summary */}
                            <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-linear-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
                                <h4 className="font-semibold text-green-800 mb-1 sm:mb-2 flex items-center gap-2 text-sm sm:text-base">
                                    Service Summary
                                </h4>
                                <div className="flex items-center justify-between">
                                    <div className="min-w-0 flex-1">
                                        <p className="font-medium text-gray-800 text-sm sm:text-base truncate">{currentService?.label}</p>
                                        <p className="text-gray-600 text-xs sm:text-sm truncate">{currentService?.description}</p>
                                    </div>
                                    <div className="text-right ml-2">
                                        <p className="text-xl sm:text-2xl font-bold text-green-600">${currentService?.amount}</p>
                                    </div>
                                </div>
                                {isRentPost() && boostingPlan && (
                                    <div className="mt-2 p-2 bg-yellow-100 rounded-lg">
                                        <p className="text-xs text-yellow-700 text-center">
                                            🚀 {boostingPlan.name} - {boostingPlan.days} days boosting
                                        </p>
                                    </div>
                                )}
                                {!isRentPost() && paymentType === "postBoosting" && boostingPlan && (
                                    <div className="mt-2 p-2 bg-yellow-100 rounded-lg">
                                        <p className="text-xs text-yellow-700 text-center">
                                            🚀 {boostingPlan.name} - {boostingPlan.days} days boosting
                                        </p>
                                    </div>
                                )}
                                {isRentPost() && isPremium && (
                                    <div className="mt-2 p-2 bg-purple-100 rounded-lg">
                                        <p className="text-xs text-purple-700 text-center">
                                            💎 Premium Listing Included
                                        </p>
                                    </div>
                                )}
                                {isRentPost() && formData?.photos && (
                                    <div className="mt-2 p-2 bg-blue-100 rounded-lg">
                                        <p className="text-xs text-blue-700 text-center">
                                            📸 {formData.photos.length} Photos Uploaded
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Transaction Fee Information */}
                            <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-linear-to-r from-yellow-50 to-amber-50 rounded-xl border border-yellow-200">
                                <h4 className="font-semibold text-yellow-800 mb-2 sm:mb-3 flex items-center gap-2 text-sm sm:text-base">
                                    Transaction Fee Details
                                </h4>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-700">Service Fee:</span>
                                        <span className="font-semibold">${currentService?.amount.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-700">Transaction Fee (8.5%):</span>
                                        <span className="font-semibold text-amber-600">${feeCalculation.transactionFee.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-700">VAT (8.5%):</span>
                                        <span className="font-semibold text-amber-600">${feeCalculation.vat.toFixed(2)}</span>
                                    </div>
                                    <div className="border-t border-yellow-300 pt-2 mt-1">
                                        <div className="flex justify-between items-center">
                                            <span className="font-semibold text-gray-800">Total Fee:</span>
                                            <span className="font-bold text-red-600">${feeCalculation.totalFee.toFixed(2)}</span>
                                        </div>
                                        <div className="text-xs text-yellow-600 mt-1">
                                            <span className="font-bold">0.17 transaction fee + VAT inc</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Main Content - Payment Methods */}
                    <div className="lg:col-span-2 order-1 lg:order-2">
                        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                            {/* Payment Method Tabs */}
                            <div className="border-b border-gray-200">
                                <div className="flex overflow-x-auto no-scrollbar">
                                    {methods.map((method) => (
                                        <button
                                            key={method.name}
                                            onClick={() => setSelectedMethod(method.name)}
                                            className={`flex-1 w-[50px] md:min-w-[120px] px-3 sm:px-6 py-3 sm:py-4 text-center transition-all duration-200 border-b-2 ${selectedMethod === method.name
                                                ? `border-blue-500 bg-linear-to-r ${method.color} text-white font-semibold`
                                                : 'border-transparent text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                                                }`}
                                        >
                                            <div className="flex items-center justify-center gap-2 sm:gap-3">
                                                <img
                                                    src={method.logo}
                                                    alt={`${method.name} Logo`}
                                                    className="w-6 h-6 sm:w-7 sm:h-7 object-contain rounded"
                                                />
                                                <span className="font-medium text-sm sm:text-base">{method.name}</span>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Payment Content */}
                            <div className="p-4 sm:p-6 lg:p-8">
                                {/* Payment Method Header */}
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 sm:mb-8 gap-4">
                                    <div className="flex items-center gap-3 sm:gap-4">
                                        <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-linear-to-r ${currentMethod?.color} flex items-center justify-center text-white text-lg sm:text-xl`}>
                                            <img
                                                src={currentMethod?.logo}
                                                alt={`${currentMethod?.name} Logo`}
                                                className="w-8 h-8 sm:w-10 sm:h-10 object-contain"
                                            />
                                        </div>
                                        <div>
                                            <h2 className="text-xl sm:text-2xl font-bold text-gray-800">{currentMethod?.name} Payment</h2>
                                            <p className="text-gray-600 text-sm sm:text-base">
                                                {currentMethod?.description}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-left sm:text-right">
                                        <div className="space-y-1">
                                            <div className="text-2xl sm:text-3xl font-bold text-green-600">
                                                ${feeCalculation.totalAmount.toFixed(2)}
                                            </div>
                                            <div className="text-sm text-gray-500">
                                                <span className="line-through text-gray-400">${currentService?.amount.toFixed(2)}</span>
                                                <span className="ml-2 text-amber-600 font-semibold">
                                                    + ${feeCalculation.totalFee.toFixed(2)} fee
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Transaction Fee Breakdown */}
                                {selectedMethod === "PAYONER" && (
                                    <div className="mb-6 sm:mb-8 p-4 sm:p-6 bg-linear-to-r from-red-50 to-pink-50 rounded-2xl border-2 border-red-300 shadow-lg">
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                                                <span className="text-red-600 text-xl font-bold">⚠️</span>
                                            </div>
                                            <div>
                                                <h3 className="text-lg sm:text-xl font-bold text-red-800">Important: Transaction Fee Notice</h3>
                                                <p className="text-red-600 text-sm sm:text-base">Please read carefully before proceeding</p>
                                            </div>
                                        </div>

                                        <div className="bg-white rounded-xl p-4 sm:p-6 border border-red-200">
                                            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                                                <div className="flex-1">
                                                    <h4 className="font-bold text-red-700 text-lg mb-2">Total Payment Amount</h4>
                                                    <div className="space-y-2">
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-gray-700">Base Service:</span>
                                                            <span className="font-semibold">${currentService?.amount.toFixed(2)}</span>
                                                        </div>
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-gray-700">Transaction Fee (8.5%):</span>
                                                            <span className="font-semibold text-amber-600">${feeCalculation.transactionFee.toFixed(2)}</span>
                                                        </div>
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-gray-700">VAT on Fee (8.5%):</span>
                                                            <span className="font-semibold text-amber-600">${feeCalculation.vat.toFixed(2)}</span>
                                                        </div>
                                                        <div className="border-t border-gray-300 pt-2 mt-1">
                                                            <div className="flex justify-between items-center">
                                                                <span className="font-bold text-gray-800">Total to Pay:</span>
                                                                <span className="text-2xl font-bold text-red-600">
                                                                    ${feeCalculation.totalAmount.toFixed(2)}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="text-center">
                                                    <div className="bg-red-100 rounded-xl p-3 sm:p-4 border-2 border-red-300">
                                                        <div className="text-red-700 font-bold text-sm mb-1">Additional Fee</div>
                                                        <div className="text-2xl sm:text-3xl font-bold text-red-600">
                                                            ${feeCalculation.totalFee.toFixed(2)}
                                                        </div>
                                                        <div className="text-xs text-red-500 mt-1 font-semibold bg-red-50 px-2 py-1 rounded">
                                                            0.17 transaction fee + VAT inc
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Method Configuration Warning */}
                                {!isMethodConfigured() && (
                                    <div className="mb-6 p-4 bg-yellow-50 border border-yellow-300 rounded-xl">
                                        <div className="flex items-center gap-3">
                                            <div className="text-yellow-600">
                                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.998-.833-2.732 0L4.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
                                                </svg>
                                            </div>
                                            <div>
                                                <p className="font-semibold text-yellow-800">
                                                    {selectedMethod === "VOUCHER" && "Voucher code not configured"}
                                                    {selectedMethod === "PAYONER" && "Payoner account not configured"}
                                                </p>
                                                <p className="text-yellow-600 text-sm">
                                                    Please contact admin or use another payment method.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Voucher Option */}
                                {selectedMethod === "VOUCHER" && (
                                    <div className="space-y-4 sm:space-y-6">
                                        <div className="bg-linear-to-r from-blue-50 to-indigo-50 rounded-xl p-4 sm:p-6 border-2 border-blue-300">
                                            <label className=" text-base sm:text-lg font-semibold text-blue-800 mb-2 sm:mb-3 flex items-center gap-2">
                                                <img
                                                    src={voucherImage}
                                                    alt="Voucher Logo"
                                                    className="w-6 h-6"
                                                />
                                                Apply Voucher Code
                                            </label>
                                            <input
                                                value={voucherCode}
                                                onChange={(e) => setVoucherCode(e.target.value)}
                                                placeholder="Enter your voucher code here..."
                                                className="w-full bg-white border-2 border-blue-300 rounded-xl px-3 sm:px-4 py-2 sm:py-3 text-base sm:text-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                            />
                                            <div className="flex items-center gap-2 mt-1 sm:mt-2 text-xs sm:text-sm text-blue-600">
                                                <p>Enter your valid voucher code to activate premium features instantly</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Payoner Option */}
                                {selectedMethod === "PAYONER" && (
                                    <div className="space-y-4 sm:space-y-6">
                                        <div className="bg-linear-to-r from-green-50 to-emerald-50 rounded-xl p-4 sm:p-6 border-2 border-green-300">
                                            <label className=" text-base sm:text-lg font-semibold text-green-800 mb-2 sm:mb-3 flex items-center gap-2">
                                                <img
                                                    src={payonerImage}
                                                    alt="Payoner Logo"
                                                    className="w-6 h-6"
                                                />
                                                Payoner Account Details
                                            </label>

                                            {/* Email */}
                                            <div className="mb-4">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                                                <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                                                    <input
                                                        type="text"
                                                        value={PAYONER_INFO.email || "Not Configured"}
                                                        readOnly
                                                        className={`flex-1 border-2 rounded-xl px-3 sm:px-4 py-2 sm:py-3 text-base sm:text-lg font-mono outline-none ${PAYONER_INFO.email ? 'border-green-300 bg-gray-50' : 'border-red-300 bg-red-50'}`}
                                                    />
                                                    <button
                                                        onClick={() => handleCopyText(PAYONER_INFO.email, "Email")}
                                                        disabled={!PAYONER_INFO.email}
                                                        className={`px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg text-sm sm:text-base whitespace-nowrap ${PAYONER_INFO.email
                                                            ? 'bg-linear-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 hover:shadow-xl'
                                                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                                            }`}
                                                    >
                                                        {PAYONER_INFO.email ? 'Copy Email' : 'Not Available'}
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Account Number */}
                                            <div className="mb-4">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Account Number</label>
                                                <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                                                    <input
                                                        type="text"
                                                        value={PAYONER_INFO.accountNumber || "Not Configured"}
                                                        readOnly
                                                        className={`flex-1 border-2 rounded-xl px-3 sm:px-4 py-2 sm:py-3 text-base sm:text-lg font-mono outline-none ${PAYONER_INFO.accountNumber ? 'border-green-300 bg-gray-50' : 'border-red-300 bg-red-50'}`}
                                                    />
                                                    <button
                                                        onClick={() => handleCopyText(PAYONER_INFO.accountNumber, "Account Number")}
                                                        disabled={!PAYONER_INFO.accountNumber}
                                                        className={`px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg text-sm sm:text-base whitespace-nowrap ${PAYONER_INFO.accountNumber
                                                            ? 'bg-linear-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 hover:shadow-xl'
                                                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                                            }`}
                                                    >
                                                        {PAYONER_INFO.accountNumber ? 'Copy Account' : 'Not Available'}
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Bank Name */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Bank Name</label>
                                                <input
                                                    type="text"
                                                    value={PAYONER_INFO.bankName || "Not Configured"}
                                                    readOnly
                                                    className={`w-full border-2 rounded-xl px-3 sm:px-4 py-2 sm:py-3 text-base sm:text-lg outline-none ${PAYONER_INFO.bankName ? 'border-green-300 bg-gray-50' : 'border-red-300 bg-red-50'}`}
                                                />
                                            </div>

                                            {PAYONER_INFO.email && PAYONER_INFO.accountNumber ? (
                                                <div className="mt-4 p-3 bg-green-100 rounded-lg">
                                                    <p className="text-sm text-green-700">
                                                        <span className="font-bold">Instructions:</span> Transfer ${feeCalculation.totalAmount.toFixed(2)} to the above Payoner account and upload the screenshot below.
                                                    </p>
                                                </div>
                                            ) : (
                                                <div className="mt-4 p-3 bg-red-100 rounded-lg">
                                                    <p className="text-sm text-red-700">
                                                        Payoner account details are not configured. Please contact admin.
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Transaction ID for Payoner Method */}
                                {selectedMethod === "PAYONER" && (
                                    <div className="bg-white rounded-xl p-4 sm:p-6 border-2 border-gray-200 shadow-sm">
                                        <label className=" text-base sm:text-lg font-semibold text-gray-800 mb-2 sm:mb-3 flex items-center gap-2">
                                            Transaction ID *
                                        </label>
                                        <input
                                            value={transactionId}
                                            onChange={(e) => setTransactionId(e.target.value)}
                                            placeholder="Enter the transaction ID from your bank transfer"
                                            className="w-full border-2 border-gray-300 rounded-xl px-3 sm:px-4 py-2 sm:py-3 text-base sm:text-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                        />
                                        <p className="text-xs sm:text-sm text-gray-500 mt-1 sm:mt-2 flex items-center gap-2">
                                            This is required to verify your payment. Amount should be ${feeCalculation.totalAmount.toFixed(2)}
                                        </p>
                                    </div>
                                )}

                                {/* Screenshot Upload for Payoner Method */}
                                {selectedMethod === "PAYONER" && (
                                    <div className="bg-white rounded-xl p-4 sm:p-6 border-2 border-gray-200 shadow-sm">
                                        <label className=" text-base sm:text-lg font-semibold text-gray-800 mb-2 sm:mb-3 flex items-center gap-2">
                                            Payment Screenshot *
                                        </label>

                                        {!imagePreview ? (
                                            <label className="w-full flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-4 sm:p-8 cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                                                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-green-100 rounded-full flex items-center justify-center mb-2 sm:mb-4">
                                                    <svg className="w-6 h-6 sm:w-8 sm:h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                    </svg>
                                                </div>
                                                <span className="text-sm sm:text-lg font-medium text-gray-700 text-center">
                                                    Click to upload or drag & drop
                                                </span>
                                                <span className="text-xs sm:text-sm text-gray-500 mt-1 sm:mt-2">PNG, JPG, JPEG up to 10MB</span>
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleFileChange}
                                                    className="hidden"
                                                />
                                            </label>
                                        ) : (
                                            <div className="relative border-2 border-green-300 rounded-xl p-3 sm:p-4 bg-green-50">
                                                <img
                                                    src={imagePreview}
                                                    alt="Preview"
                                                    className="w-full h-48 sm:h-64 object-contain rounded-lg"
                                                />
                                                <button
                                                    onClick={handleRemoveImage}
                                                    className="absolute top-2 sm:top-4 right-2 sm:right-4 bg-red-500 text-white px-3 sm:px-4 py-1 sm:py-2 rounded-lg hover:bg-red-600 transition-colors font-semibold shadow-lg text-xs sm:text-sm"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Submit Button with Fee Notice */}
                                <div className="space-y-4">
                                    {/* Fee Summary for Payoner */}
                                    {selectedMethod === "PAYONER" && (
                                        <div className="bg-linear-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border-2 border-blue-300">
                                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                                <div className="flex-1">
                                                    <h4 className="font-bold text-blue-800 mb-1">Payment Summary</h4>
                                                    <div className="text-sm text-gray-600">
                                                        <span className="font-semibold">Service:</span> {currentService?.label} - ${currentService?.amount.toFixed(2)}
                                                        <br />
                                                        <span className="font-semibold">+ Fees:</span> ${feeCalculation.totalFee.toFixed(2)} (0.17 transaction fee + VAT inc)
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-2xl font-bold text-red-600">
                                                        ${feeCalculation.totalAmount.toFixed(2)}
                                                    </div>
                                                    <div className="text-sm text-red-500 font-semibold">
                                                        Total Amount to Transfer
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <button
                                        onClick={handleSubmit}
                                        disabled={isSubmitting || !isMethodConfigured()}
                                        className={`w-full py-3 sm:py-4 rounded-xl font-bold text-lg sm:text-xl transition-all duration-200 shadow-lg hover:shadow-xl ${isSubmitting || !isMethodConfigured()
                                            ? 'bg-gray-400 cursor-not-allowed text-gray-700'
                                            : selectedMethod === "VOUCHER"
                                                ? 'bg-linear-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white'
                                                : 'bg-linear-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white'
                                            }`}
                                    >
                                        {!isMethodConfigured() ? (
                                            <div className="flex items-center justify-center gap-2 sm:gap-3">
                                                <span className="text-xl sm:text-2xl">⚠️</span>
                                                <span className="text-sm sm:text-base">PAYMENT METHOD NOT CONFIGURED</span>
                                            </div>
                                        ) : isSubmitting ? (
                                            <div className="flex items-center justify-center gap-2 sm:gap-3">
                                                <div className="w-5 h-5 sm:w-6 sm:h-6 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                                                <span className="text-sm sm:text-base">
                                                    {isRentPost()
                                                        ? 'Processing Payment & Creating Rent Post...'
                                                        : paymentType === "postBoosting"
                                                            ? 'Processing Payment & Creating Boosted Post...'
                                                            : 'Processing Payment & Creating Sell Post...'
                                                    }
                                                </span>
                                            </div>
                                        ) : (
                                            <div className="flex items-center justify-center gap-2 sm:gap-3">
                                                <img
                                                    src={currentMethod?.logo}
                                                    alt={`${currentMethod?.name} Logo`}
                                                    className="w-5 h-5 sm:w-6 sm:h-6 object-contain"
                                                />
                                                <span className="text-sm sm:text-base">
                                                    {selectedMethod === "VOUCHER"
                                                        ? `APPLY VOUCHER & CREATE ${isRentPost() ? 'RENT POST' : 'POST'}`
                                                        : `SUBMIT PAYMENT & CREATE ${isRentPost() ? 'RENT POST' : 'POST'}`}
                                                </span>
                                            </div>
                                        )}
                                    </button>
                                </div>

                                {/* Important Notes */}
                                <div className="bg-linear-to-r from-yellow-50 to-amber-50 rounded-xl p-4 sm:p-6 border-2 border-yellow-300 mt-4 sm:mt-6">
                                    <h4 className="font-bold text-yellow-800 mb-2 sm:mb-3 flex items-center gap-2 text-base sm:text-lg">
                                        <span>📌</span>
                                        Important Notes
                                    </h4>
                                    <ul className="space-y-1 sm:space-y-2 text-yellow-700 text-xs sm:text-sm">
                                        <>
                                            <li className="flex items-center gap-2">• ✅ {isRentPost() ? 'Rent post will be listed immediately after payment verification' : 'Post will be listed immediately after payment verification'}</li>
                                            <li className="flex items-center gap-2">• ✅ Manual review required - max 4 hours wait time</li>
                                            <li className="flex items-center gap-2">• ✅ You will be redirected to your {isRentPost() ? 'rent post' : 'product'} page</li>
                                            <li className="flex items-center gap-2">• ✅ Contact support if review takes longer than 4 hours</li>
                                            {selectedMethod === "PAYONER" && (
                                                <li className="flex items-center gap-2">• ✅ Transaction ID and screenshot required for verification</li>
                                            )}
                                            {isRentPost() && currentService?.value.includes("boosting") && boostingPlan && (
                                                <li className="flex items-center gap-2">• ✅ Your rent post will be boosted for {boostingPlan.days} days</li>
                                            )}
                                            {!isRentPost() && paymentType === "postBoosting" && boostingPlan && (
                                                <li className="flex items-center gap-2">• ✅ Your post will be boosted for {boostingPlan.days} days</li>
                                            )}
                                            {isRentPost() && currentService?.value.includes("premium") && (
                                                <li className="flex items-center gap-2">• ✅ Premium listing features included</li>
                                            )}
                                            <li className="flex items-center gap-2 font-bold">• 🚀 All data (payment + {isRentPost() ? 'rent post' : 'product'}) will be sent in one request!</li>
                                        </>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="text-center mt-6 sm:mt-8">
                    <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6">
                        <div className="flex flex-wrap justify-center gap-4 sm:gap-6 text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4">
                            <a href="#" className="hover:text-blue-600 transition-colors">Contact Support</a>
                            <a href="#" className="hover:text-blue-600 transition-colors">Terms of Service</a>
                            <a href="#" className="hover:text-blue-600 transition-colors">Privacy Policy</a>
                        </div>
                        <div className="flex justify-center gap-4 sm:gap-6 text-lg sm:text-xl mb-3 sm:mb-4">
                            <i className="fab fa-twitter text-blue-400 hover:text-blue-500 cursor-pointer transition-colors"></i>
                            <i className="fab fa-linkedin text-blue-600 hover:text-blue-700 cursor-pointer transition-colors"></i>
                            <i className="fab fa-facebook text-blue-500 hover:text-blue-600 cursor-pointer transition-colors"></i>
                            <i className="fab fa-instagram text-pink-500 hover:text-pink-600 cursor-pointer transition-colors"></i>
                        </div>

                    </div>
                </div>
            </div>

            {/* Custom CSS for hiding scrollbar */}
            <style jsx>{`
                .no-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .no-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>
        </div>
    );
};

export default PaymentPage;