import { useContext, useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
    CountrySelect,
    StateSelect,
    CitySelect,
} from "react-country-state-city";
import "react-country-state-city/dist/react-country-state-city.css";
import Swal from "sweetalert2";
import { authContext } from "../../../../all-contextApi/auth-context/AuthProviderFirebase";
import PageHead from "../../../PageHead";

const ManageSell = () => {
    const { user, profileLoading, userProfile } = useContext(authContext);
    const navigate = useNavigate();

    // Location states
    const [country, setCountry] = useState(null);
    const [currentState, setCurrentState] = useState(null);
    const [currentCity, setCurrentCity] = useState(null);
    const [locationErrors, setLocationErrors] = useState({});
    const [isLocationValid, setIsLocationValid] = useState(false);
    const [isPremiumUser, setIsPremiumUser] = useState(false);
    const [isCheckingPremium, setIsCheckingPremium] = useState(true);

    // 🔥 NEW: Post type selection (normal or boosting)
    const [postType, setPostType] = useState("normal"); // "normal" or "boosting"
    const [selectedBoostingPlan, setSelectedBoostingPlan] = useState(null);

    // Boosting plans
    const boostingPlans = [
        { id: 1, name: "7 Days Boost", price: 5, days: 7, label: "$5/7d" },
        { id: 2, name: "10 Days Boost", price: 8, days: 10, label: "$8/10d" },
        { id: 3, name: "15 Days Boost", price: 10, days: 15, label: "$10/15d" },
        { id: 4, name: "30 Days Boost", price: 15, days: 30, label: "$15/30d" },
    ];

    // Premium required states list
    const premiumRequiredStates = [
        "New York",
        "Nevada",
        "Illinois",
        "California",
        "Florida",
        "Texas"
    ];

    // Existing states
    const [category, setCategory] = useState("");
    const [mapUrl, setMapUrl] = useState("");
    const [formData, setFormData] = useState({
        condition: "new",
        negotiable: false,
        hideNumber: false,
        phoneNumber: "",
        productName: "",
        brand: "",
        price: "",
        description: "",
        images: [],
    });
    const [submitting, setSubmitting] = useState(false);
    const [isDragOver, setIsDragOver] = useState(false);
    const fileInputRef = useRef(null);

    // All categories data
    const categories = [
        {
            group: "Electronics",
            items: [
                "Mobile Phones",
                "Tablets",
                "Laptops",
                "Desktops & Monitors",
                "Smartwatches & Wearables",
                "Headphones & Earbuds",
                "Cameras & Photography",
                "Drones & Accessories",
                "Televisions",
                "Video Games & Consoles",
                "Home Audio & Speakers",
                "Computer Accessories (Keyboards, Mice, Webcams)",
                "Networking Equipment (Routers, Modems)",
                "Other Electronics"
            ]
        },
        {
            group: "Home Improvement & Tools",
            items: [
                "Power Tools",
                "Hand Tools",
                "Hardware & Fasteners",
                "Electrical Equipment",
                "Paints & Supplies",
                "Plumbing Supplies",
                "Lighting Fixtures",
                "Garden Tools",
                "Safety Gear & Equipment",
                "Building Materials",
                "Other Tools & Supplies"
            ]
        },
        {
            group: "Furniture & Home Decor",
            items: [
                "Sofas & Couches",
                "Beds & Mattresses",
                "Chairs & Recliners",
                "Tables & Desks",
                "Wardrobes & Cabinets",
                "Shelves & Storage",
                "Dining Sets",
                "Outdoor Furniture",
                "Home Décor & Art",
                "Rugs, Curtains & Linens",
                "Mirrors & Wall Frames",
                "Office Furniture",
                "Other Furniture"
            ]
        },
        {
            group: "Fashion & Accessories",
            items: [
                "Men's Clothing",
                "Women's Clothing",
                "Kids' Clothing",
                "Shoes (Men / Women / Kids)",
                "Watches",
                "Jewelry",
                "Sunglasses & Eyewear",
                "Bags & Wallets",
                "Hats, Caps & Belts",
                "Traditional Wear",
                "Sportswear & Fitness Gear",
                "Luxury / Designer Brands"
            ]
        },
        {
            group: "Toys, Games & Kids",
            items: [
                "Action Figures & Dolls",
                "Educational Toys",
                "Board Games & Puzzles",
                "Outdoor Play (Bikes, Scooters, Slides)",
                "Baby Gear (Strollers, Car Seats)",
                "Stuffed Toys",
                "Kids Furniture",
                "Video Games (for kids)"
            ]
        },
        {
            group: "Books, Stationery & Office Supplies",
            items: [
                "Books (New / Used / Collectible)",
                "Textbooks & Study Material",
                "Magazines & Comics",
                "Stationery & School Supplies",
                "Office Supplies",
                "Art & Craft Material",
                "Printing & Scanning Equipment"
            ]
        },
        {
            group: "Home & Kitchen Appliances",
            items: [
                "Refrigerators",
                "Washing Machines",
                "Microwaves & Ovens",
                "Mixers & Blenders",
                "Air Conditioners",
                "Fans & Heaters",
                "Dishwashers",
                "Vacuum Cleaners",
                "Coffee Machines",
                "Water Purifiers",
                "Irons & Steamers",
                "Kitchenware & Utensils",
                "Small Appliances (Toasters, Grinders, etc.)"
            ]
        },
        {
            group: "Auto Parts & Accessories",
            items: [
                "Car Accessories (Covers, Mats, etc.)",
                "Bike Accessories",
                "Car Audio Systems",
                "Tires & Rims",
                "Engine Parts & Filters",
                "Car Batteries",
                "Lubricants & Oils",
                "Repair Tools",
                "GPS & Dash Cams"
            ]
        },
        {
            group: "Computers & Software",
            items: [
                "Desktop PCs",
                "Laptops & Netbooks",
                "PC Components (Motherboard, RAM, GPU)",
                "Peripherals (Keyboard, Mouse, Printer)",
                "Software (Windows, Antivirus, Adobe, etc.)",
                "Networking Devices (Router, Switch, Cables)",
                "Cloud & SaaS Licenses",
                "Developer Tools"
            ]
        },
        {
            group: "Cameras & Photography",
            items: [
                "DSLR Cameras",
                "Mirrorless Cameras",
                "Point & Shoot Cameras",
                "Lenses & Filters",
                "Tripods & Stabilizers",
                "Lighting & Studio Equipment",
                "Camera Bags & Accessories"
            ]
        },
        {
            group: "Gaming & Entertainment",
            items: [
                "Gaming Consoles (PlayStation, Xbox, Nintendo)",
                "Games (Digital / Disc)",
                "VR Headsets",
                "Gaming Accessories (Controllers, Chairs)",
                "Board & Card Games",
                "Collectibles (Figures, Posters)"
            ]
        },
        {
            group: "Garden & Outdoor",
            items: [
                "Outdoor Furniture",
                "Plants & Pots",
                "Gardening Tools",
                "Lawn Equipment",
                "Seeds & Fertilizers",
                "BBQ & Grills",
                "Outdoor Lighting",
                "Camping & Hiking Gear"
            ]
        },
        {
            group: "Health, Beauty & Fitness",
            items: [
                "Skincare & Cosmetics",
                "Haircare Products",
                "Perfumes & Fragrances",
                "Vitamins & Supplements",
                "Fitness Equipment (Treadmill, Weights, Yoga Mats)",
                "Health Monitors (Smart Scale, BP Monitor)",
                "Massage & Therapy Tools",
                "Personal Care (Shavers, Trimmers)"
            ]
        },
        {
            group: "Musical Instruments",
            items: [
                "Guitars & Basses",
                "Keyboards & Pianos",
                "Drums & Percussion",
                "Wind Instruments (Flute, Saxophone, etc.)",
                "String Instruments (Violin, Cello)",
                "Studio Equipment (Mixers, Microphones)",
                "DJ Equipment",
                "Instrument Accessories"
            ]
        },
        {
            group: "Pets & Pet Supplies",
            items: [
                "Pet Food",
                "Pet Accessories (Collars, Leashes, Beds)",
                "Pet Grooming Tools",
                "Pet Toys",
                "Aquariums & Fish Supplies",
                "Bird Cages",
                "Small Animal Supplies"
            ]
        },
        {
            group: "Travel & Luggage",
            items: [
                "Suitcases & Bags",
                "Travel Accessories (Locks, Covers)",
                "Backpacks & Duffel Bags",
                "Camping Gear",
                "Travel Gadgets (Power Banks, Adapters)"
            ]
        },
        {
            group: "Art, Collectibles & Antiques",
            items: [
                "Paintings & Prints",
                "Handmade Crafts",
                "Coins & Stamps",
                "Vintage Items",
                "Memorabilia (Sports, Movies, etc.)",
                "Sculptures & Statues",
                "Antique Furniture",
                "Limited Edition Collectibles"
            ]
        },
        {
            group: "Industrial & Business Supplies",
            items: [
                "Industrial Equipment",
                "Safety Gear",
                "Office Furniture",
                "POS Machines",
                "Commercial Kitchen Equipment",
                "Storage & Shelving Units",
                "Lab Instruments",
                "Wholesale Lots"
            ]
        },
        {
            group: "Services Marketplace",
            items: [
                "Repair & Maintenance",
                "Cleaning & Sanitation",
                "Printing & Customization",
                "Tech Setup / Installation",
                "Personal Shopping",
                "Delivery Services"
            ]
        },
        {
            group: "Miscellaneous / Other Items",
            items: [
                "Unlisted / Unique Items",
                "Lost & Found Items",
                "Bulk Clearance Sales",
                "Custom-Made Products",
                "Giveaways & Freebies"
            ]
        }
    ];

    // Check premium status when userProfile loads
    useEffect(() => {
        if (!profileLoading && userProfile) {
            checkPremiumStatus();
        }
    }, [profileLoading, userProfile]);

    // Check if selected location is in premium states
    const isPremiumStateLocation = () => {
        return (
            country?.name === "United States" &&
            currentState?.name &&
            premiumRequiredStates.includes(currentState.name)
        );
    };

    // Check if boosting should be available
    const isBoostingAvailable = () => {
        if (!country || !currentState) return false;

        // Premium users can also use boosting
        if (isPremiumUser) return true;

        // Check if location qualifies for boosting
        if (country.name === "United States") {
            // Premium states require payment, not boosting
            if (premiumRequiredStates.includes(currentState.name)) {
                return false;
            }
            // Other US states get boosting option
            return true;
        }
        // Any other country gets boosting option
        return true;
    };

    const checkPremiumStatus = () => {
        setIsCheckingPremium(true);
        const hasPremiumAccess = userProfile?.sellPostPremiumTicket === true;

        if (hasPremiumAccess) {
            setIsPremiumUser(true);
        } else {
            setIsPremiumUser(false);
        }
        setIsCheckingPremium(false);
    };

    // Validate location whenever any location field changes
    useEffect(() => {
        validateLocation();
    }, [country, currentState, currentCity]);

    const validateLocation = () => {
        const newErrors = {};
        if (!country?.name) {
            newErrors.country = "Country is required";
        }
        if (!currentState?.name) {
            newErrors.state = "State is required";
        }
        setLocationErrors(newErrors);
        const isValid = Object.keys(newErrors).length === 0 &&
            country?.name && currentState?.name;
        setIsLocationValid(isValid);
    };

    const handleCountryChange = (_country) => {
        setCountry(_country);
        setCurrentState(null);
        setCurrentCity(null);
        setPostType("normal");
        setSelectedBoostingPlan(null);
    };

    const handleStateChange = (_state) => {
        setCurrentState(_state);
        setCurrentCity(null);
        setPostType("normal");
        setSelectedBoostingPlan(null);
    };

    const handleCityChange = (_city) => {
        setCurrentCity(_city);
    };

    // Update map URL when location changes
    useEffect(() => {
        if (country?.name && currentState?.name) {
            const locationString = `${currentCity?.name ? currentCity.name + ', ' : ''}${currentState.name}, ${country.name}`;
            const encoded = encodeURIComponent(locationString);
            setMapUrl(
                `https://www.google.com/maps/embed/v1/place?key=AIzaSyCssVqn0VjVEHRmtORKRlXMZq71qaj8tb4&q=${encoded}`
            );
        } else {
            setMapUrl("");
        }
    }, [country, currentState, currentCity]);

    // Show payment required alert (for premium states)
    const showPaymentAlert = () => {
        Swal.fire({
            title: '<div class="text-center">💳<br>Payment Required</div>',
            html: `
                <style>
                    .payment-container {
                        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
                    }
                    .location-highlight {
                        background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
                        border: 2px solid #3b82f6;
                        border-radius: 12px;
                        padding: 16px;
                        text-align: center;
                        margin: 20px 0;
                    }
                    .location-name {
                        font-size: 18px;
                        font-weight: 700;
                        color: #1e40af;
                        margin-bottom: 4px;
                    }
                    .location-desc {
                        font-size: 14px;
                        color: #4b5563;
                    }
                    .price-display {
                        background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
                        border: 2px solid #f59e0b;
                        border-radius: 16px;
                        padding: 20px;
                        text-align: center;
                        margin: 20px 0;
                    }
                    .price-label {
                        font-size: 14px;
                        color: #92400e;
                        margin-bottom: 8px;
                    }
                    .price-amount {
                        font-size: 32px;
                        font-weight: 800;
                        color: #1f2937;
                        line-height: 1;
                    }
                </style>
                <div class="payment-container">
                    <div class="location-highlight">
                        <div class="location-name">${currentState?.name}</div>
                        <div class="location-desc">Premium State, United States</div>
                    </div>
                    
                    <div class="text-center text-gray-700 mb-4">
                        A one-time payment unlocks premium access for this location
                    </div>
                    
                    <div class="price-display">
                        <div class="price-label">ONE-TIME FEE</div>
                        <div class="price-amount">$2.00</div>
                    </div>
                    
                    <div class="text-center text-sm text-gray-500 mt-4">
                        Complete payment to list your product in ${currentState?.name}
                    </div>
                </div>
            `,
            width: 500,
            padding: '2rem',
            showCloseButton: true,
            showCancelButton: true,
            confirmButtonText: "Proceed to Payment",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#3B82F6",
            cancelButtonColor: "#6B7280",
            customClass: {
                confirmButton: '!py-3 !px-6 !rounded-lg !font-bold',
                cancelButton: '!py-3 !px-6 !rounded-lg !font-medium !border !border-gray-300',
                title: '!text-2xl !font-bold !text-gray-800 !mb-2'
            },
            reverseButtons: true,
        }).then((result) => {
            if (result.isConfirmed) {
                navigateToPayment("sellPost", 2);
            }
        });
    };

    // 🔥 NEW: Show boosting plan selection modal (Professional Design)
    const showBoostingPlanSelection = () => {
        const locationString = `${currentCity?.name ? currentCity.name + ', ' : ''}${currentState.name}, ${country.name}`;

        Swal.fire({
            title: '<div class="text-center">Select Boosting Plan</div>',
            html: `
                <style>
                    .boosting-container {
                        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
                    }
                    .plan-grid {
                        display: grid;
                        grid-template-columns: repeat(2, 1fr);
                        gap: 12px;
                        margin: 20px 0;
                    }
                    .plan-card {
                        border: 2px solid #e2e8f0;
                        border-radius: 16px;
                        padding: 20px 16px;
                        cursor: pointer;
                        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                        text-align: center;
                        position: relative;
                        overflow: hidden;
                        background: white;
                    }
                    .plan-card:hover {
                        border-color: #f59e0b;
                        transform: translateY(-2px);
                        box-shadow: 0 10px 25px -5px rgba(245, 158, 11, 0.1);
                    }
                    .plan-card.selected {
                        border-color: #f59e0b;
                        background: linear-gradient(135deg, #fff7ed 0%, #fffbeb 100%);
                        box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.15);
                    }
                    .plan-card input[type="radio"] {
                        display: none;
                    }
                    .plan-icon {
                        width: 48px;
                        height: 48px;
                        background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
                        border-radius: 12px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        margin: 0 auto 12px;
                        color: #d97706;
                        font-size: 24px;
                    }
                    .plan-price {
                        font-size: 24px;
                        font-weight: 800;
                        color: #1f2937;
                        margin: 8px 0;
                        line-height: 1;
                    }
                    .plan-label {
                        font-size: 14px;
                        color: #6b7280;
                        font-weight: 500;
                    }
                    .plan-duration {
                        font-size: 12px;
                        color: #9ca3af;
                        margin-top: 4px;
                    }
                    .best-value {
                        position: absolute;
                        top: -10px;
                        right: -30px;
                        background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
                        color: white;
                        padding: 4px 30px;
                        font-size: 11px;
                        font-weight: 700;
                        transform: rotate(45deg);
                        transform-origin: center;
                    }
                    .benefits {
                        background: #f8fafc;
                        border: 1px solid #e2e8f0;
                        border-radius: 12px;
                        padding: 16px;
                        margin: 20px 0;
                    }
                    .benefit-item {
                        display: flex;
                        align-items: center;
                        margin-bottom: 8px;
                        color: #4b5563;
                        font-size: 14px;
                    }
                    .benefit-icon {
                        color: #10b981;
                        margin-right: 8px;
                        font-size: 16px;
                    }
                </style>
                <div class="boosting-container">
                    <p class="text-gray-600 text-center mb-6">
                        Boost your post visibility in <span class="font-semibold text-blue-600">${locationString}</span>
                    </p>
                    
                    <div class="plan-grid">
                        ${boostingPlans.map((plan, index) => `
                            <label class="plan-card ${selectedBoostingPlan?.id === plan.id ? 'selected' : ''}">
                                <input type="radio" name="boostingPlan" value='${JSON.stringify(plan)}' 
                                       ${selectedBoostingPlan?.id === plan.id ? 'checked' : ''}>
                                <div class="plan-price">$${plan.price}</div>
                                <div class="plan-label">${plan.label}</div>
                                <div class="plan-duration">${plan.days} days</div>
                                ${index === boostingPlans.length - 1 ? '<div class="best-value">BEST VALUE</div>' : ''}
                            </label>
                        `).join('')}
                    </div>
                    
                    <div class="benefits">
                        <div class="benefit-item">
                            <span class="benefit-icon">✓</span>
                            <span>Top placement in search results</span>
                        </div>
                        <div class="benefit-item">
                            <span class="benefit-icon">✓</span>
                            <span>3x more views & clicks</span>
                        </div>
                        <div class="benefit-item">
                            <span class="benefit-icon">✓</span>
                            <span>Priority badge on your listing</span>
                        </div>
                        <div class="benefit-item">
                            <span class="benefit-icon">✓</span>
                            <span>Extended visibility duration</span>
                        </div>
                    </div>
                    
                    <div class="text-center text-sm text-gray-500 mt-4">
                        Select a boosting plan for better visibility
                    </div>
                </div>
            `,
            width: 500,
            padding: '2rem',
            showCloseButton: true,
            showCancelButton: true,
            confirmButtonText: `Continue — $${selectedBoostingPlan?.price || 0}`,
            cancelButtonText: "Back to Normal Post",
            confirmButtonColor: "#F59E0B",
            cancelButtonColor: "#6B7280",
            buttonsStyling: true,
            customClass: {
                confirmButton: '!py-3 !px-6 !rounded-lg !font-bold',
                cancelButton: '!py-3 !px-6 !rounded-lg !font-medium !border !border-gray-300',
                title: '!text-2xl !font-bold !text-gray-800 !mb-2'
            },
            didOpen: () => {
                // Auto-select first plan if none selected
                if (!selectedBoostingPlan) {
                    const firstPlan = boostingPlans[0];
                    setSelectedBoostingPlan(firstPlan);
                    Swal.getConfirmButton().innerHTML = `Continue — $${firstPlan.price}`;
                    document.querySelector('.plan-card').classList.add('selected');
                }

                // Add event listeners to plan selection
                document.querySelectorAll('.plan-card input').forEach(radio => {
                    radio.addEventListener('change', (e) => {
                        const plan = JSON.parse(e.target.value);
                        setSelectedBoostingPlan(plan);
                        Swal.getConfirmButton().innerHTML = `Continue — $${plan.price}`;

                        // Add selection animation
                        document.querySelectorAll('.plan-card').forEach(card => {
                            card.classList.remove('selected');
                        });
                        e.target.closest('.plan-card').classList.add('selected');
                    });
                });

                // Add click handlers for cards
                document.querySelectorAll('.plan-card').forEach(card => {
                    const radio = card.querySelector('input[type="radio"]');
                    card.addEventListener('click', () => {
                        if (!radio.checked) {
                            radio.checked = true;
                            radio.dispatchEvent(new Event('change', { bubbles: true }));
                        }
                    });
                });
            }
        }).then((result) => {
            if (result.isConfirmed) {
                setPostType("boosting");
                navigateToPayment("postBoosting", selectedBoostingPlan.price);
            } else if (result.dismiss === Swal.DismissReason.cancel) {
                setPostType("normal");
                setSelectedBoostingPlan(null);
            }
        });
    };

    // Navigate to payment page
    const navigateToPayment = (paymentType, amount) => {
        const locationString = `${currentCity?.name ? currentCity.name + ', ' : ''}${currentState.name}, ${country.name}`;

        // Prepare navigation data
        const navigationData = {
            paymentType: paymentType,
            amount: amount,
            productName: formData.productName,
            price: formData.price,
            location: locationString,
            category: category,
            country: country.name,
            state: currentState.name,
            city: currentCity?.name || "",
            formData: {
                ...formData,
                category: category,
                country: country.name,
                state: currentState.name,
                city: currentCity?.name || "",
                postType: postType
            }
        };

        // If boosting, add boosting plan info
        if (paymentType === "postBoosting" && selectedBoostingPlan) {
            navigationData.boostingPlan = selectedBoostingPlan;
            navigationData.formData.boostingPlan = selectedBoostingPlan;
        }

        navigate("/payment-page", {
            state: navigationData
        });
    };

    // Check if payment is required
    const requiresPayment = () => {
        // If premium user, no payment required
        if (isPremiumUser) return false;

        // Check if location requires payment
        return isPremiumStateLocation();
    };

    // Existing handleChange function
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === "checkbox" ? checked : value,
        });
    };

    // Existing image handling functions
    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragOver(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragOver(false);

        if (submitting || formData.images.length >= 10) {
            return;
        }

        const files = Array.from(e.dataTransfer.files);
        processFiles(files);
    };

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        processFiles(files);
    };

    const processFiles = (files) => {
        if (formData.images.length + files.length > 10) {
            Swal.fire("Error", "Maximum 10 images allowed", "error");
            return;
        }

        const invalidFiles = files.filter(file => {
            return !file.type.startsWith('image/') || file.size > 10 * 1024 * 1024;
        });

        if (invalidFiles.length > 0) {
            Swal.fire("Error", "Please upload valid image files (JPEG, PNG, etc.) under 10MB each", "error");
            return;
        }

        const newImages = files.map((file) => ({
            file,
            previewUrl: URL.createObjectURL(file),
            isPrimary: formData.images.length === 0 && files.indexOf(file) === 0,
        }));

        setFormData({
            ...formData,
            images: [...formData.images, ...newImages],
        });

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleRemoveImage = (index) => {
        const newImages = [...formData.images];
        const removedImage = newImages[index];

        URL.revokeObjectURL(removedImage.previewUrl);
        newImages.splice(index, 1);

        if (removedImage.isPrimary && newImages.length > 0) {
            newImages[0].isPrimary = true;
        }

        setFormData({ ...formData, images: newImages });
    };

    const handleSetPrimary = (index) => {
        const newImages = formData.images.map((img, i) => ({
            ...img,
            isPrimary: i === index,
        }));
        setFormData({ ...formData, images: newImages });
    };

    const handleDragStart = (e, index) => {
        e.dataTransfer.setData('text/plain', index.toString());
    };

    const handleDragOverReorder = (e) => {
        e.preventDefault();
    };

    const handleDropReorder = (e, targetIndex) => {
        e.preventDefault();
        const sourceIndex = parseInt(e.dataTransfer.getData('text/plain'));

        if (sourceIndex === targetIndex) return;

        const newImages = [...formData.images];
        const [movedImage] = newImages.splice(sourceIndex, 1);
        newImages.splice(targetIndex, 0, movedImage);

        if (sourceIndex === 0 || targetIndex === 0) {
            newImages.forEach((img, i) => {
                img.isPrimary = i === 0;
            });
        }

        setFormData({ ...formData, images: newImages });
    };

    // Updated validateForm to include location validation
    const validateForm = () => {
        if (!category) {
            Swal.fire("Error", "Please select a category", "error");
            return false;
        }
        if (!formData.productName.trim()) {
            Swal.fire("Error", "Please enter product name", "error");
            return false;
        }
        if (requiresBrand && !formData.brand.trim()) {
            Swal.fire("Error", "Please enter brand name for electronics", "error");
            return false;
        }
        if (!formData.price || parseFloat(formData.price) <= 0) {
            Swal.fire("Error", "Please enter a valid price", "error");
            return false;
        }
        if (!formData.phoneNumber.trim()) {
            Swal.fire("Error", "Please enter phone number", "error");
            return false;
        }
        if (formData.images.length === 0) {
            Swal.fire("Error", "Please upload at least one image", "error");
            return false;
        }
        if (!formData.description.trim()) {
            Swal.fire("Error", "Please enter product description", "error");
            return false;
        }
        // New location validation
        if (!isLocationValid) {
            Swal.fire("Error", "Please select country and state for product location", "error");
            return false;
        }
        return true;
    };

    // Reset form function
    const resetForm = () => {
        setCategory("");
        setFormData({
            condition: "new",
            negotiable: false,
            hideNumber: false,
            phoneNumber: "",
            productName: "",
            brand: "",
            price: "",
            description: "",
            images: [],
        });
        // Reset location fields
        setCountry(null);
        setCurrentState(null);
        setCurrentCity(null);
        setPostType("normal");
        setSelectedBoostingPlan(null);

        formData.images.forEach(img => {
            if (img.previewUrl) {
                URL.revokeObjectURL(img.previewUrl);
            }
        });
    };

    // 🔥 UPDATED: Handle Submit with new logic
    const handleSubmit = async (e) => {
        e.preventDefault();

        // Check if user is logged in
        if (!user?.uid) {
            Swal.fire({
                icon: "error",
                title: "Login Required",
                text: "Please login first to sell products",
                confirmButtonText: "Login",
                confirmButtonColor: "#3B82F6",
            });
            return;
        }

        // Validate Firebase UID
        if (!user.uid || user.uid.length < 20) {
            Swal.fire({
                icon: "error",
                title: "Session Error",
                text: "Invalid user session. Please login again.",
                confirmButtonText: "OK",
                confirmButtonColor: "#EF4444",
            });
            return;
        }

        // Wait for any ongoing checks to complete
        if (profileLoading || isCheckingPremium) {
            Swal.fire({
                title: 'Please Wait',
                text: 'Checking your status...',
                icon: 'info',
                timer: 1500,
                showConfirmButton: false
            });
            return;
        }

        // Validate form including location
        if (!validateForm()) {
            return;
        }

        // Build location string
        const locationString = `${currentCity?.name ? currentCity.name + ', ' : ''}${currentState.name}, ${country.name}`;

        // 🔥 NEW LOGIC: Check what type of post this is
        const boostingAvailable = isBoostingAvailable();

        // Case 1: Premium state requires payment (for non-premium users)
        if (requiresPayment()) {
            showPaymentAlert();
            return;
        }

        // Case 2: Boosting available - ask user to choose post type
        if (boostingAvailable) {
            Swal.fire({
                title: '<div class="text-center">Choose Post Type</div>',
                html: `
                    <style>
                        .selection-container {
                            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
                        }
                        .post-types {
                            margin: 24px 0;
                        }
                        .type-card {
                            border: 2px solid #e2e8f0;
                            border-radius: 16px;
                            padding: 24px 20px;
                            margin-bottom: 16px;
                            cursor: pointer;
                            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                            background: white;
                            position: relative;
                        }
                        .type-card:hover {
                            border-color: #3b82f6;
                            transform: translateY(-2px);
                            box-shadow: 0 10px 25px -5px rgba(59, 130, 246, 0.1);
                        }
                        .type-header {
                            display: flex;
                            align-items: flex-start;
                            justify-content: space-between;
                            margin-bottom: 16px;
                        }
                        .type-icon {
                            width: 56px;
                            height: 56px;
                            border-radius: 14px;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            font-size: 28px;
                            flex-shrink: 0;
                        }
                        .type-info {
                            flex: 1;
                            margin-left: 16px;
                        }
                        .type-title {
                            font-size: 18px;
                            font-weight: 700;
                            color: #1f2937;
                            margin-bottom: 4px;
                        }
                        .type-desc {
                            font-size: 14px;
                            color: #6b7280;
                            line-height: 1.5;
                        }
                        .type-price {
                            text-align: right;
                        }
                        .price-amount {
                            font-size: 24px;
                            font-weight: 800;
                            color: #059669;
                            line-height: 1;
                        }
                        .price-label {
                            font-size: 12px;
                            color: #6b7280;
                            margin-top: 4px;
                        }
                        .type-features {
                            background: #f8fafc;
                            border-radius: 12px;
                            padding: 16px;
                            margin-top: 16px;
                            border: 1px solid #e2e8f0;
                        }
                        .feature-item {
                            display: flex;
                            align-items: center;
                            margin-bottom: 8px;
                            font-size: 13px;
                            color: #4b5563;
                        }
                        .feature-icon {
                            width: 20px;
                            height: 20px;
                            border-radius: 50%;
                            background: #e5e7eb;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            margin-right: 10px;
                            font-size: 12px;
                            color: #6b7280;
                            flex-shrink: 0;
                        }
                        .recommended {
                            position: absolute;
                            top: -10px;
                            left: 50%;
                            transform: translateX(-50%);
                            background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
                            color: white;
                            padding: 4px 16px;
                            border-radius: 20px;
                            font-size: 11px;
                            font-weight: 700;
                            text-transform: uppercase;
                            letter-spacing: 0.5px;
                        }
                    </style>
                    <div class="selection-container">
                        <p class="text-gray-600 text-center mb-6">
                            How would you like to post in <span class="font-semibold text-blue-600">${locationString}</span>?
                        </p>
                        
                        <div class="post-types">
                            <!-- Normal Post Card -->
                            <div class="type-card" id="normal-post">
                                <div class="type-header">
                                    
                                    <div class="type-info">
                                        <div class="type-title">Free Normal Post</div>
                                        <div class="type-desc">
                                            Basic listing with standard visibility. Your post will appear in regular search results.
                                        </div>
                                    </div>
                                    <div class="type-price">
                                        <div class="price-amount">$0</div>
                                        <div class="price-label">FREE</div>
                                    </div>
                                </div>
                                <div class="type-features">
                                    <div class="feature-item">
                                        <span class="feature-icon">✓</span>
                                        <span>Standard search placement</span>
                                    </div>
                                    <div class="feature-item">
                                        <span class="feature-icon">✓</span>
                                        <span>Basic visibility for 30 days</span>
                                    </div>
                                    <div class="feature-item">
                                        <span class="feature-icon">✓</span>
                                        <span>Email notifications for inquiries</span>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- Boosted Post Card -->
                            <div class="type-card" id="boosting-post">
                                <div class="type-header">
                                    
                                    <div class="type-info">
                                        <div class="type-title">Boosted Post</div>
                                        <div class="type-desc">
                                            Premium visibility with top placement. Get more views, clicks, and faster sales.
                                        </div>
                                    </div>
                                    <div class="type-price">
                                        <div class="price-amount">From $5</div>
                                        <div class="price-label">SELECT PLAN</div>
                                    </div>
                                </div>
                                <div class="recommended">RECOMMENDED</div>
                                <div class="type-features">
                                    <div class="feature-item">
                                        
                                        <span><strong>Top placement</strong> in search results</span>
                                    </div>
                                    <div class="feature-item">
                                        
                                        <span><strong>3x more views</strong> than normal posts</span>
                                    </div>
                                    <div class="feature-item">
                                        
                                        <span><strong>Priority badge</strong> for credibility</span>
                                    </div>
                                    <div class="feature-item">
                                        
                                        <span><strong>Choose duration</strong> (7-30 days)</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `,
                showCancelButton: false,
                showConfirmButton: false,
                width: 600,
                padding: '2rem',
                customClass: {
                    title: '!text-2xl !font-bold !text-gray-800 !mb-2'
                },
                allowOutsideClick: false,
                didOpen: () => {
                    document.getElementById('normal-post').addEventListener('click', () => {
                        setPostType("normal");
                        setSelectedBoostingPlan(null);
                        Swal.close();
                        handleNormalPost();
                    });

                    document.getElementById('boosting-post').addEventListener('click', () => {
                        Swal.close();
                        showBoostingPlanSelection();
                    });
                }
            });
            return;
        }

        // Case 3: Premium user or location doesn't qualify for boosting - just confirm location
        handleNormalPost();
    };

    // Handle normal post submission
    const handleNormalPost = async () => {
        const locationString = `${currentCity?.name ? currentCity.name + ', ' : ''}${currentState.name}, ${country.name}`;

        const { value: confirmed } = await Swal.fire({
            title: "Confirm Product Location",
            html: `
            <div class="text-left">
                <p class="text-sm text-gray-600 mb-3">Is this your product location?</p>
                <div class="p-3 bg-gray-50 border-gray-200 border rounded-lg mb-4">
                    <p class="font-semibold text-gray-800 text-lg">${locationString}</p>
                </div>
                <div id="map-preview" style="height: 200px; border-radius: 8px; overflow: hidden; border: 1px solid #ccc;">
                    ${mapUrl ? `<iframe width="100%" height="100%" src="${mapUrl}" allowfullscreen></iframe>` : '<div class="flex items-center justify-center h-full bg-gray-100 text-gray-500">Map preview</div>'}
                </div>
                <p class="text-xs text-gray-500 mt-2">This location will be shown to potential buyers</p>
            </div>
        `,
            focusConfirm: false,
            showCancelButton: true,
            confirmButtonText: "Upload Post",
            cancelButtonText: "Change Location",
            confirmButtonColor: "#10B981",
            cancelButtonColor: "#6B7280",
        });

        if (!confirmed) {
            return; // User wants to change location
        }

        // Submit the post
        await submitPost("normal");
    };

    // Submit post to backend
    const submitPost = async (type = "normal") => {
        setSubmitting(true);

        const locationString = `${currentCity?.name ? currentCity.name + ', ' : ''}${currentState.name}, ${country.name}`;

        // Prepare form data for backend
        const formPayload = new FormData();
        formPayload.append("category", category);
        formPayload.append("condition", formData.condition);
        formPayload.append("productName", formData.productName.trim());

        if (requiresBrand) {
            formPayload.append("brand", formData.brand.trim());
        } else {
            formPayload.append("brand", "");
        }

        formPayload.append("price", formData.price);
        formPayload.append("negotiable", formData.negotiable.toString());
        formPayload.append("phoneNumber", formData.phoneNumber.trim());
        formPayload.append("hideNumber", formData.hideNumber.toString());
        formPayload.append("description", formData.description.trim());
        formPayload.append("userId", user.uid);
        formPayload.append("location", locationString);
        formPayload.append("email", userProfile.email);

        // Add individual location components
        formPayload.append("country", country.name);
        formPayload.append("state", currentState.name);
        formPayload.append("city", currentCity?.name || "");
        formPayload.append("isPremiumUser", isPremiumUser.toString());
        formPayload.append("postType", type);

        // If boosting post, add boosting info
        if (type === "boosting" && selectedBoostingPlan) {
            formPayload.append("boostingPlanId", selectedBoostingPlan.id.toString());
            formPayload.append("boostingPlanName", selectedBoostingPlan.name);
            formPayload.append("boostingPlanPrice", selectedBoostingPlan.price.toString());
            formPayload.append("boostingPlanDays", selectedBoostingPlan.days.toString());
        }

        // Append images
        formData.images.forEach((img) => {
            formPayload.append("images", img.file);
        });


        try {
            const res = await fetch("https://zilloway-server-with-ver.vercel.app/api/post-sell-product", {
                method: "POST",
                body: formPayload,
            });

            const data = await res.json();

            await Swal.close();
            setSubmitting(false);

            if (res.ok && data.status === "success") {
                const productId = data.payload?._id || data.productId;

                // Update premium ticket to false if premium user
                if (isPremiumUser && type === "normal") {
                    try {
                        await fetch("https://zilloway-server-with-ver.vercel.app/api/post-sell-product/update-premium-ticket", {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json",
                            },
                            body: JSON.stringify({
                                firebaseUid: user.uid
                            })
                        });
                    } catch (updateError) {
                        console.error("❌ Error updating premium ticket:", updateError);
                    }
                }

                if (productId) {
                    Swal.fire({
                        icon: "success",
                        title: "Product Listed Successfully! ",
                        html: `
                        <div class="text-left space-y-3">
                            <p class="text-lg">Your product <strong>"${formData.productName}"</strong> is under review. It takes up to 4 hours!</p>
                            ${type === "boosting" ? `
                            <div class="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                <h4 class="font-semibold text-blue-800 mb-2">Boosting Active:</h4>
                                <p class="text-blue-700">Your post will be boosted for ${selectedBoostingPlan.days} days with premium visibility!</p>
                            </div>
                            ` : ''}
                        </div>
                    `,
                        showConfirmButton: false,
                        timer: 2000,
                        timerProgressBar: true,
                    }).then(() => {
                        navigate(`/sell-product/${productId}`);
                    });
                } else {
                    Swal.fire({
                        icon: "success",
                        title: "Product Listed!",
                        confirmButtonText: "View My Products",
                        confirmButtonColor: "#10B981",
                    }).then((result) => {
                        if (result.isConfirmed) {
                            navigate("/my-products");
                        } else {
                            resetForm();
                        }
                    });
                }

                resetForm();

            } else {
                const errorMessage = data.message || "Failed to submit product.";
                Swal.fire({
                    icon: "error",
                    title: "Submission Failed",
                    text: errorMessage,
                    confirmButtonText: "Try Again",
                    confirmButtonColor: "#EF4444",
                });
            }
        } catch (err) {
            console.error("❌ Network error:", err);
            await Swal.close();
            setSubmitting(false);

            Swal.fire({
                icon: "error",
                title: "Connection Error",
                text: "Unable to connect to server. Please try again.",
                confirmButtonText: "Retry",
                confirmButtonColor: "#EF4444",
            });
        }
    };

    // Clean up object URLs when component unmounts
    useEffect(() => {
        return () => {
            formData.images.forEach(img => {
                if (img.previewUrl) {
                    URL.revokeObjectURL(img.previewUrl);
                }
            });
        };
    }, [formData.images]);

    // Check if selected category requires brand field
    const requiresBrand = category && categories.some(catGroup =>
        catGroup.items.includes(category) &&
        (catGroup.group.includes("Electronics") ||
            catGroup.group.includes("Computers") ||
            catGroup.group.includes("Cameras") ||
            catGroup.group.includes("Gaming") ||
            catGroup.group.includes("Mobile"))
    );

    // Show loading while checking premium status
    if (profileLoading || isCheckingPremium) {
        return (
            <div className="min-h-screen bg-gray-50 py-8 flex items-center justify-center">
                <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow">
                    <div className="flex flex-col items-center justify-center py-10">
                        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="text-gray-600">Checking your premium status...</p>
                        <p className="text-sm text-gray-500 mt-2">Please wait while we verify your access</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <PageHead
                title="zylowhub | post-product-for-sell"
            />
            <div className="md:max-w-4xl mx-auto px-1 md:px-4 sm:px-6 lg:px-8">
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                    {/* Header */}
                    <div className="bg-linear-to-r from-blue-600 to-blue-700 px-8 py-6 text-white">
                        <h1 className="text-3xl font-bold">Sell Your Product</h1>
                        <p className="text-blue-100 mt-2">Reach thousands of buyers by listing your product</p>
                    </div>

                    <div className="px-2 md:p-8">
                        {/* Premium User Badge */}
                        {isPremiumUser && (
                            <div className="mb-6 p-3 rounded-lg text-center bg-linear-to-r from-purple-500 to-blue-500 text-white">
                                <div className="flex items-center justify-center gap-2">
                                    <span className="text-xl">💎</span>
                                    <span className="font-bold">PREMIUM SELLER</span>
                                    <span className="text-xl">✨</span>
                                </div>
                                <p className="text-sm opacity-90 mt-1">
                                    You have premium access! All locations unlocked including {premiumRequiredStates.join(", ")}
                                </p>
                            </div>
                        )}

                        {/* Location based notices */}
                        {country?.name === "United States" && currentState?.name && (
                            <div className="mb-6">
                                {premiumRequiredStates.includes(currentState.name) ? (
                                    !isPremiumUser ? (
                                        <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
                                            <div className="flex items-start">
                                                <span className="text-blue-600 mr-2">💳</span>
                                                <div>
                                                    <h3 className="text-sm font-medium text-blue-800">
                                                        Premium Location: {currentState.name}
                                                    </h3>
                                                    <p className="text-sm text-blue-700">
                                                        One-time $2 payment required to sell in {currentState.name}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="p-3 bg-purple-50 border border-purple-200 rounded-md">
                                            <div className="flex items-start">
                                                <span className="text-purple-600 mr-2">🎉</span>
                                                <div>
                                                    <h3 className="text-sm font-medium text-purple-800">
                                                        Premium Access Active
                                                    </h3>
                                                    <p className="text-sm text-purple-700">
                                                        You can sell in {currentState.name} with your premium account
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                ) : (
                                    <div className="p-3 bg-green-50 border border-green-200 rounded-md">
                                        <div className="flex items-start">
                                            <span className="text-green-600 mr-2">🎯</span>
                                            <div>
                                                <h3 className="text-sm font-medium text-green-800">
                                                    Great Location for Selling!
                                                </h3>
                                                <p className="text-sm text-green-700">
                                                    Free listing available. Consider boosting for better visibility!
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Category Selection */}
                        <div className="mb-8">
                            <label className="block text-xl font-semibold mb-4 text-gray-800">
                                What are you selling? *
                            </label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full border-2 border-gray-300 rounded-xl px-5 py-4 text-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                disabled={submitting}
                            >
                                <option value="">-- Select Product Category --</option>
                                {categories.map((categoryGroup, groupIndex) => (
                                    <optgroup
                                        key={groupIndex}
                                        label={categoryGroup.group}
                                        className="font-semibold text-gray-800"
                                    >
                                        {categoryGroup.items.map((item, itemIndex) => (
                                            <option
                                                key={`${groupIndex}-${itemIndex}`}
                                                value={item}
                                                className="text-gray-600 py-2"
                                            >
                                                {item}
                                            </option>
                                        ))}
                                    </optgroup>
                                ))}
                            </select>
                        </div>

                        {category && (
                            <form onSubmit={handleSubmit} className="space-y-8">
                                {/* Location Selection */}
                                <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                                    <h3 className="text-xl font-semibold mb-4 text-gray-800">Product Location *</h3>
                                    <p className="text-sm text-gray-600 mb-4">Where is this product located? This will be shown to potential buyers.</p>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div data-error={!!locationErrors.country}>
                                            <label className="block text-sm font-medium text-gray-700">
                                                Country <span className="text-red-500">*</span>
                                            </label>
                                            <CountrySelect
                                                onChange={handleCountryChange}
                                                placeHolder="Select Country"
                                                className={locationErrors.country ? "border-red-500" : ""}
                                            />
                                            {locationErrors.country && (
                                                <p className="text-red-500 text-xs mt-1">{locationErrors.country}</p>
                                            )}
                                        </div>

                                        <div data-error={!!locationErrors.state}>
                                            <label className="block text-sm font-medium text-gray-700">
                                                State <span className="text-red-500">*</span>
                                            </label>
                                            <StateSelect
                                                countryid={country?.id}
                                                onChange={handleStateChange}
                                                placeHolder="Select State"
                                                className={locationErrors.state ? "border-red-500" : ""}
                                            />
                                            {locationErrors.state && (
                                                <p className="text-red-500 text-xs mt-1">{locationErrors.state}</p>
                                            )}

                                            {/* Payment/Boosting Indicator */}
                                            {country?.name === "United States" && currentState?.name && (
                                                <div className="mt-1">
                                                    {premiumRequiredStates.includes(currentState.name) ? (
                                                        !isPremiumUser ? (
                                                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                                💳 Payment Required
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                                                🎉 Premium Access
                                                            </span>
                                                        )
                                                    ) : (
                                                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                            ✅ Free + Boosting Available
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">
                                                City
                                            </label>
                                            <CitySelect
                                                countryid={country?.id}
                                                stateid={currentState?.id}
                                                onChange={handleCityChange}
                                                placeHolder="Select City"
                                            />
                                            <p className="text-xs text-gray-500 mt-1">
                                                Optional
                                            </p>
                                        </div>
                                    </div>

                                    {/* Location Status */}
                                    <div className="mt-4 p-3 rounded-md bg-gray-50 border border-gray-200">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium text-gray-700">
                                                Location Status:
                                            </span>
                                            <span className={`text-sm font-semibold ${isLocationValid ? "text-green-600" : "text-red-600"}`}>
                                                {isLocationValid ? "Location Set" : "Select Country & State"}
                                            </span>
                                        </div>

                                        {/* Selected Location Preview */}
                                        {isLocationValid && (
                                            <div className={`mt-2 p-2 rounded-md ${country?.name === "United States" &&
                                                premiumRequiredStates.includes(currentState?.name) &&
                                                !isPremiumUser ?
                                                'bg-blue-50 border-blue-200' :
                                                'bg-gray-50 border-gray-200'
                                                } border`}>
                                                <p className={`text-sm ${country?.name === "United States" &&
                                                    premiumRequiredStates.includes(currentState?.name) &&
                                                    !isPremiumUser ?
                                                    'text-blue-700' : 'text-gray-700'
                                                    }`}>
                                                    <strong>Selected Location:</strong> {currentCity?.name ? `${currentCity.name}, ` : ''}{currentState.name}, {country.name}
                                                </p>
                                                {country?.name === "United States" &&
                                                    premiumRequiredStates.includes(currentState?.name) &&
                                                    !isPremiumUser && (
                                                        <p className="text-xs text-blue-600 mt-1">
                                                            💳 One-time $2 payment required for {currentState?.name}
                                                        </p>
                                                    )}
                                                {country?.name === "United States" &&
                                                    !premiumRequiredStates.includes(currentState?.name) &&
                                                    !isPremiumUser && (
                                                        <p className="text-xs text-green-600 mt-1">
                                                            ✅ Free listing available. Boosting options will be shown.
                                                        </p>
                                                    )}
                                            </div>
                                        )}

                                        {/* Premium User Notice */}
                                        {isPremiumUser && isLocationValid && (
                                            <div className="mt-2 p-2 bg-purple-50 border border-purple-200 rounded-md">
                                                <div className="flex items-center">
                                                    <span className="text-purple-600 mr-2">🎉</span>
                                                    <span className="text-sm font-medium text-purple-700">
                                                        Premium access granted for all locations
                                                    </span>
                                                </div>
                                            </div>
                                        )}

                                        {/* Selected Boosting Plan */}
                                        {selectedBoostingPlan && (
                                            <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded-md">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center">
                                                        <span className="text-yellow-600 mr-2">🚀</span>
                                                        <span className="text-sm font-medium text-yellow-700">
                                                            Boosting selected: {selectedBoostingPlan.name} (${selectedBoostingPlan.price})
                                                        </span>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setSelectedBoostingPlan(null);
                                                            setPostType("normal");
                                                        }}
                                                        className="text-xs text-red-600 hover:text-red-800"
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Product Basic Info */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    {/* Condition */}
                                    <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                                        <span className="block text-lg font-semibold mb-4 text-gray-800">Product Condition *</span>
                                        <div className="space-y-3">
                                            <label className="flex items-center gap-4 p-3 bg-white rounded-lg border border-gray-300 hover:border-blue-500 transition-colors cursor-pointer">
                                                <input
                                                    type="radio"
                                                    name="condition"
                                                    value="new"
                                                    checked={formData.condition === "new"}
                                                    onChange={handleChange}
                                                    className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                                                    disabled={submitting}
                                                />
                                                <div>
                                                    <span className="font-medium text-gray-800">New</span>
                                                    <p className="text-sm text-gray-600 mt-1">Brand new, never used</p>
                                                </div>
                                            </label>
                                            <label className="flex items-center gap-4 p-3 bg-white rounded-lg border border-gray-300 hover:border-blue-500 transition-colors cursor-pointer">
                                                <input
                                                    type="radio"
                                                    name="condition"
                                                    value="used"
                                                    checked={formData.condition === "used"}
                                                    onChange={handleChange}
                                                    className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                                                    disabled={submitting}
                                                />
                                                <div>
                                                    <span className="font-medium text-gray-800">Used - Like New</span>
                                                    <p className="text-sm text-gray-600 mt-1">Gently used, excellent condition</p>
                                                </div>
                                            </label>
                                            <label className="flex items-center gap-4 p-3 bg-white rounded-lg border border-gray-300 hover:border-blue-500 transition-colors cursor-pointer">
                                                <input
                                                    type="radio"
                                                    name="condition"
                                                    value="refurbished"
                                                    checked={formData.condition === "refurbished"}
                                                    onChange={handleChange}
                                                    className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                                                    disabled={submitting}
                                                />
                                                <div>
                                                    <span className="font-medium text-gray-800">Refurbished</span>
                                                    <p className="text-sm text-gray-600 mt-1">Professionally restored</p>
                                                </div>
                                            </label>
                                        </div>
                                    </div>

                                    {/* Price & Negotiable */}
                                    <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                                        <div className="space-y-6">
                                            <div>
                                                <label className="block text-lg font-semibold mb-3 text-gray-800">Price Details *</label>
                                                <div className="relative">
                                                    <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 text-xl">$</span>
                                                    <input
                                                        type="number"
                                                        name="price"
                                                        placeholder="0.00"
                                                        onChange={handleChange}
                                                        className="w-full pl-10 pr-4 border-2 border-gray-300 rounded-xl px-4 py-4 text-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                                        value={formData.price}
                                                        required
                                                        disabled={submitting}
                                                        min="0"
                                                        step="0.01"
                                                    />
                                                </div>
                                            </div>
                                            <label className="flex items-center gap-4 p-4 bg-white rounded-lg border border-gray-300 hover:border-blue-500 transition-colors cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    name="negotiable"
                                                    checked={formData.negotiable}
                                                    onChange={handleChange}
                                                    className="w-5 h-5 text-blue-600 focus:ring-blue-500 rounded"
                                                    disabled={submitting}
                                                />
                                                <div>
                                                    <span className="font-medium text-gray-800">Price is negotiable</span>
                                                    <p className="text-sm text-gray-600 mt-1">Buyers can make offers</p>
                                                </div>
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                {/* Product Details */}
                                <div className="space-y-6">
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-lg font-semibold mb-3 text-gray-800">Product Name *</label>
                                            <input
                                                type="text"
                                                name="productName"
                                                placeholder="e.g., Samsung Galaxy S23 Ultra 5G"
                                                onChange={handleChange}
                                                className="w-full border-2 border-gray-300 rounded-xl px-5 py-4 text-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                                value={formData.productName}
                                                required
                                                disabled={submitting}
                                            />
                                        </div>

                                        {requiresBrand && (
                                            <div>
                                                <label className="block text-lg font-semibold mb-3 text-gray-800">Brand Name *</label>
                                                <input
                                                    type="text"
                                                    name="brand"
                                                    placeholder="e.g., Samsung, Apple, Sony"
                                                    onChange={handleChange}
                                                    className="w-full border-2 border-gray-300 rounded-xl px-5 py-4 text-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                                    value={formData.brand}
                                                    required
                                                    disabled={submitting}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Contact Information */}
                                <div className="bg-blue-50 p-6 rounded-xl border border-blue-200">
                                    <h3 className="text-xl font-semibold mb-4 text-blue-800">Contact Information</h3>

                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label>
                                            <input
                                                type="tel"
                                                name="phoneNumber"
                                                placeholder="Enter your phone number"
                                                onChange={handleChange}
                                                className="w-full border-2 border-gray-300 rounded-xl px-5 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                                value={formData.phoneNumber}
                                                required
                                                disabled={submitting}
                                            />
                                        </div>

                                        <label className="flex items-center gap-4 p-4 bg-white rounded-lg border border-gray-300 hover:border-blue-500 transition-colors cursor-pointer">
                                            <input
                                                type="checkbox"
                                                name="hideNumber"
                                                checked={formData.hideNumber}
                                                onChange={handleChange}
                                                className="w-5 h-5 text-blue-600 focus:ring-blue-500 rounded"
                                                disabled={submitting}
                                            />
                                            <div>
                                                <span className="font-medium text-gray-800">Hide my phone number from public</span>
                                                <p className="text-sm text-gray-600 mt-1">Buyers will contact you through the platform</p>
                                            </div>
                                        </label>
                                    </div>
                                </div>

                                {/* Image Upload */}
                                <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                                    <label className="block text-xl font-semibold mb-4 text-gray-800">
                                        Product Images ({formData.images.length}/10) *
                                    </label>

                                    <div
                                        className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${isDragOver
                                            ? 'border-blue-500 bg-blue-50'
                                            : 'border-gray-300 hover:border-blue-400'
                                            } ${(submitting || formData.images.length >= 10) ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        onDragOver={handleDragOver}
                                        onDragLeave={handleDragLeave}
                                        onDrop={handleDrop}
                                    >
                                        <input
                                            type="file"
                                            multiple
                                            accept="image/*"
                                            onChange={handleImageChange}
                                            className="hidden"
                                            id="image-upload"
                                            disabled={submitting || formData.images.length >= 10}
                                            ref={fileInputRef}
                                        />
                                        <label
                                            htmlFor="image-upload"
                                            className={`cursor-pointer ${(submitting || formData.images.length >= 10) ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        >
                                            <div className="flex flex-col items-center justify-center space-y-4">
                                                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                                                    <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                    </svg>
                                                </div>
                                                <div>
                                                    <p className="text-lg font-medium text-gray-700">
                                                        {isDragOver ? "Drop images here" : "Click to upload or drag & drop"}
                                                    </p>
                                                    <p className="text-sm text-gray-500 mt-1">PNG, JPG, JPEG up to 10MB each</p>
                                                    <p className="text-sm text-blue-600 mt-2">First image will be the main photo</p>
                                                </div>
                                            </div>
                                        </label>
                                    </div>

                                    {formData.images.length > 0 && (
                                        <div className="mt-6">
                                            <p className="text-sm text-gray-600 mb-4">
                                                Drag to reorder. First image is your main display photo.
                                            </p>
                                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                                {formData.images.map((img, i) => (
                                                    <div
                                                        key={i}
                                                        className={`relative group border-3 rounded-xl overflow-hidden transition-all duration-200 hover:shadow-lg cursor-move ${img.isPrimary ? 'border-green-500 ring-2 ring-green-500' : 'border-gray-300'
                                                            }`}
                                                        draggable
                                                        onDragStart={(e) => handleDragStart(e, i)}
                                                        onDragOver={handleDragOverReorder}
                                                        onDrop={(e) => handleDropReorder(e, i)}
                                                    >
                                                        <img
                                                            src={img.previewUrl}
                                                            alt={`Preview ${i + 1}`}
                                                            className="w-full h-32 object-cover"
                                                        />

                                                        {img.isPrimary && (
                                                            <span className="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                                                                Main
                                                            </span>
                                                        )}

                                                        <div className="absolute top-2 right-2">
                                                            <span className="bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded-full">
                                                                {i + 1}
                                                            </span>
                                                        </div>

                                                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-70 transition-all duration-200 flex items-center justify-center space-x-2 opacity-0 group-hover:opacity-100">
                                                            {!img.isPrimary && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleSetPrimary(i)}
                                                                    className="bg-blue-600 text-white text-xs px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                                                                    disabled={submitting}
                                                                >
                                                                    Set Main
                                                                </button>
                                                            )}
                                                            <button
                                                                type="button"
                                                                onClick={() => handleRemoveImage(i)}
                                                                className="bg-red-600 text-white text-xs px-3 py-2 rounded-lg hover:bg-red-700 transition-colors font-medium"
                                                                disabled={submitting}
                                                            >
                                                                Remove
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Description */}
                                <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                                    <label className="block text-xl font-semibold mb-4 text-gray-800">Product Description *</label>
                                    <textarea
                                        name="description"
                                        placeholder="Describe your product in detail. Include features, condition, reason for selling, and any other important information that buyers should know..."
                                        onChange={handleChange}
                                        rows="8"
                                        className="w-full border-2 border-gray-300 rounded-xl px-5 py-4 text-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-vertical"
                                        value={formData.description}
                                        required
                                        disabled={submitting}
                                    ></textarea>
                                    <p className="text-sm text-gray-500 mt-2">
                                        {formData.description.length}/2000 characters
                                    </p>
                                </div>

                                {/* Submit Button */}
                                <div className={`bg-linear-to-r p-1 rounded-2xl shadow-lg ${selectedBoostingPlan ? 'from-yellow-500 to-yellow-600' :
                                    country?.name === "United States" && premiumRequiredStates.includes(currentState?.name) && !isPremiumUser ? 'from-blue-600 to-blue-700' :
                                        'from-blue-600 to-blue-700'
                                    }`}>
                                    <button
                                        type="submit"
                                        disabled={submitting || !isLocationValid}
                                        className={`w-full py-5 px-6 rounded-xl font-bold text-xl transition-all duration-200 ${submitting || !isLocationValid
                                            ? 'bg-gray-400 cursor-not-allowed'
                                            : 'bg-white hover:bg-blue-50 transform hover:scale-[1.02]'
                                            } shadow-lg ${selectedBoostingPlan ? 'text-yellow-700' :
                                                country?.name === "United States" && premiumRequiredStates.includes(currentState?.name) && !isPremiumUser ? 'text-blue-700' :
                                                    'text-blue-700'
                                            }`}
                                    >
                                        {submitting ? (
                                            <div className="flex items-center justify-center space-x-3">
                                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                                                <span className="text-blue-600">Publishing Your Product...</span>
                                            </div>
                                        ) : (
                                            <div className="flex items-center justify-center space-x-3">
                                                {selectedBoostingPlan ? (
                                                    <>
                                                        <span>🚀 Boost Post for</span>
                                                        <span className="text-2xl">${selectedBoostingPlan.price}</span>
                                                    </>
                                                ) : country?.name === "United States" && premiumRequiredStates.includes(currentState?.name) && !isPremiumUser ? (
                                                    <>
                                                        <span>💳 Need Payment for</span>
                                                        <span className="text-2xl">$2</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <span>🚀 List Product for</span>
                                                        <span className="text-2xl">${formData.price || '0'}</span>
                                                    </>
                                                )}
                                            </div>
                                        )}
                                    </button>
                                </div>

                                {/* Form Status */}
                                {submitting && (
                                    <div className="text-center">
                                        <p className="text-sm text-gray-500">
                                            Please don't close this page while we upload your product...
                                        </p>
                                    </div>
                                )}
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ManageSell;