import { useContext, useState } from "react";
import { FormContext } from "../../../../all-contextApi/FormContext/FormContext";

const RentDetails = () => {
    const { formData, setFormData } = useContext(FormContext);

    // Special offer modal state
    const [showOfferPopup, setShowOfferPopup] = useState(false);

    // Handle input changes and save to context instantly
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Save special offer
    const handleSaveOffer = () => {
        setShowOfferPopup(false);
    };

    // Cancel special offer
    const handleCancelOffer = () => {
        setFormData((prev) => ({
            ...prev,
            offerStartDate: "",
            offerEndDate: "",
            offerDescription: "",
        }));
        setShowOfferPopup(false);
    };

    // Delete special offer
    const handleDeleteOffer = () => {
        setFormData((prev) => ({
            ...prev,
            offerStartDate: "",
            offerEndDate: "",
            offerDescription: "",
        }));
    };

    // Edit special offer
    const handleEditOffer = () => {
        setShowOfferPopup(true);
    };

    // Check if there's an active offer
    const hasActiveOffer = formData.offerDescription && formData.offerStartDate && formData.offerEndDate;

    // Format date for display
    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    return (
        <>
            <div className="max-w-2xl mx-auto md:p-6 mb-10">
                {/* Header Section */}
                <div className="mb-4 md:mb-8">
                    <h1 className="text-xl md:text-3xl font-bold text-gray-900 mb-0 md:mb-4">
                        Rent details
                    </h1>
                    <p className="text-md text-gray-700">
                        Set your monthly rent price and security deposit amount.
                    </p>
                </div>

                {/* Info */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
                    <p className="text-blue-800 text-sm">
                        A security deposit isn't required, but you can choose to collect one.
                    </p>
                </div>

                {/* Rent Form */}
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                    {/* Monthly Rent */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Monthly rent *
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <span className="text-gray-500 sm:text-sm">$</span>
                            </div>
                            <input
                                type="number"
                                name="monthlyRent"
                                value={formData.monthlyRent || ""}
                                onChange={handleInputChange}
                                placeholder="0"
                                className="block w-full pl-7 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                            />
                            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                <span className="text-gray-500 sm:text-sm">/month</span>
                            </div>
                        </div>
                    </div>

                    {/* Security Deposit */}
                    <div className="mb-8">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Security deposit
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <span className="text-gray-500 sm:text-sm">$</span>
                            </div>
                            <input
                                type="number"
                                name="securityDeposit"
                                value={formData.securityDeposit || ""}
                                onChange={handleInputChange}
                                placeholder="0"
                                className="block w-full pl-7 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                            />
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                            Optional security deposit amount
                        </p>
                    </div>

                    {/* Special Offer Section */}
                    <div className="border-t border-gray-200 pt-6">
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                            Do you want to promote a special offer? 😊
                        </h3>
                        <p className="text-sm text-gray-600 mb-4">
                            Attract more renters with limited-time promotions.
                        </p>

                        {/* Special Offer Preview */}
                        {hasActiveOffer ? (
                            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                                <div className="flex justify-between items-start mb-3">
                                    <h4 className="font-semibold text-green-800 text-lg">🎯 Active Special Offer</h4>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={handleEditOffer}
                                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={handleDeleteOffer}
                                            className="text-red-600 hover:text-red-800 text-sm font-medium"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Duration:</span>
                                        <span className="font-medium">
                                            {formatDate(formData.offerStartDate)} - {formatDate(formData.offerEndDate)}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-gray-600 block mb-1">Description:</span>
                                        <p className="text-gray-800 bg-white p-3 rounded border border-green-100">
                                            {formData.offerDescription}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <button
                                onClick={() => setShowOfferPopup(true)}
                                className="w-full py-3 px-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:text-blue-500 transition flex items-center justify-center gap-2"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                                Add special offer
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Special Offer Popup */}
            {showOfferPopup && (
                <div className="fixed inset-0  flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg shadow-lg max-w-md w-full">
                        <div className="p-6 border-b">
                            <h2 className="text-xl font-bold">
                                {hasActiveOffer ? "Edit Special Offer" : "Add Special Offer"}
                            </h2>
                            <p className="text-gray-600 text-sm mt-1">
                                Share details of the deal or discount you'd like to display to renters.
                            </p>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Offer start date *
                                </label>
                                <input
                                    type="date"
                                    name="offerStartDate"
                                    value={formData.offerStartDate || ""}
                                    onChange={handleInputChange}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Offer end date *
                                </label>
                                <input
                                    type="date"
                                    name="offerEndDate"
                                    value={formData.offerEndDate || ""}
                                    onChange={handleInputChange}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Description *
                                </label>
                                <textarea
                                    name="offerDescription"
                                    value={formData.offerDescription || ""}
                                    onChange={handleInputChange}
                                    rows="4"
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                                    placeholder="Example: Get $500 off your first month's rent when you sign by October 15..."
                                ></textarea>
                                <p className="text-xs text-gray-500 mt-1">
                                    {formData.offerDescription?.length || 0}/255 characters
                                </p>
                            </div>
                        </div>
                        <div className="p-6 flex justify-end gap-3 border-t">
                            <button
                                onClick={handleCancelOffer}
                                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveOffer}
                                disabled={!formData.offerStartDate || !formData.offerEndDate || !formData.offerDescription}
                                className={`px-4 py-2 rounded-lg transition-colors ${!formData.offerStartDate || !formData.offerEndDate || !formData.offerDescription
                                        ? "bg-gray-400 cursor-not-allowed text-white"
                                        : "bg-blue-600 hover:bg-blue-700 text-white"
                                    }`}
                            >
                                {hasActiveOffer ? "Update Offer" : "Save Offer"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default RentDetails;