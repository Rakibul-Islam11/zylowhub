import { Navigate } from "react-router-dom";

const PrivateRouteForSecRegPage = ({ children }) => {
    const signupEmail = localStorage.getItem("signupEmail");

    // ✅ যদি email না থাকে, redirect করো Sign Up পেজে
    if (!signupEmail) {
        return <Navigate to="/sign-up" replace />;
    }

    // ✅ যদি থাকে, তবে child component render করো
    return children;
};

export default PrivateRouteForSecRegPage;
