import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import propertyImg from '../../assets/rental-image/rentalImage.jpg';
import PopeupGetNameNum from '../popup-getname-num-page/PopeupGetNameNum';
import { authContext } from '../../all-contextApi/auth-context/AuthProviderFirebase';


const Properties = () => {
    const { user, userProfile, loading, profileLoading } = useContext(authContext);
    const [isPopupOpen, setIsPopupOpen] = useState(false);
    const navigate = useNavigate();

    (userProfile);

    // Combined loading state
    const isLoading = loading || profileLoading;

    // Authentication check effect
    useEffect(() => {
        if (!user || isLoading) {
            return;
        }

        // যখন profile loading শেষ হয়েছে এবং userProfile available
        if (!userProfile?.phoneNumber) {
            // phoneNumber না থাকলে কিছু করতে চাইলে এখানে লিখুন
        } else {
            // phoneNumber থাকলে কিছু করতে চাইলে এখানে লিখুন
        }
    }, [user, userProfile, isLoading, navigate]);

    const openPopup = () => {
        // user নাই মানে লগইন করে নাই
        if (!user) {
            Swal.fire({
                icon: 'warning',
                title: 'You must be login before post',
                text: 'Please login to continue.',
                confirmButtonText: 'OK',
            }).then((result) => {
                if (result.isConfirmed) {
                    navigate("/sign-in");
                }
            });
            return;
        }

        // যদি এখনও loading চলছে
        if (isLoading) {
            Swal.fire({
                icon: 'info',
                title: 'Please wait...',
                text: 'Loading your profile information.',
                showConfirmButton: false,
                allowOutsideClick: false
            });
            return;
        }

        // User আছে কিন্তু phoneNumber নেই
        if (!userProfile?.phoneNumber) {
            navigate("/get-name-phone");
        } else {
            navigate("/rental-manager");
        }
    };

    const closePopup = () => {
        setIsPopupOpen(false);
    };

    // Loading state display
    if (isLoading && user) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading your profile...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full md:max-w-6xl mx-auto md:px-6">
            {/* Main Content */}
            <div className="flex flex-col md:flex-row md:gap-8 bg-white rounded-2xl p-4 md:p-8 shadow-sm border border-gray-200">
                {/* Left Section */}
                <div className="flex-1 flex flex-col justify-center">
                    <img
                        src={propertyImg}
                        alt="House illustration"
                        className="w-[520px] mb-6"
                    />

                    <h1 className="text-md md:text-3xl font-bold text-gray-800 mb-2">
                        Hi! Ready to add your property?
                    </h1>
                    <button
                        onClick={openPopup}
                        className="bg-blue-600 block md:hidden hover:bg-blue-700 text-white w-full py-2 rounded-md font-medium transition"
                    >
                        Add a property
                    </button>
                    <p className="font-semibold text-gray-700 mb-2 mt-5 md:mt-0">
                        Providing some basic information is the first step
                    </p>
                    <p className="text-gray-600 mb-6">
                        Once you find a renter for your listing, you can screen them, sign
                        the lease, and collect rent — entirely on zylowhub Rental Manager.
                    </p>
                    <button
                        onClick={openPopup}
                        className="bg-blue-600 hidden md:block hover:bg-blue-700 text-white px-5 py-2 rounded-md font-medium transition"
                    >
                        Add a property
                    </button>
                </div>

                {/* Right Section */}
                <div className="md:w-1/3 border border-gray-200 rounded-xl p-5 bg-gray-50 flex flex-col gap-3">
                    <div className="flex items-center gap-2 mb-2">
                        <h2 className="font-semibold text-gray-800">
                            Our all-in-one solution saves time
                        </h2>
                    </div>
                    <ul className="list-disc list-inside text-gray-600 space-y-1">
                        <li>List your property for rent</li>
                        <li>Receive applications</li>
                        <li>Screen tenants</li>
                        <li>Message renters</li>
                        <li>Create and sign leases</li>
                        <li>Receive rent payments</li>
                    </ul>
                    <button className="text-blue-600 font-medium hover:underline mt-2 text-left">
                        Learn more
                    </button>
                </div>
            </div>

            {/* Popup Form */}
            {isPopupOpen && <PopeupGetNameNum onClose={closePopup} />}
        </div>
    );
};

export default Properties;