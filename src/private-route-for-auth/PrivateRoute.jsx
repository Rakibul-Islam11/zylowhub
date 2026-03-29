import { Navigate } from "react-router-dom";
import { useContext } from "react";
import { authContext } from "../all-contextApi/auth-context/AuthProviderFirebase";



const PrivateRoute = ({ children }) => {
    const { user, loading } = useContext(authContext);

    if (loading) return <p>Loading...</p>; // optional loading UI

    if (!user) return <Navigate to="/sign-in" replace />;

    return children;
};

export default PrivateRoute;
