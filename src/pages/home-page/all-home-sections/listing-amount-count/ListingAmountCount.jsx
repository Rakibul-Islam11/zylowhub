import { useEffect, useState } from "react";
import './listingAmount.css'
const ListingAmountCount = () => {
    const [counts, setCounts] = useState({
        listings: 0,
        users: 0,
        support: 0,
    });

    useEffect(() => {
        const target = { listings: 10000, users: 5000, support: 24 };
        const duration = 2000;
        const stepTime = 20;
        const steps = duration / stepTime;

        let step = 0;
        const counter = setInterval(() => {
            step++;
            setCounts({
                listings: Math.floor((target.listings / steps) * step),
                users: Math.floor((target.users / steps) * step),
                support: Math.floor((target.support / steps) * step),
            });

            if (step >= steps) clearInterval(counter);
        }, stepTime);
    }, []);

    return (
        <div className="bg-white py-5  px-4 cus_class">
            <div className="max-w-4xl mx-auto flex flex-row gap-1 md:justify-between justify-center text-center">

                {/* 🔹 Active Listings */}
                <div>
                    <h2 className="text-2xl md:text-6xl font-light text-gray-900">
                        {counts.listings.toLocaleString()}<span className="text-3xl font-normal">+</span>
                    </h2>
                    <p className="mt-2 text-sm tracking-widest text-gray-500 font-semibold">
                        ACTIVE LISTINGS
                    </p>
                </div>

                {/* 🔹 Happy Users */}
                <div>
                    <h2 className="text-2xl md:text-6xl font-light text-gray-900">
                        {counts.users.toLocaleString()}<span className="text-3xl font-normal">+</span>
                    </h2>
                    <p className="mt-2 text-sm tracking-widest text-gray-500 font-semibold">
                        HAPPY USERS
                    </p>
                </div>

                {/* 🔹 Premium Support */}
                <div>
                    <h2 className="text-2xl md:text-6xl font-light text-gray-900">
                        {counts.support}/<span className="text-3xl font-normal">7</span>
                    </h2>
                    <p className="mt-2 text-sm tracking-widest text-gray-500 font-semibold">
                        PREMIUM SUPPORT
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ListingAmountCount;
