import React, { useContext, useState } from "react";
import { FormContext } from "../../../../all-contextApi/FormContext/FormContext";

const VerifyPhoneNumber = () => {
    const { formData, setFormData } = useContext(FormContext);
    const [showInput, setShowInput] = useState(false);

    const handleChange = (e) => {
        const { value } = e.target;
        setFormData((prev) => ({
            ...prev,
            phoneNumber: value,
        }));
    };

    const handleRadioChange = (e) => {
        const value = e.target.value === "show"; // "show" হলে true, "hide" হলে false
        setFormData((prev) => ({
            ...prev,
            showPhoneOnPost: value,
        }));
    };

    return (
        <div className="max-w-4xl mx-auto p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                Verify your phone number
            </h2>
            <p className="text-gray-600 mb-6">
                For your security, zylowhub will send a one-time verification code to this number
                to verify that this listing belongs to you.
            </p>

            <div className="mb-6">
                <label className="block text-gray-700 font-medium mb-2">
                    Phone number <span className="text-red-500">*</span>
                </label>

                {!showInput ? (
                    !formData.phoneNumber ? (
                        <button
                            onClick={() => setShowInput(true)}
                            className="border border-gray-400 px-4 py-2 rounded-md hover:bg-gray-100 transition"
                        >
                            Add phone number
                        </button>
                    ) : (
                        <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-md flex justify-between items-center w-64">
                            <p className="text-green-700 text-sm">
                                <strong>Phone:</strong> {formData.phoneNumber}
                            </p>
                            <button
                                onClick={() => setShowInput(true)}
                                className="text-blue-600 text-sm underline"
                            >
                                Edit
                            </button>
                        </div>
                    )
                ) : (
                    <div className="flex flex-col gap-3">
                        <input
                            type="text"
                            placeholder="Enter phone number"
                            value={formData.phoneNumber || ""}
                            onChange={handleChange}
                            className="border border-gray-300 p-2 rounded-md w-64 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />

                        {/* Radio buttons */}
                        <div className="flex flex-col  md:flex-row  gap-4 mt-2">
                            <label className="flex items-center gap-2 text-gray-700">
                                <input
                                    type="radio"
                                    name="showPhone"
                                    value="show"
                                    checked={formData.showPhoneOnPost === true}
                                    onChange={handleRadioChange}
                                    className="accent-blue-600"
                                />
                                Show your number on the post
                            </label>

                            <label className="flex items-center gap-2 text-gray-700">
                                <input
                                    type="radio"
                                    name="showPhone"
                                    value="hide"
                                    checked={formData.showPhoneOnPost === false}
                                    onChange={handleRadioChange}
                                    className="accent-blue-600"
                                />
                                Hide your number on the post
                            </label>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VerifyPhoneNumber;
