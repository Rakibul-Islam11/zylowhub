import React, { useContext, useState, useEffect } from "react";
import { FormContext } from "../../../../all-contextApi/FormContext/FormContext";
import { GiPawPrint } from "react-icons/gi";
import { authContext } from "../../../../all-contextApi/auth-context/AuthProviderFirebase";
import PageHead from "../../../PageHead";

const Propertyinfo = () => {
    const { userProfile } = useContext(authContext);
    const { formData, setFormData } = useContext(FormContext);
    const [errors, setErrors] = useState({});
    const [showOfferPopup, setShowOfferPopup] = useState(false);
    const [showPhoneInput, setShowPhoneInput] = useState(false);

    // ✅ Auto-set email from userProfile when component mounts or userProfile changes
    useEffect(() => {
        if (userProfile?.email && !formData.email) {
            setFormData(prevData => ({
                ...prevData,
                email: userProfile.email
            }));
        }
    }, [userProfile, formData.email, setFormData]);

    // ✅ Handle input change - FIXED CHECKBOX
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        // Prevent email field from being edited
        if (name === "email") {
            return;
        }

        if (type === "checkbox") {
            setFormData((prevData) => ({
                ...prevData,
                [name]: checked
            }));
        } else {
            setFormData((prevData) => ({
                ...prevData,
                [name]: value,
            }));
        }

        setErrors({ ...errors, [name]: "" });
    };

    // ✅ Handle radio button change
    const handleRadioChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    // ✅ Handle pet policy
    const handlePetPolicy = (value) => {
        setFormData((prev) => ({
            ...prev,
            petsAllowed: value,
        }));
    };

    // ✅ Handle special offer functions
    const handleSaveOffer = () => {
        setShowOfferPopup(false);
    };

    const handleCancelOffer = () => {
        setFormData((prev) => ({
            ...prev,
            offerStartDate: "",
            offerEndDate: "",
            offerDescription: "",
        }));
        setShowOfferPopup(false);
    };

    const handleDeleteOffer = () => {
        setFormData((prev) => ({
            ...prev,
            offerStartDate: "",
            offerEndDate: "",
            offerDescription: "",
        }));
    };

    const handleEditOffer = () => {
        setShowOfferPopup(true);
    };

    // ✅ Format date for display
    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    // ✅ Check if there's an active offer
    const hasActiveOffer = formData.offerDescription && formData.offerStartDate && formData.offerEndDate;

    // ✅ Handle form submission - REMOVED PUBLISH FUNCTIONALITY
    const handleSubmit = (e) => {
        e.preventDefault();
        const newErrors = {};

        // Add validation ONLY for required fields
        if (!formData.postingTitle) newErrors.postingTitle = "Posting title is required.";
        if (!formData.housingType) newErrors.housingType = "Housing type is required.";
        if (!formData.bedrooms) newErrors.bedrooms = "Bedrooms is required.";
        if (!formData.bathrooms) newErrors.bathrooms = "Bathrooms is required.";
        if (!formData.laundry) newErrors.laundry = "Laundry is required.";
        if (!formData.monthlyRent) newErrors.monthlyRent = "Monthly rent is required.";
        if (!formData.petsAllowed) newErrors.petsAllowed = "Pet policy is required.";
        if (!formData.listedBy) newErrors.listedBy = "Listed by is required.";
        if (!formData.contactName) newErrors.contactName = "Contact name is required.";
        if (!formData.email) newErrors.email = "Email is required.";
        if (!formData.phoneNumber) newErrors.phoneNumber = "Phone number is required.";

        setErrors(newErrors);
    };

    return (
        <form onSubmit={handleSubmit} className="w-full mx-auto bg-white p-4 sm:p-6 md:p-8 rounded-xl shadow-lg border border-gray-100 mb-40 md:mb-0">
            <PageHead
                title="zylowhub | create-listing"
            />

            {/* ============ HEADER SECTION ============ */}
            <div className="mb-6 sm:mb-8 md:mb-10">
                <div className="flex items-center gap-2 sm:gap-3 mb-2">
                    <div className="w-2 h-6 sm:h-8 bg-linear-to-r from-blue-600 to-blue-700 rounded-full"></div>
                    <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">Create Your Listing</h2>
                </div>
                <p className="text-gray-600 ml-4 sm:ml-5 text-sm sm:text-base">Fill in the details below to list your property</p>
            </div>

            {/* ============ POSTING TITLE SECTION ============ */}
            <div className="mb-6 sm:mb-8 md:mb-10 p-4 sm:p-5 md:p-6 bg-linear-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100">
                <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    Basic Information
                </h3>

                <div className="mb-4 sm:mb-6">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Posting title<span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                        type="text"
                        name="postingTitle"
                        value={formData.postingTitle || ""}
                        onChange={handleChange}
                        placeholder="Enter a compelling title for your listing"
                        className={`w-full p-3 border-2 rounded-xl transition-all duration-200 ${errors.postingTitle
                            ? "border-red-500 bg-red-50"
                            : "border-gray-200 hover:border-gray-300 focus:border-blue-500"
                            } focus:outline-none focus:ring-2 focus:ring-blue-200 focus:ring-opacity-50`}
                    />
                    {errors.postingTitle && (
                        <p className="text-sm text-red-600 mt-2 flex items-center gap-1">
                            <span>⚠</span> {errors.postingTitle}
                        </p>
                    )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    {/* Square Footage - OPTIONAL */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Square Footage
                        </label>
                        <div className="relative">
                            <input
                                type="number"
                                name="squareFootage"
                                value={formData.squareFootage || ""}
                                onChange={handleChange}
                                placeholder="0"
                                className="w-full p-3 pr-16 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200 focus:ring-opacity-50 focus:border-blue-500 transition-all duration-200"
                            />
                            <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium">
                                sq ft
                            </span>
                        </div>
                    </div>

                    {/* Available on - OPTIONAL */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Available Date
                        </label>
                        <input
                            type="date"
                            name="availableDate"
                            value={formData.availableDate || ""}
                            onChange={handleChange}
                            className="w-full p-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200 focus:ring-opacity-50 focus:border-blue-500 transition-all duration-200"
                        />
                    </div>
                </div>
            </div>

            {/* ============ POSTING DETAILS SECTION ============ */}
            <div className="mb-6 sm:mb-8 md:mb-10 p-4 sm:p-5 md:p-6 bg-white rounded-2xl border border-gray-200 shadow-sm">
                <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-4 sm:mb-6 flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    Property Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
                    {/* Housing Type - REQUIRED */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Housing type<span className="text-red-500 ml-1">*</span>
                        </label>
                        <select
                            name="housingType"
                            value={formData.housingType || ""}
                            onChange={handleChange}
                            className={`w-full p-3 border-2 rounded-xl transition-all duration-200 ${errors.housingType
                                ? "border-red-500 bg-red-50"
                                : "border-gray-200 hover:border-gray-300 focus:border-blue-500"
                                } focus:outline-none focus:ring-2 focus:ring-blue-200 focus:ring-opacity-50`}
                        >
                            <option value="">Select type</option>
                            <option value="apartment">Apartment</option>
                            <option value="house">House</option>
                            <option value="condo">Condo</option>
                            <option value="townhouse">Townhouse</option>
                        </select>
                        {errors.housingType && (
                            <p className="text-red-500 text-xs mt-1">{errors.housingType}</p>
                        )}
                    </div>

                    {/* Laundry - REQUIRED */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Laundry<span className="text-red-500 ml-1">*</span>
                        </label>
                        <select
                            name="laundry"
                            value={formData.laundry || ""}
                            onChange={handleChange}
                            className={`w-full p-3 border-2 rounded-xl transition-all duration-200 ${errors.laundry
                                ? "border-red-500 bg-red-50"
                                : "border-gray-200 hover:border-gray-300 focus:border-blue-500"
                                } focus:outline-none focus:ring-2 focus:ring-blue-200 focus:ring-opacity-50`}
                        >
                            <option value="">Select option</option>
                            <option value="in-unit">In-unit</option>
                            <option value="in-building">In-building</option>
                            <option value="none">None</option>
                        </select>
                        {errors.laundry && (
                            <p className="text-red-500 text-xs mt-1">{errors.laundry}</p>
                        )}
                    </div>

                    {/* Parking - OPTIONAL */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Parking</label>
                        <select
                            name="parking"
                            value={formData.parking || ""}
                            onChange={handleChange}
                            className="w-full p-3 border-2 border-gray-200 rounded-xl hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:ring-opacity-50 focus:border-blue-500 transition-all duration-200"
                        >
                            <option value="">Select option</option>
                            <option value="street">Street</option>
                            <option value="garage">Garage</option>
                            <option value="off-street">Off-street</option>
                            <option value="none">None</option>
                        </select>
                    </div>

                    {/* Bedrooms - REQUIRED */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Bedrooms<span className="text-red-500 ml-1">*</span>
                        </label>
                        <select
                            name="bedrooms"
                            value={formData.bedrooms || ""}
                            onChange={handleChange}
                            className={`w-full p-3 border-2 rounded-xl transition-all duration-200 ${errors.bedrooms
                                ? "border-red-500 bg-red-50"
                                : "border-gray-200 hover:border-gray-300 focus:border-blue-500"
                                } focus:outline-none focus:ring-2 focus:ring-blue-200 focus:ring-opacity-50`}
                        >
                            <option value="">Select</option>
                            <option value="1">1</option>
                            <option value="2">2</option>
                            <option value="3">3</option>
                            <option value="4+">4+</option>
                        </select>
                        {errors.bedrooms && (
                            <p className="text-red-500 text-xs mt-1">{errors.bedrooms}</p>
                        )}
                    </div>

                    {/* Bathrooms - REQUIRED */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Bathrooms<span className="text-red-500 ml-1">*</span>
                        </label>
                        <select
                            name="bathrooms"
                            value={formData.bathrooms || ""}
                            onChange={handleChange}
                            className={`w-full p-3 border-2 rounded-xl transition-all duration-200 ${errors.bathrooms
                                ? "border-red-500 bg-red-50"
                                : "border-gray-200 hover:border-gray-300 focus:border-blue-500"
                                } focus:outline-none focus:ring-2 focus:ring-blue-200 focus:ring-opacity-50`}
                        >
                            <option value="">Select</option>
                            <option value="1">1</option>
                            <option value="2">2</option>
                            <option value="3">3</option>
                            <option value="4+">4+</option>
                        </select>
                        {errors.bathrooms && (
                            <p className="text-red-500 text-xs mt-1">{errors.bathrooms}</p>
                        )}
                    </div>
                </div>
            </div>

            {/* ============ AMENITIES SECTION ============ */}
            <div className="mb-6 sm:mb-8 md:mb-10 p-4 sm:p-5 md:p-6 bg-white rounded-2xl border border-gray-200 shadow-sm">
                <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-4 sm:mb-6 flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    Amenities
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                    {[
                        { id: "catsOk", label: "Cats Allowed" },
                        { id: "dogsOk", label: "Dogs Allowed" },
                        { id: "furnished", label: "Furnished" },
                        { id: "noSmoking", label: "No Smoking" },
                        { id: "wheelchairAccessible", label: "Wheelchair Access" },
                        { id: "airConditioning", label: "Air Conditioning" },
                        { id: "evCharging", label: "EV Charging" }
                    ].map((amenity) => (
                        <div key={amenity.id} className="flex items-center p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200">
                            <input
                                type="checkbox"
                                id={amenity.id}
                                name={amenity.id}
                                checked={formData[amenity.id] || false}
                                onChange={handleChange}
                                className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-200 focus:ring-opacity-50 transition-all duration-200"
                            />
                            <label htmlFor={amenity.id} className="ml-3 text-sm font-medium text-gray-700 cursor-pointer">
                                {amenity.label}
                            </label>
                        </div>
                    ))}
                </div>
            </div>

            {/* ============ PROPERTY DESCRIPTION SECTION ============ */}
            <div className="mb-6 sm:mb-8 md:mb-10 p-4 sm:p-5 md:p-6 bg-white rounded-2xl border border-gray-200 shadow-sm">
                <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    Property Description
                </h3>
                <div className="bg-linear-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-3 sm:p-4 mb-4">
                    <div className="flex items-start gap-2 sm:gap-3">
                        <div className="w-5 h-5 sm:w-6 sm:h-6 bg-blue-100 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                            <span className="text-blue-600 text-xs sm:text-sm">💡</span>
                        </div>
                        <div>
                            <p className="text-xs sm:text-sm text-blue-800 font-medium">Writing tips</p>
                            <p className="text-xs sm:text-sm text-blue-700 mt-1">
                                Example: Freshly painted home with new appliances and carpeting. Easy walking to public transit and a great neighborhood.
                            </p>
                        </div>
                    </div>
                </div>
                <textarea
                    name="description"
                    value={formData.description || ""}
                    onChange={handleChange}
                    placeholder="Describe your property in detail... Highlight unique features, neighborhood benefits, and what makes your property special."
                    className="w-full h-32 sm:h-40 px-4 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-200 focus:ring-opacity-50 focus:border-blue-500 transition-all duration-200 resize-none"
                    maxLength={5000}
                />
                <div className="flex justify-between items-center mt-3">
                    <span className="text-xs sm:text-sm text-gray-500">Describe your property to attract the right tenants</span>
                    <span className={`text-xs sm:text-sm font-medium ${(formData.description?.length || 0) > 5000 ? 'text-red-600' : 'text-gray-500'}`}>
                        {formData.description?.length || 0}/5000
                    </span>
                </div>
            </div>

            {/* ============ RENT DETAILS SECTION ============ */}
            <div className="mb-6 sm:mb-8 md:mb-10 p-4 sm:p-5 md:p-6 bg-linear-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100">
                <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-4 sm:mb-6 flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    Rent & Financial Details
                </h3>

                {/* Monthly Rent - REQUIRED */}
                <div className="mb-4 sm:mb-6 w-full">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Monthly rent<span className="text-red-500 ml-1">*</span>
                    </label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
                            <span className="text-gray-500 font-medium">$</span>
                        </div>
                        <input
                            type="number"
                            name="monthlyRent"
                            value={formData.monthlyRent || ""}
                            onChange={handleChange}
                            placeholder="0"
                            className={`block w-full pl-8 sm:pl-10 pr-14 sm:pr-16 py-3 border-2 rounded-xl transition-all duration-200 ${errors.monthlyRent
                                ? "border-red-500 bg-red-50"
                                : "border-gray-200 hover:border-gray-300 focus:border-blue-500"
                                } focus:outline-none focus:ring-2 focus:ring-blue-200 focus:ring-opacity-50`}
                        />
                        <div className="absolute inset-y-0 right-0 pr-3 sm:pr-4 flex items-center pointer-events-none">
                            <span className="text-gray-500 font-medium">/month</span>
                        </div>
                    </div>
                    {errors.monthlyRent && (
                        <p className="text-red-500 text-xs mt-1">{errors.monthlyRent}</p>
                    )}
                </div>

                {/* Security Deposit - OPTIONAL */}
                <div className="mb-6 sm:mb-8 w-full">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Security deposit
                    </label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
                            <span className="text-gray-500 font-medium">$</span>
                        </div>
                        <input
                            type="number"
                            name="securityDeposit"
                            value={formData.securityDeposit || ""}
                            onChange={handleChange}
                            placeholder="0"
                            className="block w-full pl-8 sm:pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:ring-opacity-50 focus:border-blue-500 transition-all duration-200"
                        />
                    </div>
                </div>

                {/* Special Offer Section - OPTIONAL */}
                <div className="border-t border-blue-200 pt-4 sm:pt-6">
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <span className="text-xl sm:text-2xl">🎁</span>
                        Special Offers & Promotions
                    </h3>

                    {hasActiveOffer ? (
                        <div className="bg-white border border-green-200 rounded-xl p-4 sm:p-5 shadow-sm">
                            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-4 gap-3">
                                <div className="flex items-center gap-2 sm:gap-3">
                                    <div className="w-2 h-2 sm:w-3 sm:h-3 bg-green-500 rounded-full animate-pulse"></div>
                                    <h4 className="font-bold text-green-800 text-sm sm:text-lg">Active Special Offer</h4>
                                </div>
                                <div className="flex gap-2 sm:gap-3">
                                    <button
                                        type="button"
                                        onClick={handleEditOffer}
                                        className="flex-1 px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 text-sm font-medium"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleDeleteOffer}
                                        className="flex-1 px-3 sm:px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200 text-sm font-medium"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                            <div className="space-y-3 text-xs sm:text-sm">
                                <div className="flex justify-between items-center bg-green-50 p-3 rounded-lg">
                                    <span className="text-gray-700 font-medium">Duration:</span>
                                    <span className="font-semibold text-green-800">
                                        {formatDate(formData.offerStartDate)} - {formatDate(formData.offerEndDate)}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-gray-700 font-medium block mb-2">Offer Details:</span>
                                    <p className="text-gray-800 bg-white p-3 sm:p-4 rounded-lg border border-green-100">
                                        {formData.offerDescription}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setShowOfferPopup(true)}
                            className="w-full py-3 sm:py-4 px-4 sm:px-6 border-2 border-dashed border-blue-300 rounded-xl hover:border-blue-400 hover:bg-blue-25 transition-all duration-200 flex flex-col items-center justify-center gap-2 sm:gap-3 text-blue-700 group"
                        >
                            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-200 transition-colors duration-200">
                                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                            </div>
                            <div className="text-center">
                                <p className="font-semibold text-sm sm:text-lg">Add Special Offer</p>
                                <p className="text-xs sm:text-sm text-blue-600 mt-1">Attract more tenants with limited-time promotions</p>
                            </div>
                        </button>
                    )}
                </div>
            </div>

            {/* ============ PET POLICY SECTION ============ */}
            <div className="mb-6 sm:mb-8 md:mb-10 p-4 sm:p-5 md:p-6 bg-white rounded-2xl border border-gray-200 shadow-sm">
                <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-4 sm:mb-6 flex items-center gap-2">
                    <GiPawPrint className="text-blue-600 text-lg sm:text-xl" />
                    Pet Policy
                </h3>
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-4 sm:mb-6">
                    <button
                        type="button"
                        onClick={() => handlePetPolicy("Yes")}
                        className={`py-3 sm:py-4 px-4 sm:px-6 border-2 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 sm:gap-3 ${formData.petsAllowed === "Yes"
                            ? "bg-green-50 border-green-500 text-green-700 shadow-sm"
                            : "border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700"
                            }`}
                    >
                        <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 flex items-center justify-center ${formData.petsAllowed === "Yes" ? "bg-green-500 border-green-500" : "border-gray-300"
                            }`}>
                            {formData.petsAllowed === "Yes" && <span className="text-white text-xs sm:text-sm">✓</span>}
                        </div>
                        <span className="font-semibold text-sm sm:text-base">Pets Allowed</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => handlePetPolicy("No")}
                        className={`py-3 sm:py-4 px-4 sm:px-6 border-2 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 sm:gap-3 ${formData.petsAllowed === "No"
                            ? "bg-red-50 border-red-500 text-red-700 shadow-sm"
                            : "border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700"
                            }`}
                    >
                        <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 flex items-center justify-center ${formData.petsAllowed === "No" ? "bg-red-500 border-red-500" : "border-gray-300"
                            }`}>
                            {formData.petsAllowed === "No" && <span className="text-white text-xs sm:text-sm">✓</span>}
                        </div>
                        <span className="font-semibold text-sm sm:text-base">No Pets</span>
                    </button>
                </div>
                {errors.petsAllowed && (
                    <p className="text-red-500 text-xs mb-2">{errors.petsAllowed}</p>
                )}
                <div className="flex items-center space-x-3 p-3 sm:p-4 bg-gray-50 rounded-xl border border-gray-200">
                    <input
                        type="checkbox"
                        checked={formData.petPolicyNegotiable || false}
                        onChange={(e) => setFormData(prev => ({ ...prev, petPolicyNegotiable: e.target.checked }))}
                        className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-200 focus:ring-opacity-50"
                    />
                    <span className="text-gray-700 font-medium text-sm sm:text-base">Pet policy is negotiable</span>
                </div>
            </div>

            {/* ============ CONTACT INFORMATION SECTION ============ */}
            <div className="mb-6 sm:mb-8 md:mb-10 p-4 sm:p-5 md:p-6 bg-linear-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100">
                <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-4 sm:mb-6 flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    Contact Information
                </h3>

                {/* Listed By - REQUIRED */}
                <div className="mb-6 sm:mb-8">
                    <label className="block text-gray-800 font-semibold mb-3 sm:mb-4">
                        Listed by <span className="text-red-500 ml-1">*</span>
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                        {[
                            { value: "Property owner", label: "Property Owner", icon: "🏠" },
                            { value: "Management company or broker", label: "Management Company", icon: "🏢" },
                            { value: "Tenant", label: "Tenant", icon: "👤" }
                        ].map((option) => (
                            <label key={option.value} className="cursor-pointer">
                                <input
                                    type="radio"
                                    name="listedBy"
                                    value={option.value}
                                    checked={formData.listedBy === option.value}
                                    onChange={handleRadioChange}
                                    className="hidden"
                                />
                                <div className={`p-3 sm:p-4 border-2 rounded-xl transition-all duration-200 text-center ${formData.listedBy === option.value
                                    ? "border-blue-500 bg-blue-500 text-white shadow-lg transform scale-105"
                                    : "border-gray-200 bg-white hover:border-blue-300 hover:shadow-md"
                                    }`}>
                                    <div className="text-xl sm:text-2xl mb-1 sm:mb-2">{option.icon}</div>
                                    <span className="font-medium text-xs sm:text-sm">{option.label}</span>
                                </div>
                            </label>
                        ))}
                    </div>
                    {errors.listedBy && (
                        <p className="text-red-500 text-xs mt-2">{errors.listedBy}</p>
                    )}
                </div>

                {/* Name - REQUIRED */}
                <div className="mb-6 sm:mb-8">
                    <label className="block text-gray-800 font-semibold mb-2">
                        Contact Name <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                        type="text"
                        name="contactName"
                        value={formData.contactName || ""}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        className={`w-full p-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200 focus:ring-opacity-50 focus:border-blue-500 transition-all duration-200 ${errors.contactName ? "border-red-500 bg-red-50" : "border-gray-200"
                            }`}
                    />
                    {errors.contactName && (
                        <p className="text-red-500 text-xs mt-1">{errors.contactName}</p>
                    )}
                </div>

                {/* Email - REQUIRED & AUTO-FILLED FROM USER PROFILE */}
                <div className="mb-6 sm:mb-8">
                    <label className="block text-gray-800 font-semibold mb-2">
                        Email Address <span className="text-red-500 ml-1">*</span>
                    </label>
                    <div className="p-3 sm:p-4 bg-white border border-green-200 rounded-xl shadow-sm">
                        <div className="flex items-start sm:items-center gap-2 sm:gap-3">
                            <span className="text-xl sm:text-2xl text-green-600 mt-1 sm:mt-0">✅</span>
                            <div>
                                <p className="text-green-700 font-semibold text-sm sm:text-base">Email Verified (Auto-filled)</p>
                                <p className="text-gray-600 text-xs sm:text-sm break-all">
                                    {formData.email || userProfile?.email || "Loading..."}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                    Email is automatically set from your profile and cannot be edited
                                </p>
                            </div>
                        </div>
                    </div>
                    {errors.email && (
                        <p className="text-red-500 text-xs mt-2">{errors.email}</p>
                    )}
                </div>

                {/* Phone Number Section - REQUIRED */}
                <div className="mb-6">
                    <label className="block text-gray-800 font-semibold mb-2">
                        Phone Number <span className="text-red-500 ml-1">*</span>
                    </label>
                    {!showPhoneInput ? (
                        !formData.phoneNumber ? (
                            <button
                                type="button"
                                onClick={() => setShowPhoneInput(true)}
                                className="flex items-center gap-2 sm:gap-3 px-4 sm:px-6 py-3 sm:py-4 bg-white border-2 border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-md transition-all duration-200 text-gray-700 font-medium w-full"
                            >
                                <span className="text-xl sm:text-2xl">📱</span>
                                <span className="text-sm sm:text-base">Add phone number</span>
                            </button>
                        ) : (
                            <div className="p-3 sm:p-4 bg-white border border-green-200 rounded-xl flex flex-col sm:flex-row sm:justify-between sm:items-center shadow-sm gap-3">
                                <div className="flex items-center gap-2 sm:gap-3">
                                    <span className="text-xl sm:text-2xl text-green-600">✅</span>
                                    <div>
                                        <p className="text-green-700 font-semibold text-sm sm:text-base">Phone Verified</p>
                                        <p className="text-gray-600 text-xs sm:text-sm break-all">{formData.phoneNumber}</p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowPhoneInput(true)}
                                    className="px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 text-sm font-medium w-full sm:w-auto"
                                >
                                    Edit
                                </button>
                            </div>
                        )
                    ) : (
                        <div className="bg-white p-4 sm:p-5 rounded-xl border-2 border-blue-200">
                            <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
                                <span className="text-xl sm:text-2xl">📱</span>
                                <span className="font-semibold text-gray-800 text-sm sm:text-base">Enter your phone number</span>
                            </div>
                            <input
                                type="text"
                                name="phoneNumber"
                                placeholder="+1 (555) 123-4567"
                                value={formData.phoneNumber || ""}
                                onChange={handleChange}
                                className={`w-full p-3 border-2 border-gray-200 rounded-xl mb-3 sm:mb-4 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:ring-opacity-50 focus:border-blue-500 transition-all duration-200 ${errors.phoneNumber ? "border-red-500 bg-red-50" : "border-gray-200"
                                    }`}
                            />
                            {errors.phoneNumber && (
                                <p className="text-red-500 text-xs mb-2">{errors.phoneNumber}</p>
                            )}
                            <div className="space-y-2 sm:space-y-3 mb-4 sm:mb-6">
                                <p className="font-medium text-gray-700 text-sm sm:text-base mb-2">Phone number visibility:</p>
                                <label className="flex items-center gap-2 sm:gap-3 p-3 border-2 border-gray-200 rounded-xl hover:border-blue-300 cursor-pointer transition-all duration-200">
                                    <input
                                        type="radio"
                                        name="showPhone"
                                        value="show"
                                        checked={formData.showPhoneOnPost === true}
                                        onChange={() => setFormData(prev => ({ ...prev, showPhoneOnPost: true }))}
                                        className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 border-2 border-gray-300 focus:ring-2 focus:ring-blue-200 focus:ring-opacity-50"
                                    />
                                    <span className="font-medium text-sm sm:text-base">Show number on listing</span>
                                </label>
                                <label className="flex items-center gap-2 sm:gap-3 p-3 border-2 border-gray-200 rounded-xl hover:border-blue-300 cursor-pointer transition-all duration-200">
                                    <input
                                        type="radio"
                                        name="showPhone"
                                        value="hide"
                                        checked={formData.showPhoneOnPost === false}
                                        onChange={() => setFormData(prev => ({ ...prev, showPhoneOnPost: false }))}
                                        className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 border-2 border-gray-300 focus:ring-2 focus:ring-blue-200 focus:ring-opacity-50"
                                    />
                                    <span className="font-medium text-sm sm:text-base">Hide number on listing</span>
                                </label>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowPhoneInput(false)}
                                    className="flex-1 bg-blue-600 text-white px-4 sm:px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors duration-200 font-semibold text-sm sm:text-base"
                                >
                                    Save Phone
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowPhoneInput(false)}
                                    className="flex-1 border-2 border-gray-300 px-4 sm:px-6 py-3 rounded-xl hover:bg-gray-50 transition-colors duration-200 font-semibold text-gray-700 text-sm sm:text-base"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ============ SPECIAL OFFER POPUP ============ */}
            {showOfferPopup && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm sm:max-w-md transform animate-scale-in">
                        <div className="p-4 sm:p-6 border-b border-gray-200 bg-linear-to-r from-blue-600 to-indigo-700 text-white rounded-t-2xl">
                            <h2 className="text-xl sm:text-2xl font-bold">
                                {hasActiveOffer ? "Edit Special Offer" : "Create Special Offer"}
                            </h2>
                            <p className="text-blue-100 mt-1 text-sm sm:text-base">Attract tenants with limited-time promotions</p>
                        </div>
                        <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Offer start date
                                </label>
                                <input
                                    type="date"
                                    name="offerStartDate"
                                    value={formData.offerStartDate || ""}
                                    onChange={handleChange}
                                    className="w-full p-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200 focus:ring-opacity-50 focus:border-blue-500 transition-all duration-200"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Offer end date
                                </label>
                                <input
                                    type="date"
                                    name="offerEndDate"
                                    value={formData.offerEndDate || ""}
                                    onChange={handleChange}
                                    className="w-full p-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200 focus:ring-opacity-50 focus:border-blue-500 transition-all duration-200"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Offer description
                                </label>
                                <textarea
                                    name="offerDescription"
                                    value={formData.offerDescription || ""}
                                    onChange={handleChange}
                                    rows="4"
                                    className="w-full p-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200 focus:ring-opacity-50 focus:border-blue-500 transition-all duration-200 resize-none"
                                    placeholder="Example: Get $500 off your first month's rent when you sign by October 15. Limited time offer!"
                                ></textarea>
                            </div>
                        </div>
                        <div className="p-4 sm:p-6 flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
                            <button
                                type="button"
                                onClick={handleCancelOffer}
                                className="px-4 sm:px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-100 transition-all duration-200 font-semibold text-sm sm:text-base"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleSaveOffer}
                                className="px-4 sm:px-6 py-3 bg-linear-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 font-semibold text-sm sm:text-base"
                            >
                                {hasActiveOffer ? "Update Offer" : "Save Offer"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </form>
    );
};

export default Propertyinfo;