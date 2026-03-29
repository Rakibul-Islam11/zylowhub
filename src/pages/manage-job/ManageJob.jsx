import { useContext, useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { authContext } from '../../all-contextApi/auth-context/AuthProviderFirebase';
import {
    CountrySelect,
    StateSelect,
    CitySelect,
} from "react-country-state-city";
import "react-country-state-city/dist/react-country-state-city.css";
import PageHead from '../PageHead';

const ManageJob = () => {
    const { user, userProfile, fetchUserProfile } = useContext(authContext);
    const navigate = useNavigate();
    const userProfileRef = useRef(userProfile);
    const isPremiumUserRef = useRef(false);

    const [formData, setFormData] = useState({
        jobTitle: '',
        jobDescription: '',
        jobRequirements: '',
        minSalary: '',
        maxSalary: '',
        currency: 'USD',
        streetAddress: "",
        zipCode: "",
        email: userProfile?.email,
        category: "",
        subcategory: ""
    });

    // Country, State, City states
    const [country, setCountry] = useState(null);
    const [currentState, setCurrentState] = useState(null);
    const [currentCity, setCurrentCity] = useState(null);

    // Categories state
    const [categories, setCategories] = useState([]);
    const [subcategories, setSubcategories] = useState([]);
    const [loadingCategories, setLoadingCategories] = useState(false);

    const [errors, setErrors] = useState({});
    const [isFormValid, setIsFormValid] = useState(false);

    const [charCount, setCharCount] = useState({
        description: 0,
        requirements: 0
    });

    const [loading, setLoading] = useState(false);

    // Premium related states
    const [isPremiumUser, setIsPremiumUser] = useState(false);
    const [isCheckingPremium, setIsCheckingPremium] = useState(true);

    // Premium required states list
    const premiumRequiredStates = [
        "California",
        "New York",
        "Florida",
        "Illinois",
        "Nevada"
    ];

    // Fetch categories on component mount
    useEffect(() => {
        fetchCategories();
    }, []);

    // Fetch categories from API
    const fetchCategories = async () => {
        setLoadingCategories(true);
        try {
            const response = await fetch('https://zilloway-server-with-ver.vercel.app/api/categories');
            const data = await response.json();

            if (data.success) {
                setCategories(data.data);
            } else {
                console.error('Failed to fetch categories');
                setCategories(getFallbackCategories());
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
            setCategories(getFallbackCategories());
        } finally {
            setLoadingCategories(false);
        }
    };

    // Fallback categories
    const getFallbackCategories = () => [
        { _id: '1', name: 'Technology', subcategories: ['Software Development', 'IT & Networking', 'Data Science', 'Cybersecurity'] },
        { _id: '2', name: 'Healthcare', subcategories: ['Medical', 'Nursing', 'Pharmaceutical', 'Healthcare Admin'] },
        { _id: '3', name: 'Finance', subcategories: ['Accounting', 'Banking', 'Investment', 'Insurance'] },
        { _id: '4', name: 'Education', subcategories: ['Teaching', 'Training', 'Administration', 'Research'] },
        { _id: '5', name: 'Sales & Marketing', subcategories: ['Sales', 'Digital Marketing', 'Brand Management', 'Market Research'] },
        { _id: '6', name: 'Engineering', subcategories: ['Civil', 'Mechanical', 'Electrical', 'Chemical'] },
        { _id: '7', name: 'Hospitality', subcategories: ['Hotel Management', 'Restaurant', 'Travel', 'Event Planning'] },
        { _id: '8', name: 'Other', subcategories: ['General', 'Entry Level', 'Internship', 'Remote'] }
    ];

    // Handle category change
    const handleCategoryChange = (e) => {
        const categoryId = e.target.value;
        const selectedCategory = categories.find(cat => cat._id === categoryId);

        setFormData(prev => ({
            ...prev,
            category: categoryId,
            subcategory: ''
        }));

        if (selectedCategory) {
            setSubcategories(selectedCategory.subcategories || []);
        } else {
            setSubcategories([]);
        }
    };

    // Handle subcategory change
    const handleSubcategoryChange = (e) => {
        setFormData(prev => ({
            ...prev,
            subcategory: e.target.value
        }));
    };

    // userProfile update হলে useRef update করুন
    useEffect(() => {
        userProfileRef.current = userProfile;
        checkPremiumStatus();
    }, [userProfile]);

    // Real-time premium status check function
    const checkPremiumStatus = () => {
        setIsCheckingPremium(true);

        const currentUserProfile = userProfileRef.current;
        const hasPremiumAccess = currentUserProfile?.jobPremiumTicket === true;

        setIsPremiumUser(hasPremiumAccess);
        isPremiumUserRef.current = hasPremiumAccess;
        setIsCheckingPremium(false);
    };

    // REAL-TIME premium status check (for button click)
    const checkRealTimePremiumStatus = async () => {
        try {
            if (user?.uid) {
                const freshUserProfile = await fetchUserProfile(user.uid);
                userProfileRef.current = freshUserProfile;
                return freshUserProfile?.jobPremiumTicket === true;
            }
            return userProfileRef.current?.jobPremiumTicket === true;
        } catch (error) {
            console.error("❌ Error fetching fresh user profile:", error);
            return userProfileRef.current?.jobPremiumTicket === true;
        }
    };

    // Check if current location requires premium
    const requiresPremium = async () => {
        const realTimePremiumStatus = await checkRealTimePremiumStatus();

        if (realTimePremiumStatus) {
            return false;
        }

        return (
            country?.name === "United States" &&
            currentState?.name &&
            premiumRequiredStates.includes(currentState.name)
        );
    };

    // Force re-check premium status when component mounts or user changes
    useEffect(() => {
        checkPremiumStatus();

        const handleVisibilityChange = () => {
            if (!document.hidden) {
                checkPremiumStatus();
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, []);

    // Show premium required alert
    const showPremiumAlert = () => {
        Swal.fire({
            title: "Premium Required 💼",
            html: `
                <div class="text-left">
                    <p class="mb-4 text-gray-700">
                        You must be <strong class="text-blue-600">Premium</strong> to post jobs in <strong>${currentState?.name}</strong>.
                    </p>
                    <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                        <h4 class="font-semibold text-blue-800 mb-2">Premium Job Posting Benefits:</h4>
                        <ul class="text-sm text-blue-700 space-y-1">
                            <li>✅ Post in premium locations (CA, NY, FL, IL, NV)</li>
                            <li>✅ Higher visibility for your job listings</li>
                            <li>✅ Priority candidate matching</li>
                            <li>✅ Advanced analytics</li>
                            <li>✅ Featured job placement</li>
                        </ul>
                    </div>
                    <p class="text-sm text-gray-600">
                        Upgrade to premium to unlock all features and post your job in ${currentState?.name}.
                    </p>
                </div>
            `,
            icon: "info",
            showCancelButton: true,
            confirmButtonText: "Go Premium",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#3B82F6",
            cancelButtonColor: "#6B7280",
            reverseButtons: true,
        }).then((result) => {
            if (result.isConfirmed) {
                navigate("/payment-page", {
                    state: {
                        autoSelectService: "job",
                        redirectBack: "/post-job"
                    }
                });
            }
        });
    };

    // Validate form whenever any field changes
    useEffect(() => {
        validateForm();
    }, [country, currentState, currentCity, formData]);

    const validateForm = () => {
        const newErrors = {};

        // Country validation
        if (!country?.name) {
            newErrors.country = "Country is required";
        }

        // State validation
        if (!currentState?.name) {
            newErrors.state = "State is required";
        }

        // Street Address validation
        if (!formData.streetAddress.trim()) {
            newErrors.streetAddress = "Street address is required";
        } else if (formData.streetAddress.trim().length < 5) {
            newErrors.streetAddress = "Street address must be at least 5 characters";
        }

        // Zip Code validation
        if (!formData.zipCode.trim()) {
            newErrors.zipCode = "Zip code is required";
        } else if (!/^\d{5}(-\d{4})?$/.test(formData.zipCode.trim())) {
            newErrors.zipCode = "Please enter a valid zip code (e.g., 12345 or 12345-6789)";
        }

        // Job Title validation
        if (!formData.jobTitle.trim()) {
            newErrors.jobTitle = "Job title is required";
        }

        // Category validation
        if (!formData.category) {
            newErrors.category = "Please select a category";
        }

        // Job Description validation
        if (!formData.jobDescription.trim()) {
            newErrors.jobDescription = "Job description is required";
        } else if (formData.jobDescription.trim().length < 10) {
            newErrors.jobDescription = "Job description must be at least 10 characters";
        }

        // Job Requirements validation
        if (!formData.jobRequirements.trim()) {
            newErrors.jobRequirements = "Job requirements are required";
        } else if (formData.jobRequirements.trim().length < 10) {
            newErrors.jobRequirements = "Job requirements must be at least 10 characters";
        }

        // Salary validation
        if (!formData.minSalary) {
            newErrors.minSalary = "Minimum salary is required";
        }
        if (!formData.maxSalary) {
            newErrors.maxSalary = "Maximum salary is required";
        }
        if (formData.minSalary && formData.maxSalary && parseInt(formData.minSalary) > parseInt(formData.maxSalary)) {
            newErrors.salary = "Maximum salary should be greater than minimum salary";
        }

        setErrors(newErrors);

        // Check if form is valid
        const isValid = Object.keys(newErrors).length === 0 &&
            country?.name &&
            currentState?.name &&
            formData.streetAddress.trim() &&
            formData.zipCode.trim() &&
            formData.jobTitle.trim() &&
            formData.category &&
            formData.jobDescription.trim() &&
            formData.jobRequirements.trim() &&
            formData.minSalary &&
            formData.maxSalary &&
            parseInt(formData.minSalary) <= parseInt(formData.maxSalary);

        setIsFormValid(isValid);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        if (name === 'jobDescription') {
            setCharCount(prev => ({ ...prev, description: value.length }));
        }
        if (name === 'jobRequirements') {
            setCharCount(prev => ({ ...prev, requirements: value.length }));
        }
    };

    // Country, State, City handlers
    const handleCountryChange = (_country) => {
        setCountry(_country);
        setCurrentState(null);
        setCurrentCity(null);
    };

    const handleStateChange = (_state) => {
        setCurrentState(_state);
        setCurrentCity(null);
    };

    const handleCityChange = (_city) => {
        setCurrentCity(_city);
    };

    // Error Toast
    const showErrorToast = (message) => {
        Swal.fire({
            title: 'Error!',
            text: message,
            icon: 'error',
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 4000,
            timerProgressBar: true,
        });
    };

    // Refresh premium status manually
    const handleRefreshPremiumStatus = async () => {
        setLoading(true);
        try {
            if (user?.uid) {
                await fetchUserProfile(user.uid);
                await new Promise(resolve => setTimeout(resolve, 500));
                checkPremiumStatus();
                Swal.fire({
                    title: 'Refreshed!',
                    text: 'Premium status has been updated',
                    icon: 'success',
                    toast: true,
                    position: 'top-end',
                    timer: 2000
                });
            }
        } catch (error) {
            console.error('Error refreshing premium status:', error);
            showErrorToast('Failed to refresh premium status');
        } finally {
            setLoading(false);
        }
    };

    // Navigate to preview page
    const handlePreviewAndSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);

        try {
            if (user?.uid) {
                await fetchUserProfile(user.uid);
                await new Promise(resolve => setTimeout(resolve, 500));
            }

            if (isCheckingPremium) {
                Swal.fire({
                    title: 'Please Wait',
                    text: 'Checking your premium status...',
                    icon: 'info',
                    timer: 1500,
                    showConfirmButton: false
                });
                return;
            }

            validateForm();

            if (!isFormValid) {
                const firstErrorField = document.querySelector('[data-error="true"]');
                if (firstErrorField) {
                    firstErrorField.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
                showErrorToast('Please fill all required fields correctly.');
                return;
            }

            const realTimeRequiresPremium = await requiresPremium();

            if (realTimeRequiresPremium) {
                showPremiumAlert();
                return;
            }

            const finalPremiumStatus = await checkRealTimePremiumStatus();

            // Get selected category name
            const selectedCategory = categories.find(cat => cat._id === formData.category);

            // Prepare complete form data with all location and category info
            const formDataWithUserId = {
                ...formData,
                // Location details
                country: country ? {
                    id: country.id,
                    name: country.name
                } : null,
                state: currentState ? {
                    id: currentState.id,
                    name: currentState.name
                } : null,
                city: currentCity ? {
                    id: currentCity.id,
                    name: currentCity.name
                } : null,
                fullAddress: {
                    street: formData.streetAddress,
                    city: currentCity?.name,
                    state: currentState?.name,
                    country: country?.name,
                    zipCode: formData.zipCode
                },
                // Category details
                category: {
                    id: formData.category,
                    name: selectedCategory?.name || formData.category
                },
                subcategory: formData.subcategory,
                // User details
                userId: user?.uid,
                userEmail: user?.email,
                isPremiumUser: finalPremiumStatus,
                jobPremiumTicket: userProfileRef.current?.jobPremiumTicket || false,
                submittedAt: new Date().toISOString()
            };

            localStorage.setItem('jobFormData', JSON.stringify(formDataWithUserId));
            navigate('/job-preview');
        } catch (error) {
            console.error('Navigation error:', error);
            showErrorToast('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-r from-blue-50 to-indigo-100 py-8 px-2 md:px-4 sm:px-6 lg:px-8">
            <PageHead title="zylowhub | Post Job" />
            <div className="md:max-w-4xl mx-auto">
                {/* Progress Indicator */}
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-blue-600">Job Details & Location</span>
                        <span className="text-sm text-gray-500">Step 1 of 2</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-blue-600 h-2 rounded-full w-1/2"></div>
                    </div>
                </div>

                <div className="bg-white shadow-2xl rounded-xl overflow-hidden border border-gray-100">
                    {/* Enhanced Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-5">
                        <div className="flex items-center space-x-3">
                            <div className="bg-white bg-opacity-20 p-2 rounded-lg">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-white">Create Job Posting</h1>
                                <p className="text-blue-100 mt-1 text-sm">Fill in the job details and location to attract the best candidates</p>
                            </div>
                        </div>

                        {/* Premium User Badge */}
                        {isPremiumUser && (
                            <div className="mt-4 p-3 rounded-lg text-center bg-gradient-to-r from-purple-500 to-blue-500 text-white">
                                <div className="flex items-center justify-center gap-2">
                                    <span className="text-xl">🎉</span>
                                    <span className="font-bold">PREMIUM USER</span>
                                    <span className="text-xl">💎</span>
                                </div>
                                <p className="text-sm opacity-90 mt-1">
                                    You have access to all premium locations including {premiumRequiredStates.join(", ")}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Enhanced Form */}
                    <form onSubmit={handlePreviewAndSubmit} className="p-6 space-y-8">
                        {/* Job Title */}
                        <div className="relative" data-error={!!errors.jobTitle ? "true" : undefined}>
                            <label htmlFor="jobTitle" className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                Job Title *
                            </label>
                            <input
                                type="text"
                                id="jobTitle"
                                name="jobTitle"
                                value={formData.jobTitle}
                                onChange={handleInputChange}
                                className={`w-full px-4 py-3 pl-11 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white ${errors.jobTitle ? "border-red-500" : "border-gray-300"}`}
                                placeholder="e.g., Senior Frontend Developer"
                                required
                            />
                            <div className="absolute left-3 top-10 text-gray-400">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>
                            {errors.jobTitle && (
                                <p className="text-red-500 text-xs mt-1">{errors.jobTitle}</p>
                            )}
                        </div>

                        {/* Category Selection Section */}
                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <svg className="w-5 h-5 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l5 5a2 2 0 01.586 1.414V19a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2z" />
                                </svg>
                                Job Category
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Category Dropdown */}
                                <div data-error={!!errors.category ? "true" : undefined}>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Category <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={formData.category}
                                        onChange={handleCategoryChange}
                                        className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white ${errors.category ? "border-red-500" : "border-gray-300"}`}
                                        disabled={loadingCategories}
                                    >
                                        <option value="">Select a category</option>
                                        {categories.map(cat => (
                                            <option key={cat._id} value={cat._id}>
                                                {cat.name}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.category && (
                                        <p className="text-red-500 text-xs mt-1">{errors.category}</p>
                                    )}
                                </div>

                                {/* Subcategory Dropdown */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Subcategory (Optional)
                                    </label>
                                    <select
                                        value={formData.subcategory}
                                        onChange={handleSubcategoryChange}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                                        disabled={!formData.category || subcategories.length === 0}
                                    >
                                        <option value="">Select subcategory (optional)</option>
                                        {subcategories.map((sub, index) => (
                                            <option key={index} value={sub}>
                                                {sub}
                                            </option>
                                        ))}
                                    </select>
                                    <p className="text-xs text-gray-500 mt-1">
                                        {!formData.category ? 'Select a category first' : 'Optional - helps candidates find your job'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Location Section */}
                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <svg className="w-5 h-5 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                Job Location
                            </h3>

                            {/* Premium States Notice */}
                            {!isPremiumUser && country?.name === "United States" && (
                                <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                                    <div className="flex items-start">
                                        <div className="shrink-0">
                                            <span className="text-yellow-600">💡</span>
                                        </div>
                                        <div className="ml-3">
                                            <h3 className="text-sm font-medium text-yellow-800">
                                                Premium Locations Notice
                                            </h3>
                                            <div className="mt-1 text-sm text-yellow-700">
                                                <p>
                                                    Posting in <strong>California, New York, Florida, Illinois, or Nevada</strong> requires a Premium subscription.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Country / State / City */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div data-error={!!errors.country ? "true" : undefined}>
                                    <label className="block text-sm font-medium text-gray-700">
                                        Country <span className="text-red-500">*</span>
                                    </label>
                                    <CountrySelect
                                        onChange={handleCountryChange}
                                        placeHolder="Select Country"
                                        className={errors.country ? "border-red-500" : ""}
                                    />
                                    {errors.country && (
                                        <p className="text-red-500 text-xs mt-1">{errors.country}</p>
                                    )}
                                </div>

                                <div data-error={!!errors.state ? "true" : undefined}>
                                    <label className="block text-sm font-medium text-gray-700">
                                        State <span className="text-red-500">*</span>
                                    </label>
                                    <StateSelect
                                        countryid={country?.id}
                                        onChange={handleStateChange}
                                        placeHolder="Select State"
                                        className={errors.state ? "border-red-500" : ""}
                                    />
                                    {errors.state && (
                                        <p className="text-red-500 text-xs mt-1">{errors.state}</p>
                                    )}

                                    {/* Premium State Indicator */}
                                    {!isPremiumUser && country?.name === "United States" && currentState?.name && (
                                        <div className="mt-1">
                                            {premiumRequiredStates.includes(currentState.name) ? (
                                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                    💎 Premium Required
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                    ✅ Free Posting
                                                </span>
                                            )}
                                        </div>
                                    )}

                                    {/* Premium User Indicator */}
                                    {isPremiumUser && country?.name === "United States" && currentState?.name && (
                                        <div className="mt-1">
                                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                                🎉 Premium Access
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">
                                        City
                                    </label>
                                    <CitySelect
                                        countryid={country?.id}
                                        stateid={currentState?.id}
                                        onChange={handleCityChange}
                                        placeHolder="Select City"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        Optional
                                    </p>
                                </div>
                            </div>

                            {/* Street Address */}
                            <div className="mt-4" data-error={!!errors.streetAddress ? "true" : undefined}>
                                <label className="block text-sm font-medium text-gray-700">
                                    Street address <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="streetAddress"
                                    value={formData.streetAddress}
                                    onChange={handleInputChange}
                                    placeholder="Enter the street address"
                                    className={`w-full mt-1 border rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 ${errors.streetAddress ? "border-red-500" : "border-gray-300"}`}
                                />
                                {errors.streetAddress && (
                                    <p className="text-red-500 text-xs mt-1">{errors.streetAddress}</p>
                                )}
                            </div>

                            {/* Zip Code */}
                            <div className="mt-4" data-error={!!errors.zipCode ? "true" : undefined}>
                                <label className="block text-sm font-medium text-gray-700">
                                    Zip Code <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="zipCode"
                                    value={formData.zipCode}
                                    onChange={handleInputChange}
                                    placeholder="Enter zip code (e.g., 12345 or 12345-6789)"
                                    className={`w-full mt-1 border rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 ${errors.zipCode ? "border-red-500" : "border-gray-300"}`}
                                />
                                {errors.zipCode && (
                                    <p className="text-red-500 text-xs mt-1">{errors.zipCode}</p>
                                )}
                            </div>
                        </div>

                        {/* Job Description */}
                        <div data-error={!!errors.jobDescription ? "true" : undefined}>
                            <div className="flex justify-between items-center mb-2">
                                <label htmlFor="jobDescription" className="text-sm font-semibold text-gray-700 flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
                                    </svg>
                                    Job Description *
                                </label>
                                <span className={`text-xs ${charCount.description > 500 ? 'text-red-500' : 'text-gray-500'}`}>
                                    {charCount.description}/500
                                </span>
                            </div>
                            <textarea
                                id="jobDescription"
                                name="jobDescription"
                                value={formData.jobDescription}
                                onChange={handleInputChange}
                                rows={5}
                                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 resize-vertical bg-white ${errors.jobDescription ? "border-red-500" : "border-gray-300"}`}
                                placeholder="Describe the role, responsibilities, company culture, and what makes this job special..."
                                maxLength={500}
                                required
                            />
                            {errors.jobDescription ? (
                                <p className="text-red-500 text-xs mt-1">{errors.jobDescription}</p>
                            ) : (
                                <div className="text-xs text-gray-500 mt-1">
                                    Recommended: 150-300 characters for best results
                                </div>
                            )}
                        </div>

                        {/* Job Requirements */}
                        <div data-error={!!errors.jobRequirements ? "true" : undefined}>
                            <div className="flex justify-between items-center mb-2">
                                <label htmlFor="jobRequirements" className="text-sm font-semibold text-gray-700 flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    Job Requirements *
                                </label>
                                <span className={`text-xs ${charCount.requirements > 400 ? 'text-red-500' : 'text-gray-500'}`}>
                                    {charCount.requirements}/400
                                </span>
                            </div>
                            <textarea
                                id="jobRequirements"
                                name="jobRequirements"
                                value={formData.jobRequirements}
                                onChange={handleInputChange}
                                rows={4}
                                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 resize-vertical bg-white ${errors.jobRequirements ? "border-red-500" : "border-gray-300"}`}
                                placeholder="List the required skills, experience, qualifications, and any nice-to-have attributes..."
                                maxLength={400}
                                required
                            />
                            {errors.jobRequirements ? (
                                <p className="text-red-500 text-xs mt-1">{errors.jobRequirements}</p>
                            ) : (
                                <div className="text-xs text-gray-500 mt-1">
                                    Separate each requirement with a new line
                                </div>
                            )}
                        </div>

                        {/* Salary Range */}
                        <div data-error={!!errors.salary ? "true" : undefined}>
                            <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                                </svg>
                                Salary Range *
                            </label>

                            {errors.salary && (
                                <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center">
                                    <svg className="w-5 h-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span className="text-red-700 text-sm">{errors.salary}</span>
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div data-error={!!errors.minSalary ? "true" : undefined}>
                                    <label htmlFor="minSalary" className="block text-sm text-gray-600 mb-1">
                                        Minimum Salary (USD)
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-3 text-gray-500">$</span>
                                        <input
                                            type="number"
                                            id="minSalary"
                                            name="minSalary"
                                            value={formData.minSalary}
                                            onChange={handleInputChange}
                                            className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white ${errors.minSalary ? "border-red-500" : "border-gray-300"}`}
                                            placeholder="50,000"
                                            min="0"
                                            required
                                        />
                                    </div>
                                    {errors.minSalary && (
                                        <p className="text-red-500 text-xs mt-1">{errors.minSalary}</p>
                                    )}
                                </div>
                                <div data-error={!!errors.maxSalary ? "true" : undefined}>
                                    <label htmlFor="maxSalary" className="block text-sm text-gray-600 mb-1">
                                        Maximum Salary (USD)
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-3 text-gray-500">$</span>
                                        <input
                                            type="number"
                                            id="maxSalary"
                                            name="maxSalary"
                                            value={formData.maxSalary}
                                            onChange={handleInputChange}
                                            className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white ${errors.maxSalary ? "border-red-500" : "border-gray-300"}`}
                                            placeholder="80,000"
                                            min="0"
                                            required
                                        />
                                    </div>
                                    {errors.maxSalary && (
                                        <p className="text-red-500 text-xs mt-1">{errors.maxSalary}</p>
                                    )}
                                </div>
                            </div>
                            <div className="text-xs text-gray-500 mt-2">
                                Competitive salaries attract 3x more qualified candidates
                            </div>
                        </div>

                        {/* Form Status */}
                        <div className="mt-4 p-3 rounded-md bg-gray-50 border border-gray-200">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium text-gray-700">
                                    Form Status:
                                </span>
                                <button
                                    type="button"
                                    onClick={handleRefreshPremiumStatus}
                                    disabled={loading}
                                    className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? "Refreshing..." : "🔄 Refresh Status"}
                                </button>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className={`text-sm font-semibold ${isFormValid ? "text-green-600" : "text-red-600"}`}>
                                    {isFormValid ? "Ready to Continue" : "Please fill all required fields"}
                                </span>
                            </div>

                            {/* Premium Status Display */}
                            <div className="mt-2 text-xs">
                                <span className="font-medium">Premium Status: </span>
                                <span className={isPremiumUser ? "text-green-600 font-semibold" : "text-gray-600"}>
                                    {isPremiumUser ? "Active 🎉" : "Inactive"}
                                </span>
                                {userProfileRef.current && (
                                    <span className="text-gray-500 ml-2">
                                        (Ticket: {userProfileRef.current?.jobPremiumTicket ? "✅ True" : "❌ False"})
                                    </span>
                                )}
                            </div>

                            {/* Premium Requirement Notice */}
                            {!isPremiumUser && isFormValid && country?.name === "United States" && currentState?.name && premiumRequiredStates.includes(currentState.name) && (
                                <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-md">
                                    <div className="flex items-center">
                                        <span className="text-blue-600 mr-2">💎</span>
                                        <span className="text-sm text-blue-700 font-medium">
                                            Premium subscription required for {currentState?.name}
                                        </span>
                                    </div>
                                </div>
                            )}

                            {/* Premium User Notice */}
                            {isPremiumUser && isFormValid && (
                                <div className="mt-2 p-2 bg-purple-50 border border-purple-200 rounded-md">
                                    <div className="flex items-center">
                                        <span className="text-purple-600 mr-2">🎉</span>
                                        <span className="text-sm font-medium text-purple-700">
                                            Premium access granted for all locations
                                        </span>
                                    </div>
                                </div>
                            )}

                            {!isFormValid && (
                                <p className="text-xs text-gray-600 mt-1">
                                    All fields marked with <span className="text-red-500">*</span> are required
                                </p>
                            )}
                        </div>

                        {/* Form Actions */}
                        <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-200">
                            <button
                                type="submit"
                                disabled={!isFormValid || loading || isCheckingPremium}
                                className={`flex-1 py-4 px-6 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center space-x-2 ${isFormValid && !loading && !isCheckingPremium
                                    ? isPremiumUser
                                        ? "bg-purple-600 hover:bg-purple-700 text-white cursor-pointer"
                                        : "bg-green-600 hover:bg-green-700 text-white cursor-pointer"
                                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                                    }`}
                            >
                                {loading ? (
                                    <>
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Processing...
                                    </>
                                ) : isCheckingPremium ? (
                                    "Checking Access..."
                                ) : isPremiumUser ? (
                                    "Continue (Premium User)"
                                ) : (
                                    "Continue"
                                )}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Quick Tips */}
                <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-start space-x-3">
                        <svg className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div>
                            <h3 className="font-semibold text-blue-800 text-sm">Pro Tip</h3>
                            <p className="text-blue-700 text-sm mt-1">
                                Be specific about requirements and include company culture details to attract candidates who are the best fit for your team. Also provide accurate location and category information for better candidate matching.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ManageJob;