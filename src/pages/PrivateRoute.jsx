// src/private-route-for-auth/PrivateRoute.jsx
import { useContext } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { authContext } from '../../all-contextApi/auth-context/AuthProviderFirebase';

const PrivateRoute = ({ children }) => {
    const { user, userProfile, loading } = useContext(authContext);
    const location = useLocation();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    // User না থাকলে login page এ redirect
    if (!user) {
        return <Navigate to="/sign-in" state={{ from: location }} replace />;
    }

    // User থাক지만 email verified না হলে verification page এ redirect
    if (user && userProfile && !userProfile.isVerified) {
        return <Navigate to="/verify-email" state={{ from: location }} replace />;
    }

    // User verified হলে children render করবে
    return children;
};

export default PrivateRoute;