// src/pages/manage-rentals/ManageRentalsLayout.jsx
import { Outlet } from "react-router-dom";
import AllTabService from "./AllTabService";


const ManageAllTabServiceLayout = () => {
    return (
        <div className="min-h-screen ">
            {/* Property Mini Navbar */}
            <AllTabService></AllTabService>

            {/* Page Content */}
            <div className="container mx-auto px-4 py-2 md:py-4">
                <Outlet />
            </div>
        </div>
    );
};

export default ManageAllTabServiceLayout;