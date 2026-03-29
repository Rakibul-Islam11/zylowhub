import { Link, useLocation } from "react-router-dom";
import { FaHome, FaEnvelope, FaCreditCard, FaBell } from "react-icons/fa";

const AllTabService = () => {
    const location = useLocation();
    const menuItems = [
        { id: 1, name: "All Premium", path: "/manage-all-tab-service/all-premium", icon: <FaHome /> },
        { id: 2, name: "Real State", path: "/manage-all-tab-service/real-state", icon: <FaEnvelope /> },
        { id: 3, name: "Vehicles", path: "/manage-all-tab-service/vehicles", icon: <FaCreditCard /> },
        { id: 4, name: "Services", path: "/manage-all-tab-service/services", icon: <FaBell /> },
    ];

    return (
        <div className="flex justify-center bg-transparent py-4">
            <div className="flex flex-wrap gap-3">
                {menuItems.map((item) => {
                    const isActive = location.pathname === item.path;

                    return (
                        <Link
                            key={item.id}
                            to={item.path}
                            className={`
                flex items-center gap-2 px-5 py-2.5 rounded-full border transition-all duration-300
                ${isActive
                                    ? "bg-linear-to-r from-gray-900 to-gray-700 text-white shadow-md border-transparent"
                                    : "bg-white border-gray-300 text-gray-700 hover:border-gray-400 hover:shadow-sm"
                                }
              `}
                        >
                            <span className="text-lg">{item.icon}</span>
                            <span className="font-medium text-sm">{item.name}</span>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
};

export default AllTabService;
