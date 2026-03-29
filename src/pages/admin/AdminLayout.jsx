import { Outlet } from 'react-router-dom';
import AdminNavbar from './AdminNavbar';
const AdminLayout = () => {
    return (
        <div className="min-h-screen bg-gray-100">
            {/* Navbar - All screens */}
            <AdminNavbar />

            {/* Main content area */}
            <div className=""> {/* Add padding top for fixed navbar */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <Outlet /> {/* Main content outlet */}
                </div>
            </div>
        </div>
    );
};

export default AdminLayout;