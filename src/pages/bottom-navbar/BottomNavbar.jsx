import {
    FaHome,
    FaHandshake,
    FaShoppingBag,
    FaMoneyBillWave,
    FaUser,
    FaUserPlus,
    FaSignOutAlt,
    FaFileAlt,
    FaBookmark,
    FaBuilding,
    FaShoppingCart,
    FaBriefcase,
    FaTicketAlt,
    FaChartLine,
    FaChevronDown,
    FaChevronUp
} from 'react-icons/fa';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './bottomnavbar.css';
import { useContext, useState, useRef, useEffect } from 'react';

import Swal from 'sweetalert2';
import defulatVaterImg from '../../assets/default-avater-img/avatar.png';
import { authContext } from '../../all-contextApi/auth-context/AuthProviderFirebase';



const BottomNavbar = () => {

    const { user, logOut } = useContext(authContext);
    const location = useLocation();
    const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
    const [isServicesDropdownOpen, setIsServicesDropdownOpen] = useState(false);
    const userDropdownRef = useRef(null);
    const servicesDropdownRef = useRef(null);
    const navigate = useNavigate();


    // Define handleLogout first
    const handleLogout = async () => {
        try {
            await logOut();
            navigate("/");

            // SweetAlert for success message
            Swal.fire({
                title: 'Logged Out!',
                text: 'You have been successfully logged out.',
                icon: 'success',
                confirmButtonText: 'OK',
                timer: 2000
            });
        } catch (error) {
            console.error("Logout error:", error);
            Swal.fire({
                title: 'Error!',
                text: 'Failed to log out. Please try again.',
                icon: 'error',
                confirmButtonText: 'OK'
            });
        }
    };

    // Services dropdown items
    const servicesDropdownItems = [
        { icon: FaBuilding, text: "Rental", path: "/manage-rentals/properties" },
        { icon: FaShoppingCart, text: "Sell", path: "/post-product-for-sell" },
        { icon: FaBriefcase, text: "Job", path: "/post-job" },
        { icon: FaTicketAlt, text: "Ticket" },
        { icon: FaChartLine, text: "Finance", path: "/finance" }
    ];

    // User dropdown items - Now handleLogout is defined before this
    const userDropdownItems = [
        { icon: FaFileAlt, text: "Your Posts", path: "/my-post" },
        { icon: FaBookmark, text: "Saved Posts", path: "/bookmark-post" },
        { icon: FaUser, text: "Account", path: "/agent-profile" },
        {
            icon: FaSignOutAlt,
            text: "Log Out",
            action: handleLogout, // This now works because handleLogout is defined above
            type: "button"
        }
    ];

    // Close dropdowns when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            // Close user dropdown
            if (userDropdownRef.current && !userDropdownRef.current.contains(event.target)) {
                setIsUserDropdownOpen(false);
            }

            // Close services dropdown
            if (servicesDropdownRef.current && !servicesDropdownRef.current.contains(event.target)) {
                setIsServicesDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const isActiveLink = (path) => {
        const fullPath = location.pathname + location.search;
        return fullPath === path;
    };

    // Check if any service route is active
    const isServiceRouteActive = () => {
        const serviceRoutes = [
            '/manage-rentals/properties',
            '/sell',
            '/jobs',
            '/tickets',
            '/finance'
        ];
        return serviceRoutes.some(route => location.pathname.startsWith(route));
    };

    // Check if any user route is active
    const isUserRouteActive = () => {
        const userRoutes = [
            '/your-posts',
            '/saved-posts',
            '/account',
            '/profile',
            '/my-list',
            '/settings'
        ];
        const isDashboardForUser = location.pathname === '/dashboard' && !location.search.includes('section=jobs');
        return userRoutes.some(route => location.pathname.startsWith(route)) || isDashboardForUser;
    };

    // Function to handle service item click with auth check
    const handleServiceItemClick = (dropdownItem, e) => {
        e.preventDefault();
        setIsServicesDropdownOpen(false);

        // Check if user is logged in
        if (!user) {
            Swal.fire({
                title: "Login Required!",
                text: "Please login first to access this feature.",
                icon: "warning",
                showCancelButton: true,
                confirmButtonText: "Login",
                cancelButtonText: "Cancel",
                confirmButtonColor: "#3085d6",
                cancelButtonColor: "#d33",
                reverseButtons: true,
                customClass: {
                    popup: 'custom-swal-popup',
                    title: 'custom-swal-title',
                    confirmButton: 'custom-swal-confirm-btn',
                    cancelButton: 'custom-swal-cancel-btn'
                }
            }).then((result) => {
                if (result.isConfirmed) {
                    navigate("/sign-in-final");
                }
            });
            return;
        }

        // If user is logged in, navigate to the path
        navigate(dropdownItem.path);
    };

    const navItems = [
        {
            icon: FaHome,
            text: "Home",
            path: "/",
            type: "link"
        },
        {
            icon: FaHandshake,
            text: "Services",
            type: "dropdown",
            dropdownItems: servicesDropdownItems
        },
        {
            icon: FaShoppingBag,
            text: "Products",
            path: "/buy",
            isCentral: true,
            type: "link"
        },
        {
            icon: FaMoneyBillWave,
            text: "Inbox",
            path: "/inbox",
            type: "link"
        },
    ];

    return (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 backdrop-blur-xl bg-white bg-opacity-60 border-t border-gray-200 shadow-2xl rounded-t-3xl overflow-visible bg-linear-to-r from-blue-800 via-blue-700 to-blue-900">
            <div className="flex justify-around items-end px-2 pt-2 pb-1 relative h-16">
                {navItems.map((item, index) => (
                    <div key={index} className="flex flex-col items-center group flex-1 relative">
                        {item.isCentral ? (
                            <Link
                                to={item.path}
                                state={{ from: 'bottom-navbar-products' }}
                                className="relative flex flex-col items-center z-30"
                            >
                                <div className="absolute -top-10 left-1/2 transform -translate-x-1/2
                                    bg-linear-to-r from-pink-500 to-purple-700
                                    rounded-full p-4 shadow-xl
                                    border-4 border-white neon-glow
                                    group-hover:scale-110 -translate-y-12
                                    transition-all duration-300 ease-in-out cursor-pointer
                                    active:scale-95 z-30 flex flex-col items-center justify-center">
                                    <item.icon className="text-2xl text-black animate-pulse mb-1" />
                                    <span className="text-[10px] text-black font-semibold">{item.text}</span>
                                </div>
                            </Link>
                        ) : item.type === "dropdown" ? (
                            // Services Dropdown
                            <div className="w-full" ref={servicesDropdownRef}>
                                <button
                                    onClick={() => {
                                        setIsServicesDropdownOpen(!isServicesDropdownOpen);
                                        setIsUserDropdownOpen(false); // Close user dropdown if open
                                    }}
                                    className={`flex flex-col items-center py-1 px-1 rounded-lg w-full
                                        ${isServiceRouteActive() ? 'bg-linear-to-r from-purple-100 to-pink-100 text-purple-700 shadow-md' : 'text-black'}
                                        group-active:scale-95 transition-all duration-200 ease-out
                                        hover:bg-purple-50 hover:text-purple-700 hover:shadow-md relative`}
                                >
                                    <div className="relative">
                                        <item.icon className={`text-xl ${isServiceRouteActive() ? 'text-purple-700' : 'text-black'} group-hover:text-purple-700 transition-colors`} />
                                        {isServicesDropdownOpen && (
                                            <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <span className={`text-xs mt-1 font-medium ${isServiceRouteActive() ? 'text-purple-700' : 'text-black'} group-hover:text-purple-700 transition-colors`}>
                                            {item.text}
                                        </span>
                                        {isServicesDropdownOpen ? (
                                            <FaChevronUp className="text-xs mt-1" />
                                        ) : (
                                            <FaChevronDown className="text-xs mt-1" />
                                        )}
                                    </div>
                                </button>

                                {/* Services Dropdown Menu */}
                                {isServicesDropdownOpen && (
                                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 min-w-[180px] bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50 animate-fadeIn">
                                        {/* Services Items */}
                                        <div className="max-h-[200px] overflow-y-auto">
                                            {item.dropdownItems.map((dropdownItem, idx) => (
                                                <div key={idx}>
                                                    <button
                                                        onClick={(e) => handleServiceItemClick(dropdownItem, e)}
                                                        className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-all duration-200 hover:bg-purple-50 w-full text-left
                                                            ${isActiveLink(dropdownItem.path)
                                                                ? 'bg-linear-to-r from-purple-50 to-pink-50 text-purple-700 font-semibold border-l-4 border-purple-600'
                                                                : 'text-gray-700'
                                                            }`}
                                                    >
                                                        <dropdownItem.icon className={`text-base ${isActiveLink(dropdownItem.path) ? 'text-purple-600' : 'text-gray-500'}`} />
                                                        <span>{dropdownItem.text}</span>
                                                    </button>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Dropdown Arrow */}
                                        <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-white border-r border-b border-gray-200 rotate-45"></div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            // Regular Link Items (Home, Inbox)
                            <Link
                                to={item.path}
                                className={`flex flex-col items-center py-1 px-1 rounded-lg w-full
                                    ${isActiveLink(item.path) ? 'bg-linear-to-r from-purple-100 to-pink-100 text-purple-700 shadow-md' : 'text-black'}
                                    group-active:scale-95 transition-all duration-200 ease-out
                                    hover:bg-purple-50 hover:text-purple-700 hover:shadow-md`}
                            >
                                <item.icon className={`text-xl ${isActiveLink(item.path) ? 'text-purple-700' : 'text-black'} group-hover:text-purple-700 transition-colors`} />
                                <span className={`text-xs mt-1 font-medium ${isActiveLink(item.path) ? 'text-purple-700' : 'text-black'} group-hover:text-purple-700 transition-colors`}>
                                    {item.text}
                                </span>
                            </Link>
                        )}
                    </div>
                ))}

                {/* User Avatar with Dropdown */}
                <div className="flex flex-col items-center group flex-1 relative" ref={userDropdownRef}>
                    {user ? (
                        <div className="relative w-full">
                            <button
                                onClick={() => {
                                    setIsUserDropdownOpen(!isUserDropdownOpen);
                                    setIsServicesDropdownOpen(false); // Close services dropdown if open
                                }}
                                className={`flex flex-col items-center py-1 px-1 rounded-lg w-full
                                    ${isUserRouteActive() ? 'bg-linear-to-r from-purple-100 to-pink-100 text-purple-700 shadow-md' : 'text-black'}
                                    group-active:scale-95 transition-all duration-200 ease-out
                                    hover:bg-purple-50 hover:text-purple-700 hover:shadow-md`}
                            >
                                <div className="relative">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${isUserRouteActive() ? 'border-purple-700' : 'border-white'}`}>
                                        {user?.image ? (
                                            <img
                                                src={user.image}
                                                alt="Profile"
                                                className="w-full h-full object-cover rounded-full"
                                            />
                                        ) : (
                                            <img
                                                className="w-full h-full object-cover rounded-full"
                                                src={defulatVaterImg}
                                                alt="Default"
                                            />
                                        )}
                                    </div>
                                    {isUserDropdownOpen && (
                                        <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                    )}
                                </div>
                                <div className="flex items-center gap-1">
                                    <span className={`text-xs mt-1 font-medium ${isUserRouteActive() ? 'text-purple-700' : 'text-black'} group-hover:text-purple-700 transition-colors`}>
                                        Profile
                                    </span>
                                    {isUserDropdownOpen ? (
                                        <FaChevronUp className="text-xs mt-1" />
                                    ) : (
                                        <FaChevronDown className="text-xs mt-1" />
                                    )}
                                </div>
                            </button>

                            {/* User Dropdown Menu */}
                            {isUserDropdownOpen && (
                                <div className="absolute bottom-full left-[-37px] transform -translate-x-1/2 mb-2 min-w-[180px] bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50 animate-fadeIn">
                                    {/* User Info */}
                                    <div className="px-4 py-3 border-b border-gray-100 bg-linear-to-r from-blue-50 to-purple-50">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-purple-500">
                                                {user?.image ? (
                                                    <img
                                                        src={user.image}
                                                        alt="Profile"
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <img
                                                        className="w-full h-full object-cover"
                                                        src={defulatVaterImg}
                                                        alt="Default"
                                                    />
                                                )}
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-gray-800 truncate max-w-[120px]">
                                                    {user.displayName || 'User'}
                                                </p>
                                                <p className="text-xs text-gray-500 truncate max-w-[120px]">
                                                    {user.email}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Dropdown Items */}
                                    <div className="max-h-[200px] overflow-y-auto">
                                        {userDropdownItems.map((item, index) => (
                                            <div key={index} className="px-2">
                                                {item.text === "Log Out" && (
                                                    <div className="border-t border-gray-200 my-2"></div>
                                                )}

                                                {item.type === "button" ? (
                                                    <button
                                                        onClick={() => {
                                                            item.action();
                                                            setIsUserDropdownOpen(false);
                                                        }}
                                                        className="w-full text-left px-3 py-2.5 text-sm text-gray-700 hover:bg-red-50 hover:text-red-600 rounded-md flex items-center gap-3 transition-all duration-200 hover:pl-4"
                                                    >
                                                        <item.icon className="text-red-500" />
                                                        <span>{item.text}</span>
                                                    </button>
                                                ) : (
                                                    <Link
                                                        to={item.path}
                                                        onClick={() => setIsUserDropdownOpen(false)}
                                                        className={`flex items-center gap-3 px-3 py-2.5 text-sm transition-all duration-200 hover:bg-purple-50 rounded-md
                                                            ${isActiveLink(item.path)
                                                                ? 'bg-linear-to-r from-purple-50 to-pink-50 text-purple-700 font-semibold'
                                                                : 'text-gray-700 hover:text-purple-700'
                                                            }`}
                                                    >
                                                        <item.icon className={`${isActiveLink(item.path) ? 'text-purple-600' : 'text-gray-500'}`} />
                                                        <span>{item.text}</span>
                                                    </Link>
                                                )}
                                            </div>
                                        ))}
                                    </div>

                                    {/* Dropdown Arrow */}
                                    <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-white border-r border-b border-gray-200 rotate-45"></div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <Link
                            to="/sign-up"
                            className={`flex flex-col items-center py-1 px-1 rounded-lg w-full
                                ${isActiveLink('/sign-up') ? 'bg-linear-to-r from-purple-100 to-pink-100 text-purple-700 shadow-md' : 'text-black'}
                                group-active:scale-95 transition-all duration-200 ease-out
                                hover:bg-purple-50 hover:text-purple-700 hover:shadow-md`}
                        >
                            <FaUserPlus className={`text-xl ${isActiveLink('/sign-up') ? 'text-purple-700' : 'text-black'} group-hover:text-purple-700 transition-colors`} />
                            <span className={`text-xs mt-1 font-medium ${isActiveLink('/sign-up') ? 'text-purple-700' : 'text-black'} group-hover:text-purple-700 transition-colors`}>
                                Join
                            </span>
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BottomNavbar;