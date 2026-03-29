import React from "react";
import PageHead from "../PageHead";
import { FaSearch, FaMapMarkerAlt, FaPlus, FaRocket, FaComments, FaTrophy, FaGlobe, FaCheckCircle, FaArrowRight } from "react-icons/fa";

const PremiumMarketplace = () => {
    const listings = [
        {
            title: "Job",
            price: "$100",
            button: "Activate",
            icon: "💼",
            color: "from-blue-500 to-blue-600",
            textColor: "text-blue-600",
            bgColor: "bg-blue-50"
        },
        {
            title: "Finance Loan",
            price: "$100",
            button: "Activate",
            icon: "🏦",
            color: "from-green-500 to-green-600",
            textColor: "text-green-600",
            bgColor: "bg-green-50"
        },
        {
            title: "Tickets",
            price: "$100",
            button: "Activate",
            icon: "🎟️",
            color: "from-purple-500 to-purple-600",
            textColor: "text-purple-600",
            bgColor: "bg-purple-50"
        },
        {
            title: "For Sale Dot",
            price: "$350",
            button: "Activate",
            icon: "🏷️",
            color: "from-orange-500 to-orange-600",
            textColor: "text-orange-600",
            bgColor: "bg-orange-50"
        },
    ];

    const features = [
        {
            title: "Boost Visibility",
            description: "Increase prominence on user searches & USA map.",
            icon: <FaRocket className="text-blue-500" />,
            color: "border-blue-200 bg-blue-50"
        },
        {
            title: "Extra Response",
            description: "Increase contact and leads flow.",
            icon: <FaComments className="text-green-500" />,
            color: "border-green-200 bg-green-50"
        },
        {
            title: "Top Position",
            description: "Stay at the top on job visitors' list of jobs.",
            icon: <FaTrophy className="text-yellow-500" />,
            color: "border-yellow-200 bg-yellow-50"
        },
        {
            title: "Global Reach",
            description: "Premium content penetrates more competitive global audience.",
            icon: <FaGlobe className="text-purple-500" />,
            color: "border-purple-200 bg-purple-50"
        },
    ];

    return (
        <div className="min-h-screen bg-linear-to-r from-blue-50 via-white to-blue-50 text-gray-800">
            <PageHead title="zylowhub | Premium" />

            {/* Header Section */}
            <div className="relative overflow-hidden bg-linear-to-r from-blue-600 to-blue-800 text-white py-8 sm:py-12 px-4">
                <div className="absolute top-0 right-0 w-32 h-32 sm:w-48 sm:h-48 bg-blue-500 rounded-full -translate-y-1/2 translate-x-1/2 opacity-20"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 sm:w-32 sm:h-32 bg-blue-400 rounded-full translate-y-1/2 -translate-x-1/2 opacity-20"></div>

                <div className="relative max-w-6xl mx-auto text-center">
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">
                        Premium Marketplace Options
                    </h1>
                    <p className="text-sm sm:text-base md:text-lg opacity-90 max-w-2xl mx-auto mb-4 sm:mb-6">
                        Boost your business with premium features
                    </p>

                    {/* Mobile Badges */}
                    <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-4">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-white/20 backdrop-blur-sm">
                            <FaCheckCircle className="mr-1 text-green-300" />
                            Boost Visibility
                        </span>
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-white/20 backdrop-blur-sm">
                            <FaCheckCircle className="mr-1 text-green-300" />
                            Top Position
                        </span>
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-white/20 backdrop-blur-sm">
                            <FaCheckCircle className="mr-1 text-green-300" />
                            Extra Leads
                        </span>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-6 sm:py-8 md:py-10">
                {/* Search & Filter Section */}
                <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg border border-gray-100 p-4 sm:p-6 mb-6 sm:mb-8 md:mb-10">
                    <div className="mb-4 sm:mb-6">
                        <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-2 flex items-center">
                            <FaSearch className="mr-2 text-blue-500" />
                            Find Premium Listings
                        </h2>
                        <p className="text-gray-600 text-sm">
                            Search and activate premium features for your business
                        </p>
                    </div>

                    <div className="space-y-3 sm:space-y-0 sm:flex sm:gap-3">
                        <div className="flex-1 space-y-3 sm:space-y-0 sm:flex sm:gap-3">
                            <div className="relative flex-1">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <FaSearch className="text-gray-400" />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Keyword or title"
                                    className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm sm:text-base"
                                />
                            </div>

                            <div className="relative flex-1">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <FaMapMarkerAlt className="text-gray-400" />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Location"
                                    className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm sm:text-base"
                                />
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                            <button className="bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-4 sm:px-6 py-3 rounded-lg font-medium transition-all duration-200 hover:-translate-y-0.5 shadow hover:shadow-lg flex items-center justify-center text-sm sm:text-base">
                                <FaSearch className="mr-2" />
                                <span>Explore Listings</span>
                            </button>
                            <button className="bg-linear-to-r from-gray-700 to-gray-800 hover:from-gray-800 hover:to-gray-900 text-white px-4 sm:px-6 py-3 rounded-lg font-medium transition-all duration-200 hover:-translate-y-0.5 shadow hover:shadow-lg flex items-center justify-center text-sm sm:text-base">
                                <FaPlus className="mr-2" />
                                <span>Post Now</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Premium Listings Section */}
                <div className="mb-8 sm:mb-12">
                    <div className="flex items-center justify-between mb-4 sm:mb-6">
                        <div>
                            <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Premium Features</h2>
                            <p className="text-gray-600 text-sm sm:text-base mt-1">
                                Activate premium options to boost your business
                            </p>
                        </div>
                        <div className="hidden sm:block">
                            <span className="text-sm text-gray-500">
                                {listings.length} premium options available
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                        {listings.map((item, index) => (
                            <div
                                key={index}
                                className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group"
                            >
                                {/* Header */}
                                <div className={`p-5 sm:p-6 text-white bg-linear-to-r ${item.color}`}>
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-3xl sm:text-4xl">{item.icon}</span>
                                        <span className="text-xs font-medium bg-white/20 px-2 py-1 rounded-full">
                                            PREMIUM
                                        </span>
                                    </div>
                                    <h3 className="text-lg sm:text-xl font-bold">{item.title}</h3>
                                </div>

                                {/* Content */}
                                <div className="p-4 sm:p-6">
                                    <div className="mb-4">
                                        <div className="flex items-baseline">
                                            <span className="text-2xl sm:text-3xl font-bold text-gray-900">{item.price}</span>
                                            <span className="text-gray-500 ml-1 text-sm">/feature</span>
                                        </div>
                                        <p className="text-gray-600 text-sm mt-2">
                                            Boost your {item.title.toLowerCase()} listings with premium visibility
                                        </p>
                                    </div>

                                    <div className="space-y-3 mb-5">
                                        <div className="flex items-center text-sm">
                                            <FaCheckCircle className={`mr-2 ${item.textColor}`} />
                                            <span>Top position in search</span>
                                        </div>
                                        <div className="flex items-center text-sm">
                                            <FaCheckCircle className={`mr-2 ${item.textColor}`} />
                                            <span>Increased visibility</span>
                                        </div>
                                        <div className="flex items-center text-sm">
                                            <FaCheckCircle className={`mr-2 ${item.textColor}`} />
                                            <span>Priority support</span>
                                        </div>
                                    </div>

                                    <button className={`w-full bg-linear-to-r ${item.color} hover:opacity-90 text-white font-medium py-3 px-4 rounded-lg transition-all duration-200 hover:-translate-y-0.5 shadow hover:shadow-lg flex items-center justify-center text-sm sm:text-base`}>
                                        {item.button}
                                        <FaArrowRight className="ml-2" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Services Section */}
                <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg border border-gray-100 p-5 sm:p-8">
                    <div className="text-center mb-6 sm:mb-8">
                        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 mb-3">
                            All Premium Services Included
                        </h2>
                        <p className="text-gray-600 text-sm sm:text-base max-w-2xl mx-auto">
                            Get access to all premium features with one activation
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
                        {features.map((feature, index) => (
                            <div
                                key={index}
                                className={`p-4 sm:p-5 rounded-xl border ${feature.color} hover:shadow-md transition-all duration-200`}
                            >
                                <div className="flex items-start space-x-3 sm:space-x-4">
                                    <div className="shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-white border flex items-center justify-center text-lg sm:text-xl">
                                        {feature.icon}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-800 text-base sm:text-lg mb-1">
                                            {feature.title}
                                        </h3>
                                        <p className="text-gray-600 text-sm sm:text-base">
                                            {feature.description}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="text-center">
                        <button className="bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-lg font-semibold transition-all duration-200 hover:-translate-y-0.5 shadow-lg hover:shadow-xl text-sm sm:text-base inline-flex items-center">
                            Get Started with Premium
                            <FaArrowRight className="ml-2" />
                        </button>
                        <p className="text-gray-500 text-xs sm:text-sm mt-3">
                            No hidden fees. Cancel anytime.
                        </p>
                    </div>
                </div>

                {/* Info Section */}
                <div className="mt-8 sm:mt-10 bg-linear-to-r from-blue-50 to-indigo-50 rounded-xl p-5 sm:p-6 border border-blue-100">
                    <div className="flex flex-col sm:flex-row items-center">
                        <div className="flex-1 mb-4 sm:mb-0 sm:mr-6">
                            <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-2">
                                Why Choose Premium?
                            </h3>
                            <p className="text-gray-600 text-sm sm:text-base">
                                Premium features help your business stand out, get more leads, and grow faster.
                                Join thousands of successful businesses using zylowhub Premium.
                            </p>
                        </div>
                        <div className="flex space-x-4">
                            <div className="text-center">
                                <div className="text-2xl sm:text-3xl font-bold text-blue-600">24/7</div>
                                <div className="text-xs sm:text-sm text-gray-600">Support</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl sm:text-3xl font-bold text-blue-600">30-day</div>
                                <div className="text-xs sm:text-sm text-gray-600">Trial</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl sm:text-3xl font-bold text-blue-600">99%</div>
                                <div className="text-xs sm:text-sm text-gray-600">Satisfaction</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-8 sm:py-10 px-4 mt-10">
                <div className="max-w-6xl mx-auto">
                    <div className="flex flex-col sm:flex-row justify-between items-center mb-6 sm:mb-8">
                        <div className="mb-4 sm:mb-0">
                            <h3 className="text-xl font-bold mb-2">zylowhub Premium</h3>
                            <p className="text-gray-400 text-sm">Boost your business with premium features</p>
                        </div>
                        <div className="flex space-x-4">
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">
                                About Us
                            </a>
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">
                                Contact
                            </a>
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">
                                Terms
                            </a>
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">
                                Privacy
                            </a>
                        </div>
                    </div>

                    <div className="border-t border-gray-800 pt-6 text-center">
                        <p className="text-gray-400 text-sm">
                            © {new Date().getFullYear()} zylowhub Premium Marketplace. All rights reserved.
                        </p>
                        <p className="text-gray-500 text-xs mt-2">
                            Premium features require activation. Prices may vary by region.
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default PremiumMarketplace;