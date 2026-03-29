import React, { useContext, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FiHome, FiMapPin, FiLayers, FiShare2, FiDollarSign, FiCalendar, FiUser } from "react-icons/fi";
import { FormContext } from "../../../all-contextApi/FormContext/FormContext";
import PageHead from "../../PageHead";


const RentalSecondPage = () => {
    const { formData, setFormData } = useContext(FormContext);
    const { state } = useLocation();
    const [mapUrl, setMapUrl] = useState("");

    const handlePassData = () => {
        setFormData({ ...formData, state });
    }
    useEffect(() => {
        if (state?.streetAddress || state?.city || state?.state || state?.country) {
            const fullAddress = `${state.streetAddress || ""}, ${state.city || ""}, ${state.state || ""}, ${state.country || ""}`;
            const encodedAddress = encodeURIComponent(fullAddress);

            setMapUrl(
                `https://www.google.com/maps/embed/v1/place?key=AIzaSyCssVqn0VjVEHRmtORKRlXMZq71qaj8tb4&q=${encodedAddress}`
            );
        }
    }, [state]);


    // Format price with commas
    const formatPrice = (price) => {
        return price ? `$${price.toLocaleString()}` : "N/A";
    };

    return (
        <div className="min-h-screen bg-linear-to-r from-blue-50 to-cyan-100 py-8 px-1 md:px-4">
            <PageHead
                title="zylowhub | confirm-location"

            />
            <div className="max-w-6xl mx-auto">
                {/* Header Section */}

                <div className="flex flex-col">
                    {state ? (
                        <div className="space-y-6">
                            {/* Property Details and Map Side by Side */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {/* Left Side - Property Details */}
                                <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200">
                                    {/* Property Image Placeholder */}


                                    {/* Details Grid */}
                                    <div className="p-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {/* Property Type */}
                                            <div className="flex items-center space-x-3 p-4 bg-blue-50 rounded-xl border border-blue-100">
                                                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                                                    <FiHome className="w-6 h-6 text-white" />
                                                </div>
                                                <div>
                                                    <p className="text-sm text-gray-500 font-medium">Property Type</p>
                                                    <p className="text-lg font-semibold text-gray-800">
                                                        {state.propertyType || "Not Specified"}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Shared Room */}
                                            <div className="flex items-center space-x-3 p-4 bg-cyan-50 rounded-xl border border-cyan-100">
                                                <div className="w-12 h-12 bg-cyan-500 rounded-full flex items-center justify-center">
                                                    <FiShare2 className="w-6 h-6 text-white" />
                                                </div>
                                                <div>
                                                    <p className="text-sm text-gray-500 font-medium">Shared Room</p>
                                                    <p className="text-lg font-semibold text-gray-800">
                                                        {state.sharedRoom ? "Yes" : "No"}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Unit Number */}
                                            <div className="flex items-center space-x-3 p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                                                <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center">
                                                    <FiLayers className="w-6 h-6 text-white" />
                                                </div>
                                                <div>
                                                    <p className="text-sm text-gray-500 font-medium">Unit Number</p>
                                                    <p className="text-lg font-semibold text-gray-800">
                                                        {state.unitNumber || "Not Specified"}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Additional details can be added here */}
                                            {state.price && (
                                                <div className="flex items-center space-x-3 p-4 bg-green-50 rounded-xl border border-green-100">
                                                    <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                                                        <FiDollarSign className="w-6 h-6 text-white" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm text-gray-500 font-medium">Monthly Rent</p>
                                                        <p className="text-lg font-semibold text-gray-800">
                                                            {formatPrice(state.price)}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}

                                            {state.bedrooms && (
                                                <div className="flex items-center space-x-3 p-4 bg-purple-50 rounded-xl border border-purple-100">
                                                    <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center">
                                                        <FiUser className="w-6 h-6 text-white" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm text-gray-500 font-medium">Bedrooms</p>
                                                        <p className="text-lg font-semibold text-gray-800">
                                                            {state.bedrooms}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}

                                            {state.availableFrom && (
                                                <div className="flex items-center space-x-3 p-4 bg-orange-50 rounded-xl border border-orange-100">
                                                    <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center">
                                                        <FiCalendar className="w-6 h-6 text-white" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm text-gray-500 font-medium">Available From</p>
                                                        <p className="text-lg font-semibold text-gray-800">
                                                            {new Date(state.availableFrom).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Full Address */}
                                        <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center">
                                                    <FiMapPin className="w-5 h-5 text-white" />
                                                </div>
                                                <div>
                                                    <p className="text-sm text-gray-500 font-medium">Full Address</p>
                                                    <p className="text-lg font-semibold text-gray-800">
                                                        {state.streetAddress}
                                                        {state.unitNumber && `, Unit ${state.unitNumber}`}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        <Link onClick={handlePassData} to={"/get-info-property/create-listing"} className="bg-green-500 mt-10 hover:bg-green-600 text-white font-bold w-full rounded-xl text-lg py-5 transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center space-x-3">

                                            <span>Confirm</span>
                                        </Link>
                                        <Link to={"/rental-manager"} className="bg-red-400 mt-5 hover:bg-red-600 text-black font-bold w-full rounded-xl text-lg py-1 transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center space-x-3">

                                            <span>Edit Property Info</span>
                                        </Link>
                                    </div>
                                </div>

                                {/* Right Side - Google Map Section */}
                                {mapUrl && (
                                    <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200 h-full">
                                        <div className="px-2 py-2 md:p-6 h-full flex flex-col">
                                            <div className="flex items-center space-x-3 mb-4">
                                                <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center">
                                                    <FiMapPin className="w-5 h-5 text-white" />
                                                </div>
                                                <div>
                                                    <h3 className="text-xl font-bold text-gray-800">Location Map</h3>
                                                    <p className="text-gray-600">Property location on Google Maps</p>
                                                </div>
                                            </div>

                                            <div className="rounded-xl overflow-hidden border border-gray-300 shadow-lg flex-1">
                                                <iframe
                                                    title="Google Map"
                                                    src={mapUrl}
                                                    width="100%"
                                                    height="100%"
                                                    style={{ border: 0, minHeight: '400px' }}
                                                    allowFullScreen
                                                    loading="lazy"
                                                    className="rounded-lg"
                                                ></iframe>
                                            </div>


                                        </div>
                                    </div>
                                )}
                            </div>


                        </div>
                    ) : (
                        /* No Data Available State */
                        <div className="bg-white rounded-2xl shadow-2xl p-12 text-center border border-gray-200">
                            <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
                                <FiHome className="w-10 h-10 text-gray-400" />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-700 mb-3">
                                No Property Data Available
                            </h3>
                            <p className="text-gray-600 mb-8 max-w-md mx-auto">
                                It seems like no property information was provided. Please go back and select a property to view its details.
                            </p>
                            <button
                                onClick={() => window.history.back()}
                                className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-3 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 shadow-md"
                            >
                                Go Back
                            </button>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default RentalSecondPage;