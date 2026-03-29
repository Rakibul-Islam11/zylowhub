import { useState } from "react";
import { FaExclamationTriangle, FaPaperPlane, FaUser, FaEnvelope, FaTag, FaFileAlt } from "react-icons/fa";

const ReportIssue = () => {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        issueType: "",
        subject: "",
        description: "",
        urgency: "medium",
        attachments: null
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const issueTypes = [
        "Technical Issue",
        "Bug Report",
        "Feature Request",
        "Account Problem",
        "Payment Issue",
        "Content Problem",
        "Security Concern",
        "Other"
    ];

    const urgencyLevels = [
        { value: "low", label: "Low", color: "bg-green-100 text-green-800" },
        { value: "medium", label: "Medium", color: "bg-yellow-100 text-yellow-800" },
        { value: "high", label: "High", color: "bg-orange-100 text-orange-800" },
        { value: "critical", label: "Critical", color: "bg-red-100 text-red-800" }
    ];

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: files ? files[0] : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        // Simulate API call
        try {
            await new Promise(resolve => setTimeout(resolve, 2000));
            setIsSubmitted(true);
        } catch (error) {
            console.error("Error submitting form:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const resetForm = () => {
        setFormData({
            name: "",
            email: "",
            issueType: "",
            subject: "",
            description: "",
            urgency: "medium",
            attachments: null
        });
        setIsSubmitted(false);
    };

    if (isSubmitted) {
        return (
            <div className="min-h-screen bg-linear-to-r from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-2xl mx-auto">
                    <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
                        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <svg className="w-10 h-10 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Report Submitted Successfully!</h2>
                        <p className="text-gray-600 mb-6 text-lg">
                            Thank you for reporting the issue. Our team has received your report and will review it shortly.
                            We'll get back to you within 24-48 hours.
                        </p>
                        <div className="bg-blue-50 rounded-lg p-4 mb-6">
                            <p className="text-blue-800 text-sm">
                                <strong>Reference ID:</strong> #{Math.random().toString(36).substr(2, 9).toUpperCase()}
                            </p>
                        </div>
                        <button
                            onClick={resetForm}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-300 transform hover:scale-105"
                        >
                            Report Another Issue
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-linear-to-r from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center mb-12">
                    <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <FaExclamationTriangle className="text-3xl text-blue-600" />
                    </div>
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">Report an Issue</h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Found a problem? Let us know! We're here to help and improve your experience.
                    </p>
                </div>

                {/* Form Container */}
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                    <div className="md:flex">
                        {/* Left Side - Form */}
                        <div className="md:w-2/3 p-8">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Name and Email Row */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                                            <FaUser className="inline mr-2 text-gray-400" />
                                            Full Name *
                                        </label>
                                        <input
                                            type="text"
                                            id="name"
                                            name="name"
                                            required
                                            value={formData.name}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300"
                                            placeholder="Enter your full name"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                                            <FaEnvelope className="inline mr-2 text-gray-400" />
                                            Email Address *
                                        </label>
                                        <input
                                            type="email"
                                            id="email"
                                            name="email"
                                            required
                                            value={formData.email}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300"
                                            placeholder="Enter your email"
                                        />
                                    </div>
                                </div>

                                {/* Issue Type and Urgency Row */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label htmlFor="issueType" className="block text-sm font-medium text-gray-700 mb-2">
                                            <FaTag className="inline mr-2 text-gray-400" />
                                            Issue Type *
                                        </label>
                                        <select
                                            id="issueType"
                                            name="issueType"
                                            required
                                            value={formData.issueType}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300"
                                        >
                                            <option value="">Select issue type</option>
                                            {issueTypes.map((type) => (
                                                <option key={type} value={type}>
                                                    {type}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Urgency Level *
                                        </label>
                                        <div className="grid grid-cols-2 gap-2">
                                            {urgencyLevels.map((level) => (
                                                <label
                                                    key={level.value}
                                                    className={`flex items-center justify-center p-3 border rounded-lg cursor-pointer transition-all duration-300 ${formData.urgency === level.value
                                                        ? `${level.color} border-transparent`
                                                        : "border-gray-300 hover:border-gray-400"
                                                        }`}
                                                >
                                                    <input
                                                        type="radio"
                                                        name="urgency"
                                                        value={level.value}
                                                        checked={formData.urgency === level.value}
                                                        onChange={handleChange}
                                                        className="sr-only"
                                                    />
                                                    <span className="text-sm font-medium">{level.label}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Subject */}
                                <div>
                                    <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
                                        Subject *
                                    </label>
                                    <input
                                        type="text"
                                        id="subject"
                                        name="subject"
                                        required
                                        value={formData.subject}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300"
                                        placeholder="Brief description of the issue"
                                    />
                                </div>

                                {/* Description */}
                                <div>
                                    <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                                        <FaFileAlt className="inline mr-2 text-gray-400" />
                                        Detailed Description *
                                    </label>
                                    <textarea
                                        id="description"
                                        name="description"
                                        required
                                        rows={6}
                                        value={formData.description}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 resize-none"
                                        placeholder="Please provide detailed information about the issue you're experiencing. Include steps to reproduce, error messages, and any other relevant details."
                                    />
                                </div>

                                {/* File Attachment */}
                                <div>
                                    <label htmlFor="attachments" className="block text-sm font-medium text-gray-700 mb-2">
                                        Attachments (Optional)
                                    </label>
                                    <div className="flex items-center justify-center w-full">
                                        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-all duration-300">
                                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                <svg className="w-8 h-8 mb-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                                </svg>
                                                <p className="mb-2 text-sm text-gray-500">
                                                    <span className="font-semibold">Click to upload</span> or drag and drop
                                                </p>
                                                <p className="text-xs text-gray-500">PNG, JPG, PDF (MAX. 10MB)</p>
                                            </div>
                                            <input
                                                id="attachments"
                                                name="attachments"
                                                type="file"
                                                className="hidden"
                                                onChange={handleChange}
                                                accept=".png,.jpg,.jpeg,.pdf,.doc,.docx"
                                            />
                                        </label>
                                    </div>
                                    {formData.attachments && (
                                        <p className="mt-2 text-sm text-green-600">
                                            File selected: {formData.attachments.name}
                                        </p>
                                    )}
                                </div>

                                {/* Submit Button */}
                                <div className="pt-4">
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-4 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:scale-100 flex items-center justify-center"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                                                Submitting...
                                            </>
                                        ) : (
                                            <>
                                                <FaPaperPlane className="mr-3" />
                                                Submit Report
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>

                        {/* Right Side - Info */}
                        <div className="md:w-1/3 bg-blue-50 p-8">
                            <div className="sticky top-8">
                                <h3 className="text-xl font-semibold text-gray-900 mb-4">Before Submitting</h3>

                                <div className="space-y-4">
                                    <div className="flex items-start">
                                        <div className="shrink-0">
                                            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                                                <span className="text-blue-600 text-sm font-bold">1</span>
                                            </div>
                                        </div>
                                        <div className="ml-3">
                                            <p className="text-sm text-gray-700">
                                                <strong>Be specific</strong> about the issue you're experiencing
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start">
                                        <div className="shrink-0">
                                            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                                                <span className="text-blue-600 text-sm font-bold">2</span>
                                            </div>
                                        </div>
                                        <div className="ml-3">
                                            <p className="text-sm text-gray-700">
                                                <strong>Include steps</strong> to reproduce the problem
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start">
                                        <div className="shrink-0">
                                            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                                                <span className="text-blue-600 text-sm font-bold">3</span>
                                            </div>
                                        </div>
                                        <div className="ml-3">
                                            <p className="text-sm text-gray-700">
                                                <strong>Add screenshots</strong> if possible
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start">
                                        <div className="shrink-0">
                                            <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                                                <span className="text-blue-600 text-sm font-bold">4</span>
                                            </div>
                                        </div>
                                        <div className="ml-3">
                                            <p className="text-sm text-gray-700">
                                                <strong>Check existing</strong> reports before submitting
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-8 p-4 bg-white rounded-lg border border-blue-200">
                                    <h4 className="font-semibold text-gray-900 mb-2">Response Time</h4>
                                    <p className="text-sm text-gray-600">
                                        We typically respond within <strong>24-48 hours</strong> for urgent issues and within <strong>3-5 business days</strong> for other reports.
                                    </p>
                                </div>

                                <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                                    <h4 className="font-semibold text-yellow-800 mb-2">Emergency Contact</h4>
                                    <p className="text-sm text-yellow-700">
                                        For critical security issues, please email us directly at <strong>security@yourapp.com</strong>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReportIssue;