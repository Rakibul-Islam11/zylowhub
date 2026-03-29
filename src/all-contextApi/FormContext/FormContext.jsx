import React, { createContext, useState, useEffect } from "react";

export const FormContext = createContext();

export const FormProvider = ({ children }) => {
    const [formData, setFormData] = useState(
        JSON.parse(localStorage.getItem("formData")) || {}
    );

    // prevent refresh data loss
    useEffect(() => {
        localStorage.setItem("formData", JSON.stringify(formData));
    }, [formData]);

    // ✅ Validation function for required fields
    const validateRequiredFields = () => {
        const requiredFields = [
            'postingTitle',
            'housingType',
            'bedrooms',
            'bathrooms',
            'laundry',
            'monthlyRent',
            'petsAllowed',
            'listedBy',
            'contactName',
            'email',
            'phoneNumber'
        ];

        const missingFields = requiredFields.filter(field => !formData[field]);

        return {
            isValid: missingFields.length === 0,
            missingFields
        };
    };

    // ✅ NEW: Reset form data function
    const resetFormData = () => {
        
        setFormData({});
        localStorage.removeItem("formData");
        
    };

    return (
        <FormContext.Provider value={{
            formData,
            setFormData,
            validateRequiredFields,
            resetFormData // ✅ নতুন reset ফাংশন export করুন
        }}>
            {children}
        </FormContext.Provider>
    );
};