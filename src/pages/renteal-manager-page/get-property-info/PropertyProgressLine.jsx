import { Link, useLocation, useNavigate } from "react-router-dom";
import { useContext, useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { FormContext } from "../../../all-contextApi/FormContext/FormContext";
import { authContext } from "../../../all-contextApi/auth-context/AuthProviderFirebase";
import { motion } from 'framer-motion';

const PropertyProgressLine = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const { formData, setFormData, validateRequiredFields } = useContext(FormContext);
    const { user } = useContext(authContext);

    const [loading, setLoading] = useState(false);
    const [setErrorMsg] = useState("");
    const [isNextEnabled, setIsNextEnabled] = useState(false);
    const [requiresPayment, setRequiresPayment] = useState(false);


    const allSteps = [
        { id: 1, name: "Property info", path: "/get-info-property/create-listing" },
        { id: 4, name: "upload-images", path: "/get-info-property/upload-images" },
        { id: 11, name: "Review & publish", path: "/get-info-property/riview-publish" },
    ];

    const visibleSteps = [
        allSteps[0],
        allSteps[1],
        allSteps[2],
    ];

    const currentStepIndex = allSteps.findIndex(
        (item) => location.pathname === item.path
    );
    const currentStep = currentStepIndex >= 0 ? currentStepIndex + 1 : 1;
    const progressPercent = (currentStep / allSteps.length) * 100;

    // ✅ Check validation whenever formData changes
    useEffect(() => {
        if (currentStepIndex === 0) { // Only validate for Property Info step
            const validation = validateRequiredFields();
            setIsNextEnabled(validation.isValid);
        } else {
            setIsNextEnabled(true); // Enable for other steps
        }
    }, [formData, currentStepIndex, validateRequiredFields]);

    // ✅ Check if payment is required
    useEffect(() => {
        if (currentStepIndex === allSteps.length - 1) { // Only on last step
            checkPaymentRequirement();
        }
    }, [formData, currentStepIndex]);

    const checkPaymentRequirement = () => {
        const premiumRequirement = formData.needPremium === true;

        const usStates = ["New York", "Nevada", "Illinois", "California", "Florida", "Texas"];
        const stateRequirement =
            formData.state?.country === "United States" &&
            usStates.includes(formData.state?.state);

        // If either condition is true, payment is required
        const paymentRequired = premiumRequirement || stateRequirement;
        setRequiresPayment(paymentRequired);

        return paymentRequired;
    };

    const handleNext = () => {
        if (currentStepIndex === 0) {
            // Validate required fields for Property Info step
            const validation = validateRequiredFields();

            if (!validation.isValid) {
                Swal.fire({
                    title: "⚠️ Missing Information",
                    text: `Please fill in all required fields: ${validation.missingFields.join(', ')}`,
                    icon: "warning",
                    confirmButtonText: "OK",
                    confirmButtonColor: "#EF4444",
                });
                return;
            }
        }

        if (currentStepIndex < allSteps.length - 1) {
            navigate(allSteps[currentStepIndex + 1].path);
        }
    };

    const handleBack = () => {
        if (currentStepIndex > 0)
            navigate(allSteps[currentStepIndex - 1].path);
        else navigate(-1);
    };

    const handleMainAction = () => {
        if (isLastStep) {
            // Check if payment is required
            if (checkPaymentRequirement()) {
                // Redirect to payment page
                navigate("/payment-page");
            } else {
                // Directly publish the property
                publishProperty();
            }
        } else {
            handleNext();
        }
    };

    const isFirstStep = currentStepIndex === 0;
    const isLastStep = currentStepIndex === allSteps.length - 1;

    const getMainActionText = () => {
        if (isLastStep) {
            if (requiresPayment) {
                return "Need Payment";
            }
            return loading ? "Publishing..." : "Publish";
        }
        return "Next";
    };

    const publishProperty = async () => {
        if (!formData || !user?.uid) {
            Swal.fire({
                title: "❌ Error!",
                text: "User information missing",
                icon: "error",
            });
            return;
        }

        setLoading(true);
        setErrorMsg("");

        try {
            const res = await axios.post(
                "https://zilloway-server-with-ver.vercel.app/api/rent-post/publish-rent-post",
                {
                    formData: {
                        ...formData,
                        userId: user.uid,
                        firebaseUID: user.uid
                    }
                },
                { withCredentials: true, timeout: 15000 }
            );

            const newPostId = res.data?.payload?._id;

            // ✅ Reset form data after successful publish
            setFormData({});
            localStorage.removeItem("formData");

            Swal.fire({
                title: "🎉 Successfully Submitted!",
                html: `
        <div class="text-left">
            <div class="flex items-start mb-4">
                <div class="shrink-0">
                    <div class="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                    </div>
                </div>
                <div class="ml-3">
                    <h3 class="text-lg font-semibold text-gray-900">Post Submitted for Review</h3>
                    <p class="text-gray-600 mt-1">Your rental property listing has been successfully submitted.</p>
                </div>
            </div>
            
            <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div class="flex items-center">
                    <svg class="w-5 h-5 text-yellow-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    <span class="font-semibold text-yellow-800">Manual Review Required</span>
                </div>
                <p class="text-yellow-700 text-sm mt-2">
                    All posts are manually reviewed by our team to ensure quality and compliance with our guidelines. 
                    Please allow <strong class="text-yellow-800">up to 4 hours</strong> for your post to be approved and published.
                </p>
            </div>
            
            <div class="mt-4 text-sm text-gray-500">
                <p class="flex items-center">
                    <svg class="w-4 h-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                    </svg>
                    You will receive an email notification once approved
                </p>
            </div>
        </div>
    `,
                icon: "success",
                confirmButtonText: "Track Post Status",
                confirmButtonColor: "#10B981",
                width: 520,
                customClass: {
                    popup: 'rounded-xl shadow-2xl',
                    title: 'hidden'
                }
            }).then(() => {
                if (newPostId) {
                    navigate(`/submitted-post/${newPostId}`);
                } else {
                    navigate("/submitted-post");
                }
            });

        } catch (err) {
            console.error("Publish error:", err);
            const errorMessage = err.response?.data?.message || err.message || "Failed to publish property";
            setErrorMsg(errorMessage);

            Swal.fire({
                title: "❌ Error!",
                text: errorMessage,
                icon: "error",
                confirmButtonText: "Try Again",
                confirmButtonColor: "#EF4444",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <div className="w-full bg-white border-b border-gray-200 py-4 px-3 shadow-sm">
                <div className="max-w-6xl mx-auto">
                    <div className="flex justify-between items-center mb-3">
                        <span className="text-xs sm:text-sm font-medium text-gray-600">
                            {Math.round(progressPercent)}% Complete
                        </span>
                    </div>

                    <div className="relative flex items-center justify-between">
                        <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 rounded-full -translate-y-1/2"></div>

                        <motion.div
                            className="absolute top-1/2 left-0 h-1 bg-linear-to-r from-blue-500 via-indigo-500 to-purple-500 rounded-full -translate-y-1/2"
                            animate={{ width: `${progressPercent}%` }}
                        />

                        {visibleSteps.map((item, index) => {
                            const stepNumber = index + 1;
                            const realStepIndex = allSteps.findIndex((s) => s.path === item.path);
                            const isCompleted = realStepIndex + 1 < currentStep;
                            const isCurrent = realStepIndex + 1 === currentStep;

                            return (
                                <div key={index} className="flex flex-col items-center w-full">
                                    <div
                                        className={`relative z-10 flex items-center justify-center transition-all duration-300 
                      ${isCompleted
                                                ? "bg-blue-600"
                                                : isCurrent
                                                    ? "bg-white border-2 border-blue-600"
                                                    : "bg-gray-300"
                                            }
                      ${isCurrent ? "ring-4 ring-blue-200" : ""}
                      w-3 h-3 sm:w-9 sm:h-9 rounded-full sm:border-2`}
                                    >
                                        <span className="hidden sm:block text-sm font-semibold text-white">
                                            {isCompleted ? "✓" : stepNumber}
                                        </span>
                                    </div>
                                    <span className="hidden sm:block mt-2 text-xs text-gray-500">
                                        {item.name}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="fixed bottom-0 mb-20 md:mb-0 left-0 right-0 bg-white border-t border-gray-200 py-4 px-6 shadow-lg">
                <div className="max-w-4xl mx-auto flex justify-between items-center">
                    <button
                        onClick={handleBack}
                        disabled={isFirstStep}
                        className="px-6 py-2 bg-gray-100 rounded-lg disabled:opacity-50"
                    >
                        Back
                    </button>

                    {/* Next/Publish/Need Payment Button */}
                    <button
                        onClick={handleMainAction}
                        disabled={loading || (!isLastStep && !isNextEnabled)}
                        className={`px-8 py-2 rounded-lg transition-all duration-200 ${(loading || (!isLastStep && !isNextEnabled))
                            ? "bg-gray-400 text-gray-200 cursor-not-allowed"
                            : requiresPayment
                                ? "bg-amber-500 text-white hover:bg-amber-600"
                                : "bg-blue-600 text-white hover:bg-blue-700"
                            }`}
                    >
                        {getMainActionText()}
                    </button>
                </div>

                {/* Payment Required Message */}
                {isLastStep && requiresPayment && (
                    <div className="max-w-4xl mx-auto mt-2">
                        <p className="text-xs text-amber-600 text-center">
                            💳 Payment required for {formData.needPremium ? "Premium listing" : formData.state?.state} properties
                        </p>
                    </div>
                )}

                {/* Validation Message */}
                {currentStepIndex === 0 && !isNextEnabled && (
                    <div className="max-w-4xl mx-auto mt-2">
                        <p className="text-xs text-red-600 text-center">
                            ⚠ Please fill all required fields to continue
                        </p>
                    </div>
                )}
            </div>
        </>
    );
};

export default PropertyProgressLine;