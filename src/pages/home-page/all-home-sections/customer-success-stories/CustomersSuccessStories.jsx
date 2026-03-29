import React, { useRef, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import { Quote } from "lucide-react";

const stories = [
    {
        quote:
            "The Bitcoin payment integration is revolutionary. My international clients love the seamless crypto transactions. zylowhub's global reach has helped me expand my business beyond borders.",
        name: "Michael Chen",
        title: "Car Dealer at Elite Motors",
        img: "https://i.pravatar.cc/100?img=12",
    },
    {
        quote:
            "zylowhub's global reach has helped me expand my business far beyond borders. The seamless crypto support attracts more international buyers. Its reliability and secure system are unmatched.",
        name: "Sarah Johnson",
        title: "Real Estate Consultant",
        img: "https://i.pravatar.cc/100?img=32",
    },
    {
        quote:
            "Crypto payments went from confusing to effortless. My customers appreciate the flexibility and smooth process. Managing transactions has never been this efficient before.",
        name: "David Kim",
        title: "E-commerce Entrepreneur",
        img: "https://i.pravatar.cc/100?img=48",
    },
];

const CustomersSuccessStories = () => {
    const swiperRef = useRef(null);
    const prevRef = useRef(null);
    const nextRef = useRef(null);

    useEffect(() => {
        if (swiperRef.current && swiperRef.current.swiper) {
            const swiper = swiperRef.current.swiper;

            // Update navigation elements after swiper initialization
            swiper.params.navigation.prevEl = prevRef.current;
            swiper.params.navigation.nextEl = nextRef.current;

            // Re-init navigation
            swiper.navigation.destroy();
            swiper.navigation.init();
            swiper.navigation.update();
        }
    }, []);

    return (
        <div className="w-full max-w-4xl mx-auto py-16 px-4 relative">
            <Swiper
                ref={swiperRef}
                modules={[Navigation]}
                navigation={{
                    prevEl: prevRef.current,
                    nextEl: nextRef.current,
                }}
                onInit={(swiper) => {
                    // Override the navigation elements after init
                    swiper.params.navigation.prevEl = prevRef.current;
                    swiper.params.navigation.nextEl = nextRef.current;
                    swiper.navigation.init();
                    swiper.navigation.update();
                }}
                slidesPerView={1}
                loop={true}
                className="pb-10"
            >
                {stories.map((story, index) => (
                    <SwiperSlide key={index}>
                        <div className="bg-white shadow-lg rounded-2xl border border-gray-200 p-10 relative py-10">
                            {/* Stars */}
                            <div className="text-yellow-500 text-lg mb-6">★★★★★</div>

                            {/* Quote Text */}
                            <p className="italic text-gray-700 text-2xl leading-relaxed mb-8">
                                "{story.quote}"
                            </p>

                            {/* Quote Icon */}
                            <Quote className="absolute top-10 right-10 text-gray-400 w-15 h-15" />

                            {/* Profile Section */}
                            <div className="flex items-center gap-4 mt-6">
                                <img
                                    src={story.img}
                                    alt={story.name}
                                    className="w-12 h-12 rounded-full object-cover"
                                />
                                <div>
                                    <h3 className="font-semibold text-gray-900">{story.name}</h3>
                                    <p className="text-sm text-gray-500">{story.title}</p>
                                </div>
                            </div>
                        </div>
                    </SwiperSlide>
                ))}
            </Swiper>

            {/* Custom Navigation Buttons */}
            <div
                ref={prevRef}
                className="custom-swiper-button-prev absolute top-1/2 left-0 transform -translate-y-1/2 z-10 bg-white rounded-full w-10 h-10 flex items-center justify-center shadow-lg border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors"
            >
                <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
            </div>
            <div
                ref={nextRef}
                className="custom-swiper-button-next absolute top-1/2 right-0 transform -translate-y-1/2 z-10 bg-white rounded-full w-10 h-10 flex items-center justify-center shadow-lg border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors"
            >
                <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
            </div>
        </div>
    );
};

export default CustomersSuccessStories;