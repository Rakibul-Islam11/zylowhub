
import PageHead from "../PageHead";
import AllFreeQuentQp from "./all-home-sections/all-freequent-qp-section/AllFreeQuentQp";
import AllTestimonial from "./all-home-sections/all-testimonial/AllTestimonial";
import BrowseCateGories from "./all-home-sections/browse-post-by-cate/BrowseCateGories";
import CuratedSection from "./all-home-sections/cureted-section/CuretedSection";
import CustomersSuccessStories from "./all-home-sections/customer-success-stories/CustomersSuccessStories";
import ExploreListingsText from "./all-home-sections/Explore-Listings-on-the-Map/ExploreListingsText";
import ExploringListingOnTheMap from "./all-home-sections/Explore-Listings-on-the-Map/ExploringListingOnTheMap";
import HaveStillQp from "./all-home-sections/have-still-qp/HaveStillQp";
import HeroSection from "./all-home-sections/hero-section/HeroSection";
import JobPostSlider from "./all-home-sections/job-post-slider/JobPostSlider";
import ListingAmountCount from "./all-home-sections/listing-amount-count/ListingAmountCount";
import ShowSellProductSlidr from "./all-home-sections/manage-sell/show-sell-product/ShowSellProductSlidr";
import PopularQp from "./all-home-sections/popular-qp-section/PopularQp";
import QuickStateCount from "./all-home-sections/quick-state-count/QuickStateCount";
import RentPostSlider from "./all-home-sections/rent-slider/RentPostSlider";
import SearchBox from "./all-home-sections/search-box-section/SearchBox";
import ShowAllServiceByTab from "./all-home-sections/show-all-service-by-tab/ShowAllServiceByTab";
import TransformSection from "./all-home-sections/transform-section/TransformSection";
import TransitionUptime from "./all-home-sections/transition-uptime-section/TransitionUptime";
import WhyChooseZilloway from "./all-home-sections/why-chosee-zillo/WhyChooseZilloway";

const Home = () => {
    return (
        <div className="">

            {/* 🔥 HERE: Add Page Head for SEO */}
            <PageHead
                title="zylowhub | Home"
                description="Find rent, buy and sell listings. Browse property, jobs, services and more."
            />

            <div>
                <HeroSection />
                <QuickStateCount />
                <SearchBox />
                <CuratedSection />
                <ShowAllServiceByTab />
                {/* <RentPostSlider /> */}
                <ShowSellProductSlidr />
                <JobPostSlider />
                <ExploreListingsText />
                <ExploringListingOnTheMap />
                <BrowseCateGories />
                <WhyChooseZilloway />
                <TransitionUptime />
                <CustomersSuccessStories />
                <AllTestimonial />
                <TransformSection />
                <PopularQp />
                <AllFreeQuentQp /> 
                <HaveStillQp />
                <ListingAmountCount />
            </div>
        </div>
    );
};

export default Home;
