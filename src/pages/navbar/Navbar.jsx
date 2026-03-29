import { useState, useEffect, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiMenu, FiX, FiChevronDown, FiLogOut, FiHome, FiBriefcase, FiMessageSquare, FiMail, FiUser, FiHeart, FiClock, FiCreditCard, FiHelpCircle, FiEye } from "react-icons/fi";
import {
    MdManageAccounts,
    MdSell,
    MdSupportAgent,
    MdLocalOffer,
    MdAirplaneTicket
} from "react-icons/md";
import banvbrandimg from "../../assets/navbrand-img/uuuu.png";
import "./navbar.css";

import Swal from "sweetalert2";
import defulatVaterImg from '../../assets/default-avater-img/avatar.png'
import { LuCrown } from "react-icons/lu";
import { authContext } from "../../all-contextApi/auth-context/AuthProviderFirebase";

const Navbar = () => {
    const { user, loading, logOut, userProfile } = useContext(authContext);
    const [setActiveMenu] = useState(null);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [userDropdownOpen, setUserDropdownOpen] = useState(false);
    const [managePostDropdownOpen, setManagePostDropdownOpen] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        setMounted(true);

        const handleScroll = () => {
            const isScrolled = window.scrollY > 10;
            setScrolled(isScrolled);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Body scroll lock when mobile menu is open
    useEffect(() => {
        if (isMobileMenuOpen) {
            document.body.style.overflow = 'hidden';
            document.body.style.position = 'fixed';
            document.body.style.width = '100%';
            document.body.style.top = `-${window.scrollY}px`;
        } else {
            const scrollY = document.body.style.top;
            document.body.style.overflow = '';
            document.body.style.position = '';
            document.body.style.width = '';
            document.body.style.top = '';
            if (scrollY) {
                window.scrollTo(0, parseInt(scrollY || '0') * -1);
            }
        }

        return () => {
            document.body.style.overflow = '';
            document.body.style.position = '';
            document.body.style.width = '';
            document.body.style.top = '';
        };
    }, [isMobileMenuOpen]);

    // Logout handler function
    const handleLogout = async () => {
        try {
            await logOut();
            setUserDropdownOpen(false);
            setIsMobileMenuOpen(false);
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

    // Manage Post Item Click Handler
    const handleManagePostClick = () => {
        if (!user) {
            Swal.fire({
                title: 'Login Required!',
                text: 'Please login to access this feature.',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#3085d6',
                cancelButtonColor: '#d33',
                confirmButtonText: 'Login Now',
                cancelButtonText: 'Cancel'
            }).then((result) => {
                if (result.isConfirmed) {
                    navigate("/sign-in");
                    setManagePostDropdownOpen(false);
                    setIsMobileMenuOpen(false);
                }
            });
            return false;
        }
        return true;
    };

    // Updated Left Menu Items with Icons
    const leftMenuItems = [
        {
            name: "Pet",
            path: "/Pet",
            icon: <FiHome className="w-4 h-4" />
        },
        {
            name: "Rent",
            path: "/rent",
            icon: <FiHome className="w-4 h-4" />
        },
        {
            name: "For Sell",
            path: "/all-sell-post",
            icon: <MdSell className="w-4 h-4" />
        },
        {
            name: "Advertise",
            path: "/advertise",
            icon: <MdLocalOffer className="w-4 h-4" />
        },
    ];

    const bottomLeftMenuItems = [
        {
            name: "Job",
            path: "/all-job-post",
            icon: <FiBriefcase className="w-4 h-4" />
        },
        {
            name: "Ticket",
            path: "/ticket",
            icon: <MdAirplaneTicket className="w-4 h-4" />
        },
        {
            name: "Service",
            path: "/service",
            icon: <FiCreditCard className="w-4 h-4" />
        },
        {
            name: "Find an agent",
            path: "/findAgent",
            icon: <MdSupportAgent className="w-4 h-4" />
        },
    ];

    // Manage Post Dropdown Items with Icons
    const managePostItems = [
        {
            name: "Rentals",
            path: "/manage-rentals",
            icon: <FiHome className="w-4 h-4 mr-2" />,
            onClick: handleManagePostClick
        },
        {
            name: "Sell",
            path: "/post-product-for-sell",
            icon: <MdSell className="w-4 h-4 mr-2" />,
            onClick: handleManagePostClick
        },
        {
            name: "Job",
            path: "/post-job",
            icon: <FiBriefcase className="w-4 h-4 mr-2" />,
            onClick: handleManagePostClick
        },
        {
            name: "Ticket",
            path: "/ticket",
            icon: <MdAirplaneTicket className="w-4 h-4 mr-2" />,
            onClick: handleManagePostClick
        },

    ];

    const rightMenuItems = [
        {
            name: "Get help",
            path: "/get-help",
            icon: <FiHelpCircle className="w-4 h-4 mr-2" />
        },
        {
            name: "Premium",
            path: "/premium",
            icon: <LuCrown className="w-4 h-4 mr-2" />
        },
    ];

    const userMenuItems = [
        { name: "Your Post", path: "/my-post", icon: <FiMessageSquare className="w-4 h-4" /> },
        { name: "Save Post", path: "/bookmark-post", icon: <FiHeart className="w-4 h-4" /> },
        { name: "Search History", path: "#", icon: <FiClock className="w-4 h-4" /> },
        { name: "Recently View", path: "#", icon: <FiEye className="w-4 h-4" /> },
        { name: "Account", path: "/agent-profile", icon: <FiUser className="w-4 h-4" /> },
        {
            name: "Log Out",
            icon: <FiLogOut className="w-4 h-4" />,
            type: "button",
            action: handleLogout
        },
    ];

    // Get user initials for avatar
    const getUserInitials = () => {
        if (!user) return "U";
        if (user.displayName) {
            return user.displayName
                .split(' ')
                .map(name => name[0])
                .join('')
                .toUpperCase()
                .slice(0, 2);
        }
        if (user.email) {
            return user.email[0].toUpperCase();
        }
        return "U";
    };

    if (loading) return null;

    return (
        <nav className={`sticky top-0 left-0 right-0 z-50 h-auto flex items-center justify-between w-full overflow-visible exo-font transition-all duration-500 bg-white shadow-sm md:px-4 border-b border-blue-700 bg-linear-to-r from-blue-800 via-blue-700 to-blue-900 
            ${scrolled ? 'shadow-lg bg-white/95 backdrop-blur-sm' : 'shadow-sm bg-white'}`}>

            {/* Main Container */}
            <div className="flex flex-col w-full px-1 xl:px-0">

                {/* Desktop Navigation Container */}
                <div className="hidden lg:flex justify-between items-center w-full md:py-2">

                    {/* ---------- Desktop Left Menu - Two Lines ---------- */}
                    <div className="flex flex-col">
                        {/* First Line */}
                        <ul className="flex items-center space-x-1">
                            {leftMenuItems.map((item) => (
                                <li
                                    key={item.name}
                                    className="relative group"
                                    onMouseEnter={() => setActiveMenu(item.name)}
                                    onMouseLeave={() => setActiveMenu(null)}
                                >
                                    <Link
                                        to={item.path}
                                        className="relative px-2 font-medium rounded-lg text-white hover:text-blue-700 
                                        hover:bg-gray-100 
                                        border border-transparent hover:border-gray-300
                                        transform hover:-translate-y-0.5
                                        flex items-center space-x-2 transition-all duration-300
                                        min-w-20 justify-center text-[16px]"
                                    >
                                        {item.icon}
                                        <span className="whitespace-nowrap">{item.name}</span>
                                    </Link>
                                </li>
                            ))}

                            {/* Inbox - Positioned between two lines */}
                            <li className="relative group self-end -mb-4 z-10 ml-10">
                                <Link
                                    to="/inbox"
                                    className="relative py-1 font-medium rounded-lg 
                                    bg-blue-50 text-blue-600 hover:bg-blue-100
                                    border border-blue-200 hover:border-blue-300
                                    transform hover:-translate-y-0.5
                                    flex items-center space-x-2 text-base transition-all duration-300
                                    min-w-[100px] justify-center shadow-md"
                                >
                                    <FiMail className="w-3 h-3" />
                                    <span className="whitespace-nowrap font-semibold">Inbox</span>
                                </Link>
                            </li>
                        </ul>

                        {/* Second Line */}
                        <ul className="flex items-center space-x-1 mt-2">
                            {bottomLeftMenuItems.map((item) => (
                                <li
                                    key={item.name}
                                    className="relative group"
                                >
                                    <Link
                                        to={item.path}
                                        className="relative px-2 font-medium rounded-lg text-white hover:text-blue-700
                                        hover:bg-gray-100
                                        border border-transparent hover:border-gray-300
                                        transform hover:-translate-y-0.5
                                        flex items-center space-x-2 text-[16px] transition-all duration-300
                                        min-w-20 justify-center"
                                    >
                                        {item.icon}
                                        <span className="whitespace-nowrap">{item.name}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* ---------- Center Logo ---------- */}
                    <div className="flex justify-center items-center absolute left-1/2 transform -translate-x-1/2">
                        <Link to="/" className="transform hover:scale-105 transition-transform duration-300 outline-none focus:outline-none relative">
                            {/* Logo Image */}
                            <img
                                className="w-40 xl:w-65 relative z-10 transition-all duration-300"
                                src={banvbrandimg}
                                alt="Brand Logo"
                            />
                        </Link>
                    </div>

                    {/* ---------- Desktop Right Menu - Single Line ---------- */}
                    <div className="flex items-center">
                        {/* Manage Post Dropdown */}
                        <li className="relative list-none"
                            onMouseEnter={() => setManagePostDropdownOpen(true)}
                            onMouseLeave={() => setManagePostDropdownOpen(false)}
                        >
                            <div
                                className="relative px-4 py-2.5 font-medium rounded-lg text-white hover:text-blue-700
                                hover:bg-gray-100
                                border border-transparent hover:border-gray-300
                                transform hover:-translate-y-0.5
                                flex items-center text-base transition-all duration-300
                                min-w-[120px] justify-center cursor-pointer"
                            >
                                <MdManageAccounts className="w-4 h-4 mr-1" />
                                <span className="whitespace-nowrap">Manage Post</span>
                                <FiChevronDown className={`w-3 h-3 transition-transform duration-300 ${managePostDropdownOpen ? "rotate-180" : ""}`} />
                            </div>

                            {/* Manage Post Dropdown Menu */}
                            {managePostDropdownOpen && (
                                <div
                                    className="absolute right-0 top-full w-56 bg-blue-700 shadow-2xl border border-gray-200 rounded-xl py-2 z-[9999] mr-2"
                                    onMouseEnter={() => setManagePostDropdownOpen(true)}
                                    onMouseLeave={() => setManagePostDropdownOpen(false)}
                                >
                                    {managePostItems.map((item) => (
                                        <div
                                            key={item.name}
                                            onClick={() => {
                                                const canProceed = item.onClick(item);
                                                if (canProceed && item.path !== "#") {
                                                    navigate(item.path);
                                                    setManagePostDropdownOpen(false);
                                                }
                                            }}
                                            className="flex items-center px-4 py-3 text-white hover:bg-blue-50 
                                            transition-all duration-300 hover:text-blue-600 group text-sm cursor-pointer"
                                        >
                                            {item.icon}
                                            <span className="font-medium">{item.name}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </li>

                        {/* Get Help */}
                        {rightMenuItems.map((item) => (
                            <li key={item.name} className="list-none">
                                <Link
                                    to={item.path}
                                    className="relative px-1 py-2.5 font-medium rounded-lg text-white hover:text-blue-700
                                    hover:bg-gray-100
                                    border border-transparent hover:border-gray-300
                                    transform hover:-translate-y-0.5
                                    flex items-center text-base transition-all duration-300
                                    min-w-[100px] justify-center"
                                >
                                    {item.icon}
                                    <span>{item.name}</span>
                                </Link>
                            </li>
                        ))}

                        {/* User Section */}
                        {user ? (
                            <li className="relative list-none">
                                <div
                                    className="flex items-center  cursor-pointer group"
                                    onMouseEnter={() => setUserDropdownOpen(true)}
                                    onMouseLeave={() => setUserDropdownOpen(false)}
                                >
                                    {/* Pill Shape Container */}
                                    <div className="relative px-4 transform hover:-translate-y-0.5 flex items-center space-x-2 transition-all duration-300 min-w-[100px] justify-center">
                                        {/* Profile Text */}
                                        <span className="font-medium text-sm text-white duration-300">
                                            Profile
                                        </span>
                                        {/* Avatar container */}
                                        <div className="relative w-9 h-9 rounded-full flex items-center justify-center 
                                            border-2 border-white 
                                            shadow-sm 
                                            transform group-hover:scale-110 transition-all duration-300
                                            overflow-hidden">

                                            {userProfile?.image ? (
                                                <img
                                                    src={userProfile.image}
                                                    alt="Profile"
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <img className="w-full h-full object-cover" src={defulatVaterImg} alt="" />
                                            )}
                                        </div>

                                        {/* Animated arrow */}
                                        <FiChevronDown className={`w-5 h-5 transition-all text-white duration-300 ${userDropdownOpen ? "rotate-180 transform scale-110" : "group-hover:scale-110"}`} />
                                    </div>
                                </div>

                                {/* User Dropdown Menu */}
                                {userDropdownOpen && (
                                    <div
                                        className="absolute right-0 top-full w-56 bg-blue-800 
        shadow-2xl border border-gray-200 rounded-xl py-2 z-[9999]"
                                        onMouseEnter={() => setUserDropdownOpen(true)}
                                        onMouseLeave={() => setUserDropdownOpen(false)}
                                    >
                                        {/* User header */}
                                        <div className="px-4 py-3 border-b border-gray-200">
                                            <p className="text-white font-bold text-sm">
                                                {user?.displayName || userProfile?.name || userProfile?.email || "Unknown User"}
                                            </p>

                                            <p className="text-white text-xs mt-0.5 truncate">
                                                {user.email}
                                            </p>
                                        </div>

                                        {/* Menu items */}
                                        <div className="py-1">
                                            {userMenuItems.map((item) => (
                                                <div key={item.name} className="px-1">
                                                    {item.type === "button" ? (
                                                        <button
                                                            onClick={item.action}
                                                            className="w-full text-left px-3 py-2.5 text-sm text-white hover:bg-blue-50 
                                                            rounded-lg flex items-center space-x-3 transition-all duration-300 
                                                            hover:translate-x-1 hover:text-blue-600 group"
                                                        >
                                                            {item.icon}
                                                            <span className="font-medium">{item.name}</span>
                                                        </button>
                                                    ) : (
                                                        <Link
                                                            to={item.path}
                                                            onClick={() => setUserDropdownOpen(false)}
                                                            className="px-3 py-2.5 text-sm text-white hover:bg-blue-50 
                                                            rounded-lg flex items-center space-x-3 transition-all duration-300 
                                                            hover:translate-x-1 hover:text-blue-600 group"
                                                        >
                                                            {item.icon}
                                                            <span className="font-medium">{item.name}</span>
                                                        </Link>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </li>
                        ) : (
                            <li className="list-none">
                                <Link
                                    to="/sign-in"
                                    className="relative px-6 py-2.5 text-white font-bold rounded-lg transition-all duration-300 
                                    bg-blue-600 
                                    hover:bg-blue-700 
                                    shadow-md 
                                    border border-blue-500
                                    transform hover:-translate-y-0.5 hover:scale-105
                                    group overflow-hidden text-sm min-w-[100px] justify-center flex items-center"
                                >
                                    <span className="relative">Log In</span>
                                </Link>
                            </li>
                        )}
                    </div>
                </div>

                {/* ---------- Mobile Menu Header ---------- */}
                <div className="flex items-center justify-between lg:hidden w-full h-[45px] px-2">
                    {/* Left side - User Avatar or Log In */}
                    {user ? (
                        <div className="flex items-center space-x-2">
                            <Link to={"/agent-profile"} className="relative outline-none focus:outline-none">
                                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xs relative border border-blue-500">
                                    {getUserInitials()}
                                </div>
                            </Link>
                        </div>
                    ) : (
                        <Link
                            to="/sign-in"
                            className="text-blue-600 font-medium text-sm hover:text-blue-700 transition-colors duration-300 px-2 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 outline-none focus:outline-none"
                        >
                            Log In
                        </Link>
                    )}

                    {/* Mobile Logo */}
                    <div className="flex justify-center items-center">
                        <Link to="/" className="md:hidden block outline-none focus:outline-none">
                            <img
                                className="w-40"
                                src={banvbrandimg}
                                alt="Brand Logo"
                            />
                        </Link>
                    </div>

                    {/* Hamburger Icon */}
                    <button
                        className="text-2xl text-blue-600 hover:text-blue-700 transition-colors duration-300 
                        bg-blue-50 hover:bg-blue-100 rounded-lg p-1.5 outline-none focus:outline-none"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        {isMobileMenuOpen ? (
                            <FiX className="transform transition-transform duration-300 rotate-90 scale-110" />
                        ) : (
                            <FiMenu className="transform transition-transform duration-300 hover:scale-110" />
                        )}
                    </button>
                </div>
            </div>

            {/* ---------- Mobile Slide Menu (Fixed) ---------- */}
            <div
                className={`fixed top-0 left-0 h-screen w-72 bg-white shadow-2xl z-[100] overflow-hidden
                    ${mounted
                        ? isMobileMenuOpen
                            ? "translate-x-0 transition-transform duration-300 ease-out"
                            : "-translate-x-full transition-transform duration-300 ease-in"
                        : "-translate-x-full"
                    }`}
            >
                {/* Header Section - Fixed at top */}
                <div className="absolute top-0 left-0 right-0 bg-blue-600 text-white shadow-lg z-10">
                    <div className="p-4">
                        <div className="flex items-center justify-between mb-4">
                            
                            <button
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="text-white hover:text-blue-200 transition-colors duration-300 bg-white/10 hover:bg-white/20 rounded-full p-1.5 outline-none focus:outline-none"
                            >
                                <FiX className="w-5 h-5" />
                            </button>
                        </div>

                        {/* User Info */}
                        {user ? (
                            <div className="flex items-center space-x-3">
                                <div className="relative">
                                    <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-base relative border-2 border-white">
                                        {getUserInitials()}
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-white font-semibold text-sm truncate">
                                        {user?.displayName || userProfile?.name || "User"}
                                    </p>
                                    <p className="text-blue-100 text-xs truncate">
                                        {user.email}
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center">
                                <p className="text-base font-semibold mb-2">Welcome!</p>
                                <Link
                                    to="/sign-in"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="inline-block bg-white text-blue-700 px-6 py-2 rounded-full font-bold hover:bg-blue-50 
                                    transition-all duration-300 transform hover:scale-105 shadow-lg text-sm outline-none focus:outline-none"
                                >
                                    Sign In
                                </Link>
                            </div>
                        )}
                    </div>
                </div>

                {/* Menu Items - Scrollable area with top padding for fixed header */}
                <div className="h-full pt-40 pb-16 overflow-y-auto">
                    <div className="p-3">
                        {/* Main Navigation */}
                        <div className="mb-4">
                            <h3 className="text-blue-600 text-xs font-bold uppercase tracking-wider mb-3 px-2 border-b border-gray-200 pb-1">
                                Main Menu
                            </h3>
                            <ul className="space-y-1">
                                {[...leftMenuItems, ...bottomLeftMenuItems].map((item, index) => (
                                    <li key={index}>
                                        <Link
                                            to={item.path}
                                            className="flex items-center space-x-3 px-3 py-3 text-gray-700 hover:bg-blue-50 
                                            rounded-xl transition-all duration-300 group border border-transparent hover:border-blue-200
                                            transform hover:translate-x-1 text-sm outline-none focus:outline-none"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                        >
                                            <span className="text-blue-600">{item.icon}</span>
                                            <span className="font-medium">{item.name}</span>
                                        </Link>
                                    </li>
                                ))}

                                {/* Inbox in Mobile */}
                                <li>
                                    <Link
                                        to="/inbox"
                                        className="flex items-center space-x-3 px-3 py-3 text-blue-600 hover:bg-blue-50 
                                        rounded-xl transition-all duration-300 group border border-transparent hover:border-blue-200
                                        transform hover:translate-x-1 text-sm font-semibold outline-none focus:outline-none"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                    >
                                        <FiMail className="w-4 h-4" />
                                        <span>Inbox</span>
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        {/* Manage Post Section */}
                        <div className="mb-4">
                            <h3 className="text-blue-600 text-xs font-bold uppercase tracking-wider mb-3 px-2 border-b border-gray-200 pb-1">
                                Manage Post
                            </h3>
                            <ul className="space-y-1">
                                {managePostItems.map((item, index) => (
                                    <li key={index}>
                                        <div
                                            onClick={() => {
                                                const canProceed = item.onClick(item);
                                                if (canProceed && item.path !== "#") {
                                                    navigate(item.path);
                                                    setIsMobileMenuOpen(false);
                                                }
                                            }}
                                            className="flex items-center space-x-3 px-3 py-3 text-gray-700 hover:bg-blue-50 
                                            rounded-xl transition-all duration-300 group border border-transparent hover:border-blue-200
                                            transform hover:translate-x-1 text-sm cursor-pointer outline-none focus:outline-none"
                                        >
                                            <span className="text-blue-600">{item.icon}</span>
                                            <span className="font-medium">{item.name}</span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Get Help */}
                        <div className="mb-4">
                            <h3 className="text-blue-600 text-xs font-bold uppercase tracking-wider mb-3 px-2 border-b border-gray-200 pb-1">
                                Support
                            </h3>
                            <ul className="space-y-1">
                                {rightMenuItems.map((item, index) => (
                                    <li key={index}>
                                        <Link
                                            to={item.path}
                                            className="flex items-center space-x-3 px-3 py-3 text-gray-700 hover:bg-blue-50 
                                            rounded-xl transition-all duration-300 group border border-transparent hover:border-blue-200
                                            transform hover:translate-x-1 text-sm outline-none focus:outline-none"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                        >
                                            <span className="text-blue-600">{item.icon}</span>
                                            <span className="font-medium">{item.name}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* User Specific Menu */}
                        {user && (
                            <div className="mb-4">
                                <h3 className="text-blue-600 text-xs font-bold uppercase tracking-wider mb-3 px-2 border-b border-gray-200 pb-1">
                                    Settings
                                </h3>
                                <ul className="space-y-1">
                                    {userMenuItems.map((item, index) => (
                                        <li key={`user-${index}`}>
                                            {item.type === "button" ? (
                                                <button
                                                    onClick={() => {
                                                        item.action();
                                                        setIsMobileMenuOpen(false);
                                                    }}
                                                    className="flex items-center space-x-3 px-3 py-3 text-gray-700 hover:bg-blue-50 
                                                    rounded-xl transition-all duration-300 group border border-transparent hover:border-blue-200
                                                    transform hover:translate-x-1 w-full text-left text-sm outline-none focus:outline-none"
                                                >
                                                    <span className="text-blue-600">{item.icon}</span>
                                                    <span className="font-medium">{item.name}</span>
                                                </button>
                                            ) : (
                                                <Link
                                                    to={item.path}
                                                    className="flex items-center space-x-3 px-3 py-3 text-gray-700 hover:bg-blue-50 
                                                    rounded-xl transition-all duration-300 group border border-transparent hover:border-blue-200
                                                    transform hover:translate-x-1 text-sm outline-none focus:outline-none"
                                                    onClick={() => setIsMobileMenuOpen(false)}
                                                >
                                                    <span className="text-blue-600">{item.icon}</span>
                                                    <span className="font-medium">{item.name}</span>
                                                </Link>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer - Fixed at bottom */}
                <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-gray-50 z-10">
                    <div className="text-center">
                        <p className="text-gray-600 text-xs font-semibold">
                            &copy; 2024 Premium Real Estate
                        </p>
                        <p className="text-gray-500 text-xs mt-0.5">
                            Your Dream Home Awaits
                        </p>
                    </div>
                </div>
            </div>

            {/* Overlay - Fixed backdrop */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[90] lg:hidden transition-all duration-300"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}
        </nav>
    );
};

export default Navbar;