// src/AppRoutes.jsx
import { Routes, Route, Navigate } from "react-router-dom";
import { useContext, useState, useEffect } from "react";
import Swal from 'sweetalert2';
import App from "../App";
import AboutPage from "../pages/about-page/AboutPage";
import Home from "../pages/home-page/Home";
import Error from "../pages/error-page/Error";
import SignIn from './../pages/sing-in-page/SignIn';
import SignUpPage from "../pages/singup-page/SingUpPgae";
import BasicRegSecondPage from "../pages/basic-reg-second-page/BasicRegSecondPage";
import PrivateRouteForSecRegPage from "../private-route-for-sec-reg-page/PrivateRouteForSecRegPage";
import PrivateRoute from "../private-route-for-auth/PrivateRoute";
import Dashboard from "../pages/Dashboard/Dashboard";

import LoginFinalPage from "../pages/login-final-page/LoginFinalPage";
import ForgotPassword from "../pages/forgot-password/ForgotPassword";
import FogotPassSendEmail from "../pages/forgot-pass-send-email-page/FogotPassSendEmail";
import ResetPasswordLnad from "../ResetPassword-land-page/ResetPasswordLnad";
import ActivateAccount from "../pages/acivate-account-page/ActivateAccount";
import AgentProfile from "../pages/agent-profile/AgentProfile";
import ManageRentalsLayout from "../pages/manage-rentals/ManageRentalsLayout";
import Properties from "../pages/manage-rentals/Properties";
import Message from "../pages/manage-rentals/Message";
import Payment from "../pages/manage-rentals/Payment";
import Alert from "../pages/manage-rentals/Alert";
import PopeupGetNameNum from "../pages/popup-getname-num-page/PopeupGetNameNum";
import RentalManager from "../pages/renteal-manager-page/RentalManager";
import RentalSecondPage from "../pages/renteal-manager-page/second-page/RentalSecondPage";
import ManageGetInfoPropertLayout from "../pages/renteal-manager-page/get-property-info/ManageGetInfoPropertLayout";
import Propertyinfo from "../pages/renteal-manager-page/get-property-info/property-info/Propertyinfo";
import Media from "../pages/renteal-manager-page/get-property-info/mediaPart/Media";
import ReviewRublish from "../pages/renteal-manager-page/get-property-info/ReviewPublish/ReviewRublish";
import PropertyMiniNav from "../pages/properties-sell-mini-nam/PropertyMiniNav";
import SubmitedPost from "../pages/submited-post-page/SubmitedPost";
import Rent from "../pages/rent-page/Rent";
import ManageJob from "../pages/manage-job/ManageJob";
import ShowSellProductSlidr from './../pages/home-page/all-home-sections/manage-sell/show-sell-product/ShowSellProductSlidr';
import ManageSell from './../pages/home-page/all-home-sections/manage-sell/ManageSell';
import ForSingleRentDetails from './../pages/rent-page/rent-post-details-page/ForSingleRentDetails';
import SellProductDetailsPage from "../pages/sell-page/SellProductDetailsPage";
import GetAllSellProducts from "../pages/sell-page/GetAllSellProducts";
import JobPreview from "../pages/manage-job/JobPreview";
import JobAllPost from "../pages/job-post-page/JobAllPost";
import JobPostDetails from "../pages/job-post-page/JobPostDetails";
import GetHelp from "../pages/get-help-page/GetHelp";
import ManageAllTabServiceLayout from "../pages/home-page/all-home-sections/all-service-tab-with-section/ManageAllTabServiceLayout";
import AllPremiumTab from "../pages/home-page/all-home-sections/all-service-tab-with-section/AllPremiumTab";
import RealState from "../pages/home-page/all-home-sections/all-service-tab-with-section/RealState";
import Vehicles from "../pages/home-page/all-home-sections/all-service-tab-with-section/Vehicles";
import Services from "../pages/home-page/all-home-sections/all-service-tab-with-section/Services";
import MyPost from "../pages/my-post/MyPost";
import BookmarkPost from "../pages/bookmark-post-page/BookmarkPost";

import { authContext } from "../all-contextApi/auth-context/AuthProviderFirebase";
import Advertise from "../pages/advertise/Advertise";
import FindAgent from "../pages/fine-agent/FindAgent";
import Finance from "../pages/finance/Finance";
import Buy from "../pages/buy/Buy";
import PremiumFeatureAlert from "../pages/PremiumFeatureAlert";
import PaymentPage from "../pages/payment-page/PaymentPage";
import PaymentRequest from "../pages/admin/PaymentRequest";
import AllRentPost from "../pages/admin/AllRentPost";
import AllRentPostForCate from "../pages/all-post-by-cate/AllRentPostForCate";
import AllJobPostForCate from "../pages/all-post-by-cate/AllJobPostForCate";
import AllSellPostForCate from "../pages/all-post-by-cate/AllSellPostForCate";
import Inbox from "../pages/inbox-page/Inbox";
import Premium from "../pages/premium-page/Premium";

