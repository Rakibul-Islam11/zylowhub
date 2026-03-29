const features = [
    {
        icon: "🔒",
        color: "from-indigo-500 to-blue-500",
        title: "Secure Transactions",
        desc: "End-to-end encryption and fraud protection for all your transactions.",
        performance: "99.9% Security Rate",
    },
    {
        icon: "⚡",
        color: "from-orange-400 to-yellow-500",
        title: "Lightning Fast",
        desc: "Instant loading and real-time updates for seamless browsing.",
        performance: "< 1s Load Time",
    },
    {
        icon: "👥",
        color: "from-green-500 to-emerald-600",
        title: "Verified Community",
        desc: "All members undergo strict verification for trust and safety.",
        performance: "10K+ Verified Users",
    },
    {
        icon: "🌍",
        color: "from-purple-500 to-pink-500",
        title: "Global Reach",
        desc: "Connect with buyers and sellers from around the world.",
        performance: "150+ Countries",
    },
    {
        icon: "🛡️",
        color: "from-blue-500 to-indigo-500",
        title: "Privacy First",
        desc: "Your data is protected with enterprise-grade security.",
        performance: "GDPR Compliant",
    },
    {
        icon: "🎧",
        color: "from-pink-500 to-red-500",
        title: "24/7 Support",
        desc: "Round-the-clock customer support for all your needs.",
        performance: "Avg 2min Response",
    },
    {
        icon: "📈",
        color: "from-green-400 to-teal-500",
        title: "Market Insights",
        desc: "Real-time analytics and trends to maximize your success.",
        performance: "Live Data Feed",
    },
    {
        icon: "🏅",
        color: "from-yellow-400 to-amber-500",
        title: "Premium Quality",
        desc: "Only the highest quality listings and services featured.",
        performance: "Top Rated Platform",
    },
];

const WhyChooseZilloway = () => {
    return (
        <section className="md:py-24 bg-white text-gray-900">
            <div className="max-w-7xl mx-auto px-6 text-center">
                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    PLATFORM ADVANTAGES
                </h2>
                <h3 className="text-4xl font-bold mb-4">
                    Why Choose <span className="text-indigo-600">zylowhub</span>
                </h3>
                <p className="text-gray-600 max-w-2xl mx-auto mb-2 md:mb-16">
                    Experience the difference with our cutting-edge features designed to
                    elevate your marketplace journey.
                </p>

                {/* Card Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 md:gap-8">
                    {features.map((item, i) => (
                        <div
                            key={i}
                            className="relative group rounded-2xl p-0.5 bg-linear-to-r from-indigo-500 via-pink-500 to-yellow-500 hover:shadow-lg transition-all duration-300"
                        >
                            <div className="bg-white rounded-2xl p-8 h-full text-left transition-all duration-300 group-hover:bg-white/90">
                                {/* Icon */}
                                <div
                                    className={`w-14 h-14 flex items-center justify-center rounded-xl bg-linear-to-r ${item.color} text-white text-2xl mb-6`}
                                >
                                    {item.icon}
                                </div>

                                {/* Title */}
                                <h4 className="text-xl font-semibold mb-3">{item.title}</h4>

                                {/* Description */}
                                <p className="text-gray-600 text-[15px] mb-8 leading-relaxed">
                                    {item.desc}
                                </p>

                                {/* Performance */}
                                <div className="text-xs uppercase tracking-wide text-gray-500 border-t pt-4">
                                    <span className="font-semibold text-gray-900">
                                        Performance
                                    </span>{" "}
                                    <span className="font-medium text-indigo-600">
                                        {item.performance}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default WhyChooseZilloway;
