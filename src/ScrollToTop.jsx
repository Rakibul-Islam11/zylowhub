import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
    const { pathname } = useLocation();

    useEffect(() => {
        // React Router route change হলে scroll top এ নিয়ে যাবে
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: "smooth", // চাইলে "instant" করতে পারো
        });
    }, [pathname]);

    return null;
};

export default ScrollToTop;
