import { FaCar, FaWrench, FaCalendarAlt, FaBriefcase } from "react-icons/fa";
import { Link } from "react-router-dom";

const BrowseCateGories = () => {
    const categories = [
        {
            name: "Rents",
            desc: "Luxury cars, motorcycles, and more",
            listings: "1,523",
            icon: <FaCar className="text-3xl text-white" />,
            color: "bg-green-500",
            path: "/all-rent-posts"
        },
        {
            name: "Jobs",
            desc: "Career opportunities and positions",
            listings: "987",
            icon: <FaBriefcase className="text-3xl text-white" />,
            color: "bg-purple-500",
            path: "/all-job-posts"
        },
        {
            name: "Sell",
            desc: "Professional and personal services",
            listings: "3,421",
            icon: <FaWrench className="text-3xl text-white" />,
            color: "bg-orange-500",
            path: "/all-sell-posts"
        },
        {
            name: "Ticket",
            desc: "Concerts, meetups, and exhibitions",
            listings: "4,187",
            icon: <FaCalendarAlt className="text-3xl text-white" />,
            color: "bg-pink-500",
            path: "/tickets"
        },
    ];

    return (
        <div className="max-w-6xl mx-auto py-2 md:py-10 px-5">
            <h2 className="text-2xl font-semibold mb-8 text-gray-800">Browse Categories</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-2 md:gap-6">
                {categories.map((cat, index) => (
                    <div
                        key={index}
                        className="flex flex-col justify-between rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300 p-6"
                    >
                        <div className="flex justify-between items-start">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${cat.color}`}>
                                {cat.icon}
                            </div>
                            <div className="text-right">
                                <p className="text-xl font-semibold text-gray-800">{cat.listings}</p>
                                <p className="text-xs text-gray-400 tracking-widest">LISTINGS</p>
                            </div>
                        </div>

                        <div className="mt-4">
                            <h3 className="text-lg font-semibold text-gray-800">{cat.name}</h3>
                            <p className="text-sm text-gray-500 mt-1">{cat.desc}</p>
                            <Link
                                to={cat.path}
                                className="mt-4 text-sm font-medium text-blue-600 hover:text-blue-800 flex items-center gap-1 "
                            >
                                Explore <span>→</span>
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default BrowseCateGories;