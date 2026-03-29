import React, { useState } from "react";

const testimonials = [
    // 🏠 Real Estate
    {
        category: "Real Estate",
        name: "Sarah Mitchell",
        title: "Real Estate Agent • Luxury Properties Inc.",
        text: "zylowhub has transformed how I connect with high-net-worth clients. The platform's sophisticated features and premium user base have increased my closing rate by 40%. It's simply the best marketplace for luxury real estate.",
        img: "https://i.pravatar.cc/100?img=31",
    },
    {
        category: "Real Estate",
        name: "Lisa Anderson",
        title: "Property Investor • Anderson Investments",
        text: "The analytics and market insights on zylowhub help me make smarter investment decisions. I’ve never had such a powerful platform before.",
        img: "https://i.pravatar.cc/100?img=25",
    },

    // 🚗 Vehicles
    {
        category: "Vehicles",
        name: "Michael Chen",
        title: "Car Dealer • Elite Motors",
        text: "The Bitcoin payment integration is revolutionary. My international clients love the seamless crypto transactions. Zzylowhub's global reach has helped me expand my business beyond borders.",
        img: "https://i.pravatar.cc/100?img=12",
    },
    {
        category: "Vehicles",
        name: "Ryan Carter",
        title: "Auto Trader • SpeedX Motors",
        text: "zylowhub’s secure transactions made it easier for me to sell cars internationally. My client base has grown tremendously!",
        img: "https://i.pravatar.cc/100?img=28",
    },

    // 💼 Services
    {
        category: "Services",
        name: "Emily Rodriguez",
        title: "Freelance Developer • Tech Solutions Pro",
        text: "As a service provider, I've found my ideal clients on zylowhub. The platform attracts serious businesses looking for quality services. The verification process ensures only genuine leads reach me.",
        img: "https://i.pravatar.cc/100?img=45",
    },
    {
        category: "Services",
        name: "Ava Patel",
        title: "Graphic Designer • Ava Creative Studio",
        text: "zylowhub’s client verification system helped me find trusted clients globally. It’s made freelancing safer and easier.",
        img: "https://i.pravatar.cc/100?img=36",
    },

    // 🎫 Events
    {
        category: "Events",
        name: "David Thompson",
        title: "Event Organizer • Premium Events Co.",
        text: "Selling premium event tickets has never been easier. The exposure zylowhub provides helped me grow my event audience by 60%.",
        img: "https://i.pravatar.cc/100?img=3",
    },
    {
        category: "Events",
        name: "Sophia Lee",
        title: "Wedding Planner • Dream Moments",
        text: "zylowhub has been an incredible platform for promoting my event planning services. My business has doubled in just six months!",
        img: "https://i.pravatar.cc/100?img=24",
    },

    // 💰 Financial
    {
        category: "Financial",
        name: "James Wilson",
        title: "Financial Consultant • Wealth Strategies Ltd.",
        text: "zylowhub has become my primary platform for connecting with international clients. Its security and professionalism are unmatched.",
        img: "https://i.pravatar.cc/100?img=9",
    },
    {
        category: "Financial",
        name: "Olivia Martinez",
        title: "Investment Advisor • FutureSecure Finance",
        text: "The financial tools on zylowhub helped me attract investors from different countries safely and efficiently.",
        img: "https://i.pravatar.cc/100?img=17",
    },
];

const categories = [
    "All Testimonials",
    "Real Estate",
    "Vehicles",
    "Services",
    "Events",
    "Financial",
];

const AllTestimonial = () => {
    const [activeTab, setActiveTab] = useState("All Testimonials");

    const filteredTestimonials =
        activeTab === "All Testimonials"
            ? testimonials
            : testimonials.filter((t) => t.category === activeTab);

    return (
        <div className="py-16 px-6 max-w-7xl mx-auto">
            {/* Filter Buttons */}
            <div className="flex flex-wrap justify-center gap-4 mb-10">
                {categories.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => setActiveTab(cat)}
                        className={`px-5 py-2 rounded-full font-medium transition ${activeTab === cat
                                ? "bg-black text-white"
                                : "border border-gray-300 text-gray-700 hover:bg-gray-100"
                            }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {/* Testimonials Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTestimonials.map((t, index) => (
                    <div
                        key={index}
                        className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 hover:shadow-md transition"
                    >
                        {/* Profile */}
                        <div className="flex items-center gap-3 mb-4">
                            <img
                                src={t.img}
                                alt={t.name}
                                className="w-10 h-10 rounded-full object-cover"
                            />
                            <div>
                                <h3 className="font-semibold text-gray-900">{t.name}</h3>
                                <p className="text-sm text-gray-500">{t.title}</p>
                            </div>
                        </div>

                        {/* Stars */}
                        <div className="text-yellow-500 text-lg mb-3">★★★★★</div>

                        {/* Text */}
                        <p className="text-gray-700 leading-relaxed text-sm">{t.text}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AllTestimonial;
