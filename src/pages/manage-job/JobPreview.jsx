import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { authContext } from '../../all-contextApi/auth-context/AuthProviderFirebase';
import PageHead from '../PageHead';

const JobPreview = () => {
    const { userProfile } = useContext(authContext);
    const navigate = useNavigate();
    const [formData, setFormData] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const savedData = localStorage.getItem('jobFormData');
        if (savedData) {
            setFormData(JSON.parse(savedData));
        } else {
            navigate('/post-job');
        }
    }, [navigate]);

    // Success Toast
    const showSuccessToast = (message) => {
        Swal.fire({
            title: 'Success!',
            text: message,
            icon: 'success',
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
        });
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

    // Function to update jobPremiumTicket to false
    const updateJobPremiumTicket = async () => {
        try {
            if (!userProfile?.firebaseUid) {
                console.log('❌ No firebaseUid found in userProfile');
                return false;
            }

            const response = await fetch('https://zilloway-server-with-ver.vercel.app/api/post-job-post/update-job-premium-ticket', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({
                    firebaseUid: userProfile.firebaseUid
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();

            if (result.success) {
                console.log('✅ Job premium ticket updated to false');
                return true;
            } else {
                console.log('❌ Failed to update job premium ticket:', result.message);
                return false;
            }
        } catch (error) {
            console.error('Error updating job premium ticket:', error);
            return false;
        }
    };

    const handleConfirmSubmit = async () => {
        const confirmation = await Swal.fire({
            title: 'Confirm Job Post?',
            text: "This job will be published and visible to all candidates.",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#10B981',
            cancelButtonColor: '#6B7280',
            confirmButtonText: 'Yes, Post Job!',
            cancelButtonText: 'Cancel',
            reverseButtons: true,
        });

        if (confirmation.isConfirmed) {
            setLoading(true);
            try {
                const response = await fetch('https://zilloway-server-with-ver.vercel.app/api/post-job-post/post-job', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    credentials: 'include',
                    body: JSON.stringify(formData)
                });

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const result = await response.json();

                if (result.success) {
                    const ticketUpdated = await updateJobPremiumTicket();

                    let successMessage = "Your job post has been uploaded successfully. And now it is under review. It may take up to 4 hours.";
                    if (ticketUpdated) {
                        successMessage += " Your job premium ticket has been used.";
                    }

                    // Get location string for display
                    const locationStr = formData.city?.name
                        ? `${formData.city.name}${formData.state?.name ? `, ${formData.state.name}` : ''}${formData.country?.name ? `, ${formData.country.name}` : ''}`
                        : formData.streetAddress || 'Not specified';

                    await Swal.fire({
                        title: "🎉 Success!",
                        html: `
                            <div class="text-left">
                                <p class="mb-3">${successMessage}</p>
                                <div class="bg-green-50 border border-green-200 rounded-lg p-3">
                                    <h4 class="font-semibold text-green-800 mb-2">Job Details:</h4>
                                    <div class="space-y-1 text-sm text-green-700">
                                        <div class="flex justify-between">
                                            <span>Job Title:</span>
                                            <span class="font-semibold">${formData.jobTitle}</span>
                                        </div>
                                        <div class="flex justify-between">
                                            <span>Category:</span>
                                            <span class="font-semibold">${formData.category?.name || formData.category}</span>
                                        </div>
                                        ${formData.subcategory ? `
                                        <div class="flex justify-between">
                                            <span>Subcategory:</span>
                                            <span class="font-semibold">${formData.subcategory}</span>
                                        </div>
                                        ` : ''}
                                        <div class="flex justify-between">
                                            <span>Location:</span>
                                            <span class="font-semibold">${locationStr}</span>
                                        </div>
                                        <div class="flex justify-between">
                                            <span>Salary Range:</span>
                                            <span class="font-semibold">$${formData.minSalary} - $${formData.maxSalary}</span>
                                        </div>
                                        <div class="flex justify-between">
                                            <span>Status:</span>
                                            <span class="font-semibold">Under Review</span>
                                        </div>
                                        ${ticketUpdated ? `
                                        <div class="flex justify-between">
                                            <span>Premium Ticket:</span>
                                            <span class="font-semibold">Used</span>
                                        </div>
                                        ` : ''}
                                    </div>
                                </div>
                                <p class="text-sm text-gray-600 mt-3">Redirecting to job details page...</p>
                            </div>
                        `,
                        icon: "success",
                        confirmButtonText: "View Job Post",
                        confirmButtonColor: "#10B981",
                    });

                    localStorage.removeItem('jobFormData');
                    if (result.data?._id) {
                        navigate(`/job-post/${result.data._id}`);
                    } else {
                        navigate('/jobs');
                    }

                } else {
                    showErrorToast(result.message || 'Failed to post job.');
                }
            } catch (error) {
                console.error('Error:', error);
                showErrorToast('Network error. Please try again.');
            } finally {
                setLoading(false);
            }
        }
    };

    const handleEdit = () => {
        setIsEditing(true);
    };

    const handleSaveEdit = () => {
        localStorage.setItem('jobFormData', JSON.stringify(formData));
        setIsEditing(false);
        showSuccessToast('Changes saved successfully!');
    };

    const handleCancelEdit = () => {
        const savedData = localStorage.getItem('jobFormData');
        if (savedData) {
            setFormData(JSON.parse(savedData));
        }
        setIsEditing(false);
    };

    const handleBack = () => {
        navigate('/post-job');
    };

    if (!formData) {
        return (
            <div className="min-h-screen bg-gradient-to-r from-blue-50 to-indigo-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    // Get location string for display
    const getLocationDisplay = () => {
        const parts = [];
        if (formData.streetAddress) parts.push(formData.streetAddress);
        if (formData.city?.name) parts.push(formData.city.name);
        if (formData.state?.name) parts.push(formData.state.name);
        if (formData.country?.name) parts.push(formData.country.name);
        if (formData.zipCode) parts.push(formData.zipCode);

        return parts.length > 0 ? parts.join(', ') : 'Not specified';
    };

    return (
        <div className="min-h-screen bg-gradient-to-r from-blue-50 to-indigo-100 py-8 px-4 sm:px-6 lg:px-8">
            <PageHead title="zylowhub | Confirm Job Preview" />
            <div className="max-w-4xl mx-auto">
                {/* Progress Indicator */}
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-blue-600">Preview & Confirm</span>
                        <span className="text-sm text-gray-500">Step 2 of 2</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-green-600 h-2 rounded-full w-full"></div>
                    </div>
                </div>

                <div className="bg-white shadow-2xl rounded-xl overflow-hidden border border-gray-100">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-green-600 to-emerald-700 px-6 py-5">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <div className="bg-white bg-opacity-20 p-2 rounded-lg">
                                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <div>
                                    <h1 className="text-2xl font-bold text-white">Job Preview</h1>
                                    <p className="text-green-100 mt-1 text-sm">Review your job posting before publishing</p>
                                </div>
                            </div>
                            {!isEditing && (
                                <button
                                    onClick={handleEdit}
                                    className="flex items-center space-x-2 bg-white text-green-700 px-4 py-2 rounded-lg hover:bg-green-50 transition-colors"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                    </svg>
                                    <span>Edit</span>
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Preview Content */}
                    <div className="p-6 space-y-6">
                        {/* Job Title */}
                        <div>
                            <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                Job Title
                            </label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    value={formData.jobTitle}
                                    onChange={(e) => setFormData(prev => ({ ...prev, jobTitle: e.target.value }))}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                                />
                            ) : (
                                <p className="text-lg font-medium text-gray-800 bg-gray-50 p-3 rounded-lg">{formData.jobTitle}</p>
                            )}
                        </div>

                        {/* Category Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l5 5a2 2 0 01.586 1.414V19a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2z" />
                                    </svg>
                                    Category
                                </label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        value={formData.category?.name || formData.category}
                                        onChange={(e) => setFormData(prev => ({
                                            ...prev,
                                            category: { ...prev.category, name: e.target.value }
                                        }))}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                                    />
                                ) : (
                                    <p className="text-gray-800 bg-gray-50 p-3 rounded-lg">
                                        {formData.category?.name || formData.category}
                                        {formData.subcategory && ` > ${formData.subcategory}`}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Location Info */}
                        <div>
                            <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                </svg>
                                Location
                            </label>
                            {isEditing ? (
                                <div className="space-y-3">
                                    <input
                                        type="text"
                                        value={formData.streetAddress}
                                        onChange={(e) => setFormData(prev => ({ ...prev, streetAddress: e.target.value }))}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                                        placeholder="Street Address"
                                    />
                                    <div className="grid grid-cols-2 gap-3">
                                        <input
                                            type="text"
                                            value={formData.city?.name || ''}
                                            onChange={(e) => setFormData(prev => ({
                                                ...prev,
                                                city: { ...prev.city, name: e.target.value }
                                            }))}
                                            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                                            placeholder="City"
                                        />
                                        <input
                                            type="text"
                                            value={formData.state?.name || ''}
                                            onChange={(e) => setFormData(prev => ({
                                                ...prev,
                                                state: { ...prev.state, name: e.target.value }
                                            }))}
                                            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                                            placeholder="State"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <input
                                            type="text"
                                            value={formData.country?.name || ''}
                                            onChange={(e) => setFormData(prev => ({
                                                ...prev,
                                                country: { ...prev.country, name: e.target.value }
                                            }))}
                                            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                                            placeholder="Country"
                                        />
                                        <input
                                            type="text"
                                            value={formData.zipCode}
                                            onChange={(e) => setFormData(prev => ({ ...prev, zipCode: e.target.value }))}
                                            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                                            placeholder="Zip Code"
                                        />
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-gray-50 p-3 rounded-lg">
                                    <p className="text-gray-800 whitespace-pre-line">
                                        {getLocationDisplay()}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Job Description */}
                        <div>
                            <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
                                </svg>
                                Job Description
                            </label>
                            {isEditing ? (
                                <textarea
                                    value={formData.jobDescription}
                                    onChange={(e) => setFormData(prev => ({ ...prev, jobDescription: e.target.value }))}
                                    rows={5}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white resize-vertical"
                                />
                            ) : (
                                <p className="text-gray-700 bg-gray-50 p-3 rounded-lg whitespace-pre-wrap">{formData.jobDescription}</p>
                            )}
                        </div>

                        {/* Job Requirements */}
                        <div>
                            <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Job Requirements
                            </label>
                            {isEditing ? (
                                <textarea
                                    value={formData.jobRequirements}
                                    onChange={(e) => setFormData(prev => ({ ...prev, jobRequirements: e.target.value }))}
                                    rows={4}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white resize-vertical"
                                />
                            ) : (
                                <div className="bg-gray-50 p-3 rounded-lg">
                                    {Array.isArray(formData.jobRequirements) ? (
                                        <ul className="list-disc list-inside space-y-1">
                                            {formData.jobRequirements.map((req, index) => (
                                                <li key={index} className="text-gray-700">{req}</li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="text-gray-700 whitespace-pre-wrap">{formData.jobRequirements}</p>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Salary Range */}
                        <div>
                            <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                                </svg>
                                Salary Range
                            </label>
                            {isEditing ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <input
                                            type="number"
                                            value={formData.minSalary}
                                            onChange={(e) => setFormData(prev => ({ ...prev, minSalary: e.target.value }))}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                                            placeholder="Min Salary"
                                        />
                                    </div>
                                    <div>
                                        <input
                                            type="number"
                                            value={formData.maxSalary}
                                            onChange={(e) => setFormData(prev => ({ ...prev, maxSalary: e.target.value }))}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                                            placeholder="Max Salary"
                                        />
                                    </div>
                                </div>
                            ) : (
                                <p className="text-lg font-medium text-gray-800 bg-gray-50 p-3 rounded-lg">
                                    ${formData.minSalary} - ${formData.maxSalary} {formData.currency}
                                </p>
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-200">
                            {isEditing ? (
                                <>
                                    <button
                                        onClick={handleSaveEdit}
                                        className="flex-1 py-4 px-6 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                        <span>Save Changes</span>
                                    </button>
                                    <button
                                        onClick={handleCancelEdit}
                                        className="flex-1 py-4 px-6 bg-gray-500 text-white rounded-lg font-semibold hover:bg-gray-600 transition-colors flex items-center justify-center space-x-2"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                        <span>Cancel</span>
                                    </button>
                                </>
                            ) : (
                                <>
                                    <button
                                        onClick={handleBack}
                                        className="flex-1 py-4 px-6 bg-gray-500 text-white rounded-lg font-semibold hover:bg-gray-600 transition-colors flex items-center justify-center space-x-2"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                        </svg>
                                        <span>Back to Edit</span>
                                    </button>
                                    <button
                                        onClick={handleConfirmSubmit}
                                        disabled={loading}
                                        className="flex-1 py-4 px-6 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
                                    >
                                        {loading ? (
                                            <>
                                                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                <span>Posting...</span>
                                            </>
                                        ) : (
                                            <>
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                </svg>
                                                <span>Confirm & Post Job</span>
                                            </>
                                        )}
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default JobPreview;