import EmailVerificationPage from "../pages/email-verify-page/EmailVerificationPage";
import AccessDenied from "../pages/admin/AccessDenied";
import AdminLogin from "../pages/admin/AdminLogin";
import PrivateAdminRoute from "../pages/admin/PrivateAdminRoute";
import AdminLayout from "../pages/admin/AdminLayout";

// Import your admin components
import AdminDashboard from "../pages/admin/AdminDashboard";
import AllMembers from "../pages/admin/AllMembers";
import AllSellPost from "../pages/admin/AllSellPost";
import AllJobPost from "../pages/admin/AllJobPost";
import AdminRequest from "../pages/admin/AdminRequest";
import GetAllPayment from "../pages/admin/GetAllPayment";
import AllRentLeads from "../pages/admin/AllRentLeads";
import RentPostChatLeads from "../pages/admin/RentPostChatLeads";
import SendLeadForRentPostFromeAdmin from "../pages/admin/SendLeadForRentPostFromeAdmin";
import GetSellPostLeads from "../pages/admin/GetSellPostLeads";
import SignupTerms from "../pages/SignupTerms/SignupTerms";
import TermsofService from "../pages/Terms-of-Service/TermsofService";
import PrivecyPolicy from "../pages/privecy-policy/PrivecyPolicy";
import CookiePolicy from "../pages/cookie-policy/CookiePolicy";
import ReportIssue from "../pages/Report-Issue/ReportIssue";
import AboutUs from "../pages/about-us/AboutUs";
import Careers from "../pages/careers-page/Careers";
import Press from "../pages/press-page/Press";
import Blog from "../pages/Blog";
import ContactUs from "../pages/contact-us-page/ContactUs";
import Faq from "../pages/faq-page/Faq";
import AddressUpdate from "../pages/admin/AddressUpdate";
import Kyc from "../pages/kyc-page/Kyc";
import UpdatePaymentInfo from "../pages/admin/UpdatePaymentInfo";
import PostTicket from "../pages/admin/PostTicket";
import TicketPage from "../ticket-page/TicketPage";
import TicketDetails from "../ticket-page/TicketDetails";
import AdminChangeRentPostEmailAndNum from "../pages/admin/AdminChangeRentPostEmailAndNum";
import FinancialHome from './../pages/financial-pages/all-financial-sections-home/FinancialHome';
import AllLeads from "../pages/admin/AllLeads";
import ControlLeadsChannel from "../pages/admin/ControlLeadsChannel";
import GetAllRentLeadsBySpecific from "../pages/admin/GetAllRentLeadsBySpecific";
import FindProductByCity from "../pages/fiend-product-by-city/FindProductByCity";
import HeroSearchResult from "../pages/hero-search-result/HeroSearchResult";


// Premium Protected Route Component with Sweet Alert
const PremiumProtectedRoute = ({ children }) => {
    const { userProfile } = useContext(authContext);
    const [shouldRedirect, setShouldRedirect] = useState(false);
    const [hasShownAlert, setHasShownAlert] = useState(false);

    useEffect(() => {
        // প্রতিবার যখন user logged in না থাকে এবং alert এখনো show করা হয়নি
        if (!userProfile && !shouldRedirect && !hasShownAlert) {
            const showLoginAlert = () => {
                Swal.fire({
                    title: 'Login Required',
                    text: 'You need to login to access this premium feature',
                    icon: 'warning',
                    showConfirmButton: true,
                    confirmButtonText: 'Login Now',
                    showCloseButton: true, // Cross button enable
                    customClass: {
                        confirmButton: 'swal2-confirm',
                        closeButton: 'swal2-close'
                    },
                    buttonsStyling: true,
                    allowOutsideClick: false,
                    allowEscapeKey: true // ESC key দিয়ে close করতে দেবে
                }).then((result) => {
                    if (result.isConfirmed) {
                        // User login করতে চাইলে redirect করবে
                        setShouldRedirect(true);
                    } else {
                        // Cross button বা ESC দিয়ে close করলে, পরের বার আবার show করবে
                        setHasShownAlert(false);
                    }
                });

                // Alert show হওয়ার পর state update করবে
                setHasShownAlert(true);
            };

            // Small delay to ensure the component is properly mounted
            const timer = setTimeout(showLoginAlert, 100);
            return () => clearTimeout(timer);
        }
    }, [userProfile, shouldRedirect, hasShownAlert]);

    // Reset hasShownAlert when the route changes or component unmounts
    useEffect(() => {
        return () => {
            setHasShownAlert(false);
        };
    }, []);

    // যদি user login করতে confirm করে, তাহলে redirect করবে
    if (shouldRedirect) {
        return <Navigate to="/sign-in" replace />;
    }

    // User লগিন না থাকলে null return করবে (Sweet Alert দেখাবে)
    if (!userProfile) {
        return null;
    }

    // User লগিন আছে কিন্তু premium না হলে
    if (!userProfile.isPremium) {
        return <Navigate to="/premium-alart" replace />;
    }

    // User লগিন আছে এবং premium হলে
    return children;
};

const AppRoutes = () => {

    return (
        <Routes>
            <Route path="/" element={<App />}>
                <Route index element={<Home />} />
                <Route path="about" element={<AboutPage />} />
                <Route path="sign-in" element={<SignIn />} />
                <Route path="sign-up" element={<SignUpPage />} />
                {/* Your other routes */}
                <Route path="rent-post/:city" element={<FindProductByCity />} />
                {/* Add this route for direct search without city parameter */}
                
                
                
                <Route path="/search-result/:keyword" element={<HeroSearchResult />} />
                <Route path="mininav" element={<PropertyMiniNav />} />
                <Route path="mininav" element={<PropertyMiniNav />} />
                <Route path="agent-profile" element={<AgentProfile />} />
                /* */
                <Route path="service" element={<FinancialHome />} />
                <Route path="rent">
                    <Route index element={<Rent />} />
                    <Route path=":state" element={<Rent />} />
                    <Route path=":state/:city" element={<Rent />} />
                    
                </Route>
                
                
                <Route path="rent/:state/:city/:id" element={<ForSingleRentDetails />} />
                
                <Route path="submitted-post/:id" element={<ForSingleRentDetails />} />
                <Route path="inbox" element={<Inbox />} />


                {/* Email Verification Route */}
                <Route path="verify-email" element={<EmailVerificationPage />} />

                {/* Premium Protected Routes */}
                
                
                <Route
                    path="findAgent"
                    element={
                        <PremiumProtectedRoute>
                            <FindAgent />
                        </PremiumProtectedRoute>
                    }
                />
                <Route
                    path="advertise"
                    element={
                        <PremiumProtectedRoute>
                            <Advertise />
                        </PremiumProtectedRoute>
                    }
                />

                <Route path="Pet" element={<Buy />} />
                <Route path="all-job-post" element={<JobAllPost />} />
                <Route path="Terms-&-Conditions-for-Registration" element={<SignupTerms />} />
                <Route path="terms-of-service" element={<TermsofService />} />
                <Route path="privacy-policy" element={<PrivecyPolicy />} />
                <Route path="cookie-policy" element={<CookiePolicy />} />
                <Route path="report-issue" element={<ReportIssue />} />

                <Route path="all-sell-post" element={<GetAllSellProducts />} />
                <Route path="sell-products" element={<ShowSellProductSlidr />} />
                <Route path="premium-alart" element={<PremiumFeatureAlert />} />
                <Route path="/sell-product/:city/:id" element={<SellProductDetailsPage />} />

                <Route path="post-product-for-sell" element={<ManageSell />} />

                <Route path="job-preview" element={<JobPreview />} />
                <Route path="job/:state/:city/:id" element={<JobPostDetails />} />
                <Route path="premium" element={<Premium />} />

                {/* Manage Rentals with Mini Navbar */}
                <Route path="manage-rentals" element={<ManageRentalsLayout />}>
                    <Route index element={<Navigate to="/manage-rentals/properties" replace />} />
                    <Route path="properties" element={<Properties />} />
                    <Route path="message" element={<Message />} />
                    <Route path="payment" element={<Payment />} />
                    <Route path="alert" element={<Alert />} />
                </Route>

                <Route path="manage-all-tab-service" element={<ManageAllTabServiceLayout />}>
                    <Route index element={<Navigate to="/manage-all-tab-service/all-premium" replace />} />
                    <Route path="all-premium" element={<AllPremiumTab />} />
                    <Route path="Real-state" element={<RealState />} />
                    <Route path="vehicles" element={<Vehicles />} />
                    <Route path="services" element={<Services />} />
                </Route>

                <Route path="get-info-property" element={<ManageGetInfoPropertLayout />}>
                    <Route index element={<Navigate to="/get-info-property/create-listing" replace />} />
                    <Route path="create-listing" element={<Propertyinfo />} />
                    <Route path="upload-images" element={<Media />} />
                    <Route path="riview-publish" element={<ReviewRublish />} />
                </Route>

                <Route path="submitted-post" element={<SubmitedPost />} />

                {/* Protected route */}
                <Route path="dashboard" element={<PrivateRoute />}>
                    <Route index element={<Dashboard />} />
                </Route>

                <Route path="reset-password-land-page" element={<ResetPasswordLnad />} />
                <Route path="sign-in-final" element={<LoginFinalPage />} />
                <Route path="get-name-phone" element={<PopeupGetNameNum />} />
                <Route path="rental-manager" element={<RentalManager />} />
                <Route path="confirm-location" element={<RentalSecondPage />} />
                <Route path="reset-password" element={<ForgotPassword />} />
                <Route path="sent-email-forgot-pass" element={<FogotPassSendEmail />} />
                <Route path="activate-account" element={<ActivateAccount />} />
                <Route path="post-job" element={<ManageJob />} />
                <Route path="get-help" element={<GetHelp />} />
                <Route path="my-post" element={<MyPost />} />
                <Route path="bookmark-post" element={<BookmarkPost />} />
                <Route path="payment-page" element={<PaymentPage />} />
                
                <Route path="ticket" element={<TicketPage />} />
                <Route path="ticket/:id" element={<TicketDetails />} />

                {/* Admin Routes */}
                <Route path="paymentreq" element={<PaymentRequest />} />

                /* */
                <Route path="all-sell-posts" element={<AllSellPostForCate />} />
                <Route path="all-job-posts" element={<AllJobPostForCate />} />
                <Route path="all-rent-posts" element={<AllRentPostForCate />} />

                {/* Private Route দিয়ে প্রোটেক্ট করো */}
                <Route
                    path="confirm-sign-up"
                    element={
                        <PrivateRouteForSecRegPage>
                            <BasicRegSecondPage />
                        </PrivateRouteForSecRegPage>
                    }
                />

                {/* Admin routes */}
                <Route path="not-authorized" element={<AccessDenied />} />
                <Route path="hope" element={<AdminLogin />} />

                {/* Admin Panel Routes */}
                <Route
                    path="admin-panel"
                    element={
                        <PrivateAdminRoute>
                            <AdminLayout />
                        </PrivateAdminRoute>
                    }
                >
                    <Route index element={<AdminDashboard />} />
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="/admin-panel/all-members" element={<AllMembers />} />
                    /**/
                    <Route path="/admin-panel/all-rent" element={<AllRentPost />} />
                    <Route path="/admin-panel/all-sell" element={<AllSellPost />} />
                    <Route path="/admin-panel/all-job" element={<AllJobPost />} />
                    <Route path="/admin-panel/all-admin-request" element={<AdminRequest />} />
                    <Route path="/admin-panel/all-payments" element={<GetAllPayment />} />
                    <Route path="/admin-panel/all-leads" element={<AllRentLeads />} />
                    <Route path="/admin-panel/chat-leads" element={<RentPostChatLeads />} />
                    <Route path="/admin-panel/send-leads" element={<SendLeadForRentPostFromeAdmin />} />
                    <Route path="/admin-panel/get-sell-post-leads" element={<GetSellPostLeads />} />
                    <Route path="/admin-panel/update-address" element={<AddressUpdate />} />
                    <Route path="/admin-panel/update-payment-info" element={<UpdatePaymentInfo />} />
                    <Route path="/admin-panel/post-ticket" element={<PostTicket />} />
                    <Route path="/admin-panel/change-rent-num-and-email" element={<AdminChangeRentPostEmailAndNum />} />
                    <Route path="/admin-panel/all-leads" element={<AllLeads />} />
                    <Route path="/admin-panel/control-lead-channel" element={<ControlLeadsChannel />} />
                    <Route path="/admin-panel/rent-lead-separately" element={<GetAllRentLeadsBySpecific />} />
                </Route>


                <Route path="/about-us" element={<AboutUs />} />
                <Route path="/careers" element={<Careers />} />
                <Route path="/press" element={<Press />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/contact-us" element={<ContactUs />} />
                <Route path="/faqs" element={<Faq />} />
                <Route path="/kyc" element={<Kyc />} />

                {/* 404 Route */}
                <Route path="*" element={<Error />} />
            </Route>
        </Routes>
    );
};

export default AppRoutes;