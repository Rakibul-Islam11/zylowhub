// src/pages/properties-sell-mini-nam/PropertyMiniNav.jsx
import { Link, useLocation } from "react-router-dom";

const PropertyMiniNav = () => {
    const location = useLocation();
    const menuItems = [
        { id: 1, name: 'Properties', path: '/manage-rentals/properties' },
        { id: 2, name: 'Message', path: '/manage-rentals/message' },
        { id: 3, name: 'Payment', path: '/manage-rentals/payment' },
        { id: 4, name: 'Alert', path: '/manage-rentals/alert' }
    ];

    return (
        <div className="flex justify-center p-3 sm:p-4 bg-white border-gray-200">
            <nav className="flex bg-gray-100 rounded-full p-1 shadow-md w-full max-w-md sm:max-w-lg md:max-w-xl lg:max-w-xl">
                {menuItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <Link
                            key={item.id}
                            to={item.path}
                            className={`
                                flex-1 text-center px-2 sm:px-3 md:px-4 lg:px-6 
                                py-2 sm:py-2 md:py-2 lg:py-2 
                                rounded-full font-medium transition-all duration-200 
                                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50
                                text-xs sm:text-sm md:text-base
                                ${isActive
                                    ? 'bg-white text-blue-600 shadow-sm font-semibold'
                                    : 'text-gray-700 hover:bg-white hover:text-blue-600'
                                }
                            `}
                        >
                            {item.name}
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
};

export default PropertyMiniNav;