import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import {
    CountrySelect,
    StateSelect,
    CitySelect,
} from "react-country-state-city";
import "react-country-state-city/dist/react-country-state-city.css";
import { authContext } from "../../all-contextApi/auth-context/AuthProviderFirebase";
import PageHead from "../PageHead";

const RentalManager = () => {
    const { profileLoading } = useContext(authContext);
    const navigate = useNavigate();

    const [country, setCountry] = useState(null);
    const [currentState, setCurrentState] = useState(null);
    const [currentCity, setCurrentCity] = useState(null);
    const [errors, setErrors] = useState({});
    const [isFormValid, setIsFormValid] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        streetAddress: "",
        zipCode: "",
    });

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

        setErrors(newErrors);

        // Check if form is valid (no errors and all required fields filled)
        const isValid = Object.keys(newErrors).length === 0 &&
            country?.name &&
            currentState?.name &&
            formData.streetAddress.trim() &&
            formData.zipCode.trim();

        setIsFormValid(isValid);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value,
        });
    };

    const handleCountryChange = (_country) => {
        setCountry(_country);
        // Reset state and city when country changes
        setCurrentState(null);
        setCurrentCity(null);
    };

    const handleStateChange = (_state) => {
        setCurrentState(_state);
        // Reset city when state changes
        setCurrentCity(null);
    };

    const handleCityChange = (_city) => {
        setCurrentCity(_city);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        // Final validation before submission
        validateForm();

        if (!isFormValid) {
            // Scroll to first error
            const firstErrorField = document.querySelector('[data-error="true"]');
            if (firstErrorField) {
                firstErrorField.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            setIsSubmitting(false);
            return;
        }

        // Proceed normally - no premium checks
        const fullData = {
            ...formData,
            country: country?.name,
            state: currentState?.name,
            city: currentCity?.name,
            rentPost: true // ✅ Default rentPost field added
        };

        setIsSubmitting(false);
        navigate("/confirm-location", { state: fullData });
    };

    // Show loading while profile is loading
    if (profileLoading) {
        return (
            <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow">
                <div className="flex flex-col items-center justify-center py-10">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="text-gray-600">Loading your profile...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto bg-white px-4 mt-2 md:mt-0 md:p-6 rounded-lg shadow mb-20 md:mb-0">
            <PageHead
                title="zylowhub | select-location"
            />

            <h2 className="text-gray-800 text-sm md:text-lg mb-2 font-semibold">
                Once you add your property, you can list it for free on Zylowhub, to help find your perfect renter.
            </h2>

            <form onSubmit={handleSubmit} noValidate>
                {/* Country / State / City */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
                    <div data-error={!!errors.country}>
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

                    <div data-error={!!errors.state}>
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
                    </div>

                    <div>
                        {/* City field - no validation, no asterisk */}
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
                <div className="mt-5" data-error={!!errors.streetAddress}>
                    <label className="block text-sm font-medium text-gray-700">
                        Street address <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        name="streetAddress"
                        value={formData.streetAddress}
                        onChange={handleChange}
                        placeholder="Enter the USPS-validated address."
                        className={`w-full mt-1 border rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 ${errors.streetAddress ? "border-red-500" : "border-gray-300"
                            }`}
                    />
                    {errors.streetAddress ? (
                        <p className="text-red-500 text-xs mt-1">{errors.streetAddress}</p>
                    ) : (
                        <p className="text-xs text-gray-500 mt-1">
                            Enter the USPS-validated address. You won't be able to edit the address once you create the listing.
                        </p>
                    )}
                </div>

                {/* Zip Code Only */}
                <div className="mt-5" data-error={!!errors.zipCode}>
                    <label className="block text-sm font-medium text-gray-700">
                        Zip Code <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        name="zipCode"
                        value={formData.zipCode}
                        onChange={handleChange}
                        placeholder="Enter zip code (e.g., 12345 or 12345-6789)"
                        className={`w-full mt-1 border rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 ${errors.zipCode ? "border-red-500" : "border-gray-300"
                            }`}
                    />
                    {errors.zipCode ? (
                        <p className="text-red-500 text-xs mt-1">{errors.zipCode}</p>
                    ) : (
                        <p className="text-xs text-gray-500 mt-1">
                            Enter your postal zip code (5 digits or 5+4 format)
                        </p>
                    )}
                </div>

                {/* Form Status */}
                <div className="mt-4 p-3 rounded-md bg-gray-50 border border-gray-200">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700">
                            Form Status:
                        </span>
                        <span className={`text-sm font-semibold ${isFormValid ? "text-green-600" : "text-red-600"
                            }`}>
                            {isFormValid ? "Ready to Continue" : "Please fill all required fields"}
                        </span>
                    </div>

                    {!isFormValid && (
                        <p className="text-xs text-gray-600 mt-1">
                            All fields marked with <span className="text-red-500">*</span> are required
                        </p>
                    )}
                </div>

                {/* Buttons */}
                <div className="flex justify-end items-center mt-8 border-t pt-4">
                    <button
                        type="submit"
                        disabled={!isFormValid || isSubmitting}
                        className={`font-semibold px-5 py-2 rounded-md transition-colors ${isFormValid && !isSubmitting
                            ? "bg-green-600 hover:bg-green-700 text-white cursor-pointer"
                            : "bg-gray-300 text-gray-500 cursor-not-allowed"
                            }`}
                    >
                        {isSubmitting ? "Processing..." : "Continue"}
                    </button>
                </div>
            </form>

            {/* Debugging info (optional) - you can remove this in production */}
            <div className="mt-4 text-sm text-gray-600 p-3 bg-gray-100 rounded-md">
                <p><strong>Concern Info:</strong></p>
                <p>Country: {country?.name || "None"}</p>
                <p>State: {currentState?.name || "None"}</p>
                <p>City: {currentCity?.name || "None"} {!currentCity?.name && "(Optional)"}</p>
                <p>Street Address: {formData.streetAddress || "None"}</p>
                <p>Zip Code: {formData.zipCode || "None"}</p>
                <p>Form Valid: {isFormValid ? "Yes" : "No"}</p>
                <p>Submitting: {isSubmitting ? "Yes" : "No"}</p>
                <p>rentPost: true (Default)</p> {/* ✅ Added info about rentPost field */}
            </div>
        </div>
    );
};

export default RentalManager;