import { Navigate } from 'react-router-dom';
import { authContext } from '../../all-contextApi/auth-context/AuthProviderFirebase';
import { useContext } from 'react';

const PrivateAdminRoute = ({ children }) => {
    const { user, userProfile, profileLoading } = useContext(authContext);

    // Auth বা Profile লোড হলে কিছুই রিটার্ন করবো না
    if (profileLoading) {
        return <div className="text-center py-10 text-black min-h-screen">লোড হচ্ছে...</div>;
    }

    // লোড শেষ হলে ইউজার না থাকলে
    if (!user) {
        return <Navigate to="/hope" replace />;
    }

    // লোড শেষ হলে রোল চেক - FIXED: Boolean value directly check করুন
    if (userProfile?.isAdmin !== true) {
        return <Navigate to="/not-authorized" replace />;
    }

    return children;
};

export default PrivateAdminRoute;