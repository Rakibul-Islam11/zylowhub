// src/pages/manage-rentals/ManageRentalsLayout.jsx
import { Outlet } from "react-router-dom";
import PropertyProgressLine from "./PropertyProgressLine";

const ManageGetInfoPropertLayout = () => {
    return (
        <div className="min-h-screen ">
            {/* Property Mini Navbar */}
            <PropertyProgressLine />

            {/* Page Content */}
            <div className="container mx-auto px-4 py-2 md:py-4">
                <Outlet />
            </div>
        </div>
    );
};

export default ManageGetInfoPropertLayout;