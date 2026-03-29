import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./pages/navbar/Navbar";
import BottomNavbar from "./pages/bottom-navbar/BottomNavbar";
import Footer from "./pages/footer/Footer";
import ScrollToTop from "./ScrollToTop";
import { HeadProvider } from "react-head";
import PageTracker from "./PageTracker";


function App() {
  const location = useLocation();

  // Check current paths
  const submitedPost = location.pathname.startsWith('/submitted-post');
  const isRentPage = location.pathname.startsWith('/rent');
  const reviewPublish = location.pathname.startsWith('/riview-publish');
  const mediaPage = location.pathname.startsWith('/upload-images');
  const propertyInfo = location.pathname.startsWith('/get-info-property/create-listing');
  const adminpage = location.pathname.startsWith('/admin-panel');

  return (
    <HeadProvider>
      <PageTracker /> {/* ✅ EXACT PLACE */}
      <ScrollToTop />

      <Navbar />

      <main>
        <Outlet />
      </main>

      {!isRentPage && !propertyInfo && !mediaPage && !reviewPublish && !submitedPost && !adminpage &&
        <Footer />
      }

      <div className="fixed bottom-0 left-0 w-full z-50 md:hidden">
        <BottomNavbar />
      </div>
    </HeadProvider>
  );
}

export default App;
