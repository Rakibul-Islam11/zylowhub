import { useState, useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
    FaBars,
    FaTimes,
    FaChevronDown,
} from 'react-icons/fa';

const AdminNavbar = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [openDropdown, setOpenDropdown] = useState(null);
    const location = useLocation();
    const menuRef = useRef(null);

    const toggleMenu = () => {
        setIsMenuOpen(!isMenuOpen);
        if (!isMenuOpen) {
            setOpenDropdown(null);
        }
    };

    const toggleDropdown = (index) => {
        if (openDropdown === index) {
            setOpenDropdown(null);
        } else {
            setOpenDropdown(index);
        }
    };

    // Close dropdowns when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            // Check if click is outside the mobile menu and hamburger button
            if (isMenuOpen && menuRef.current && !menuRef.current.contains(event.target)) {
                setIsMenuOpen(false);
                setOpenDropdown(null);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isMenuOpen]);

    const menuItems = [
        {
            to: "/admin-panel/dashboard",
            label: "Dashboard",
        },
        {
            label: "Members",
            dropdown: [
                { to: "/admin-panel/all-members", label: "All Members" },
            ]
        },
        {
            label: "Rent",
            dropdown: [
                { to: "/admin-panel/all-rent", label: "Rent Post" },
                { to: "/admin-panel/all-leads", label: "Rent Post Leads" },
                { to: "/admin-panel/chat-leads", label: "Chat Leads" },
                { to: "/admin-panel/send-leads", label: "Send Leads" },
                { to: "/admin-panel/change-rent-num-and-email", label: "change number email" },
                { to: "/admin-panel/rent-lead-separately", label: "separate leads" },
            ]
        }, 
        {
            label: "Sell",
            dropdown: [
                { to: "/admin-panel/all-sell", label: "All Sell Post" },
                { to: "/admin-panel/get-sell-post-leads", label: "Sell Post Leads" },
            ]
        },
        {
            label: "Leads",
            dropdown: [
                { to: "/admin-panel/all-leads", label: "Leads" },
                { to: "/admin-panel/control-lead-channel", label: "Leads Channel" },
            ]
        },
        {
            label: "Job Post",
            dropdown: [
                { to: "/admin-panel/all-job", label: "Job Post" },
            ]
        },
        {
            label: "Ticket",
            dropdown: [
                { to: "/admin-panel/post-ticket", label: "Post Ticket" },
            ]
        },
        
        {
            to: "/admin-panel/update-address",
            label: "Address Update",
        },
        {
            to: "/admin-panel/all-payments",
            label: "Payment Request",
        },
        {
            to: "/admin-panel/all-admin-request",
            label: "Admin Request",
        },
        {
            to: "/admin-panel/update-payment-info",
            label: "Payment Info",
        },
    ];

    return (
        <nav className="bg-gradient-to-r from-indigo-900 to-purple-900 shadow-lg sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <h1 className="text-md font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-purple-300">
                                Admin Panel
                            </h1>
                        </div>
                    </div>

                    {/* Desktop Menu */}
                    <div className="hidden md:block">
                        <div className="ml-10 flex items-baseline space-x-1">
                            {menuItems.map((item, index) => (
                                <div key={index} className="relative">
                                    {item.dropdown ? (
                                        <>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    toggleDropdown(index);
                                                }}
                                                className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${openDropdown === index ||
                                                    item.dropdown.some(subItem =>
                                                        location.pathname === subItem.to
                                                    )
                                                    ? 'bg-white/20 text-white'
                                                    : 'text-gray-300 hover:bg-white/10 hover:text-white'
                                                    }`}
                                            >
                                                <span>{item.label}</span>
                                                <FaChevronDown
                                                    className={`ml-1 transition-transform ${openDropdown === index ? 'rotate-180' : ''
                                                        }`}
                                                    size={12}
                                                />
                                            </button>

                                            {openDropdown === index && (
                                                <div className="absolute left-0 mt-2 w-48 rounded-md shadow-lg bg-gradient-to-b from-indigo-800 to-purple-800 ring-1 ring-black ring-opacity-5 z-50">
                                                    <div className="py-1">
                                                        {item.dropdown.map((subItem, subIndex) => (
                                                            <NavLink
                                                                key={subIndex}
                                                                to={subItem.to}
                                                                onClick={() => setOpenDropdown(null)}
                                                                className={({ isActive }) =>
                                                                    `block px-4 py-2 text-sm transition-all duration-200 ${isActive
                                                                        ? 'bg-purple-600 text-white'
                                                                        : 'text-gray-300 hover:bg-purple-700 hover:text-white'
                                                                    }`
                                                                }
                                                            >
                                                                {subItem.label}
                                                            </NavLink>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <NavLink
                                            to={item.to}
                                            className={({ isActive }) =>
                                                `flex items-center px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${isActive
                                                    ? 'bg-white/20 text-white'
                                                    : 'text-gray-300 hover:bg-white/10 hover:text-white'
                                                }`
                                            }
                                        >
                                            <span>{item.label}</span>
                                        </NavLink>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Mobile menu button */}
                    <div className="md:hidden">
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                toggleMenu();
                            }}
                            className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-white/10 focus:outline-none"
                        >
                            {isMenuOpen ? (
                                <FaTimes className="block h-6 w-6" />
                            ) : (
                                <FaBars className="block h-6 w-6" />
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div
                    ref={menuRef}
                    className="md:hidden bg-gradient-to-b from-indigo-800 to-purple-800"
                >
                    <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                        {menuItems.map((item, index) => (
                            <div key={index}>
                                {item.dropdown ? (
                                    <>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                toggleDropdown(index);
                                            }}
                                            className={`flex items-center justify-between w-full px-3 py-2 rounded-md text-base font-medium ${openDropdown === index
                                                ? 'bg-white/20 text-white'
                                                : 'text-gray-300 hover:bg-white/10 hover:text-white'
                                                }`}
                                        >
                                            <div className="flex items-center">
                                                <span>{item.label}</span>
                                            </div>
                                            <FaChevronDown
                                                className={`transition-transform ${openDropdown === index ? 'rotate-180' : ''
                                                    }`}
                                            />
                                        </button>

                                        {openDropdown === index && (
                                            <div className="ml-4 mt-1 space-y-1">
                                                {item.dropdown.map((subItem, subIndex) => (
                                                    <NavLink
                                                        key={subIndex}
                                                        to={subItem.to}
                                                        onClick={() => {
                                                            setIsMenuOpen(false);
                                                            setOpenDropdown(null);
                                                        }}
                                                        className={({ isActive }) =>
                                                            `block px-3 py-2 rounded-md text-sm ${isActive
                                                                ? 'bg-purple-600 text-white'
                                                                : 'text-gray-300 hover:bg-purple-700 hover:text-white'
                                                            }`
                                                        }
                                                    >
                                                        {subItem.label}
                                                    </NavLink>
                                                ))}
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <NavLink
                                        to={item.to}
                                        onClick={() => {
                                            setIsMenuOpen(false);
                                            setOpenDropdown(null);
                                        }}
                                        className={({ isActive }) =>
                                            `flex items-center px-3 py-2 rounded-md text-base font-medium ${isActive
                                                ? 'bg-white/20 text-white'
                                                : 'text-gray-300 hover:bg-white/10 hover:text-white'
                                            }`
                                        }
                                    >
                                        <span>{item.label}</span>
                                    </NavLink>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </nav>
    );
};

export default AdminNavbar;