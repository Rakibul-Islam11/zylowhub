import React, { useContext, useState } from "react";
import { FormContext } from "../../../../all-contextApi/FormContext/FormContext";

const WhoseRent = () => {
    const { formData, setFormData } = useContext(FormContext);
    const [showEmailInput, setShowEmailInput] = useState(false);

    // Handle context data change for inputs
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Handle email submit (with validation)
    const handleEmailSubmit = (e) => {
        e.preventDefault();
        const email = formData.email || "";
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (emailRegex.test(email)) {
            setShowEmailInput(false);
        } else {
            alert("Please enter a valid email address");
        }
    };

    return (
        <div className="max-w-6xl mx-auto p-6 mb-15">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Left Section */}
                <div className="md:col-span-2">
                    <h2 className="text-2xl font-semibold text-gray-800">
                        Who's listing this property for rent?
                    </h2>
                    <p className="text-gray-600 mb-6 text-sm">
                        Enter your information, unless you're creating the listing for someone else and they
                        should be the main contact person.
                    </p>

                    {/* Radio Selection */}
                    <div className="mb-6">
                        <label className="block text-gray-700 font-medium mb-2">
                            Listed by <span className="text-red-500">*</span>
                        </label>
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="radio"
                                    name="listedBy"
                                    value="Property owner"
                                    checked={formData.listedBy === "Property owner"}
                                    onChange={handleChange}
                                    className="w-4 h-4"
                                />
                                <span>Property owner</span>
                            </label>

                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="radio"
                                    name="listedBy"
                                    value="Management company or broker"
                                    checked={formData.listedBy === "Management company or broker"}
                                    onChange={handleChange}
                                    className="w-4 h-4"
                                />
                                <span>Management company or broker</span>
                            </label>

                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="radio"
                                    name="listedBy"
                                    value="Tenant"
                                    checked={formData.listedBy === "Tenant"}
                                    onChange={handleChange}
                                    className="w-4 h-4"
                                />
                                <span>Tenant</span>
                            </label>
                        </div>
                    </div>

                    {/* Name Input */}
                    <div className="mb-6">
                        <label className="block text-gray-700 font-medium mb-2">
                            Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            name="contactName"
                            value={formData.contactName || ""}
                            onChange={handleChange}
                            placeholder="Enter full name"
                            className="w-full border border-gray-300 rounded-md p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                    </div>

                    {/* Email Section */}
                    <div className="mb-6">
                        <label className="block text-gray-700 font-medium mb-2">
                            Email <span className="text-red-500">*</span>
                        </label>

                        {!showEmailInput ? (
                            !formData.email ? (
                                <button
                                    onClick={() => setShowEmailInput(true)}
                                    className="border border-gray-400 px-4 py-2 rounded-md hover:bg-gray-100 transition"
                                >
                                    Add email address
                                </button>
                            ) : (
                                <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-md flex justify-between items-center">
                                    <p className="text-green-700 text-sm">
                                        <strong>Email:</strong> {formData.email}
                                    </p>
                                    <button
                                        onClick={() => setShowEmailInput(true)}
                                        className="text-blue-600 text-sm underline"
                                    >
                                        Edit
                                    </button>
                                </div>
                            )
                        ) : (
                            <form onSubmit={handleEmailSubmit} className="space-y-3">
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email || ""}
                                    onChange={handleChange}
                                    placeholder="Enter email address"
                                    className="w-full border border-gray-300 rounded-md p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    required
                                />
                                <div className="flex gap-2">
                                    <button
                                        type="submit"
                                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"
                                    >
                                        Save
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowEmailInput(false);
                                        }}
                                        className="border border-gray-400 px-4 py-2 rounded-md hover:bg-gray-100 transition"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>

                {/* Right Tips Box */}
                <div className="bg-blue-50 border border-blue-200 rounded-md p-4 h-fit">
                    <h3 className="font-semibold text-blue-800 mb-2">
                        Tips for contact information
                    </h3>
                    <ul className="list-disc pl-5 text-sm text-blue-900 space-y-1">
                        <li>We'll deliver renter inquiries to the email you provide here.</li>
                        <li>Other communications from zylowhub will be sent to your account email.</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default WhoseRent;
