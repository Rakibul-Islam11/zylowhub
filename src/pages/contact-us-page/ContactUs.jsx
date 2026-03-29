const ContactUs = () => {
    return (
        <div className="max-w-6xl mx-auto px-6 py-16">
            {/* Header */}
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 text-center mb-4">
                Contact Us
            </h1>

            <p className="text-gray-700 text-lg text-center mb-12">
                Have questions, suggestions, or need support?
                Our team at zylowhub.com is always ready to assist you.
            </p>

            {/* Contact Info Section */}
            <div className="grid md:grid-cols-3 gap-8 mb-16">

                {/* Address */}
                <div className="bg-white shadow-md rounded-2xl p-8 text-center">
                    <h2 className="text-xl font-semibold text-gray-900 mb-3">Address</h2>
                    <p className="text-gray-700 leading-relaxed">
                        312 S 3rd St, Brooklyn, NY 11211, USA
                        Bangladesh
                    </p>
                </div>

                {/* Phone */}
                <div className="bg-white shadow-md rounded-2xl p-8 text-center">
                    <h2 className="text-xl font-semibold text-gray-900 mb-3">Phone</h2>
                    <p className="text-gray-700 leading-relaxed">
                        +1 (646) 323 6819
                    </p>
                </div>

                {/* Email */}
                {/* <div className="bg-white shadow-md rounded-2xl p-8 text-center">
                    <h2 className="text-xl font-semibold text-gray-900 mb-3">Email</h2>
                    <p className="text-gray-700 leading-relaxed">
                        support@zylowhub.com
                        business@zylowhub.com
                    </p>
                </div> */}
            </div>

            {/* Contact Form */}
            <div className="bg-white shadow-md rounded-2xl p-10 mb-16">
                <h2 className="text-2xl font-semibold text-gray-900 mb-6">Send Us a Message</h2>

                <form className="space-y-6">
                    <div>
                        <label className="text-gray-700 font-medium">Your Name</label>
                        <input
                            type="text"
                            className="w-full mt-2 p-3 border rounded-lg focus:ring focus:ring-blue-300 outline-none"
                            placeholder="Enter your name"
                        />
                    </div>

                    <div>
                        <label className="text-gray-700 font-medium">Your Email</label>
                        <input
                            type="email"
                            className="w-full mt-2 p-3 border rounded-lg focus:ring focus:ring-blue-300 outline-none"
                            placeholder="Enter your email"
                        />
                    </div>

                    <div>
                        <label className="text-gray-700 font-medium">Message</label>
                        <textarea
                            className="w-full mt-2 p-3 border rounded-lg h-32 resize-none focus:ring focus:ring-blue-300 outline-none"
                            placeholder="Write your message here..."
                        ></textarea>
                    </div>

                    <button
                        type="submit"
                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                        Send Message
                    </button>
                </form>
            </div>

            {/* Google Map Embed */}
            <div className="rounded-2xl overflow-hidden shadow-md">
                <iframe
                    title="zylowhub Location"
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3651.831441705399!2d90.412518!3d23.750927!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755bf596e3021ad%3A0x9143896890afc760!2sGulshan%20Ave!5e0!3m2!1sen!2sbd!4v1700000000000"
                    width="100%"
                    height="450"
                    allowFullScreen=""
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
            </div>

            {/* Footer Text */}
            <p className="text-center text-gray-700 mt-10">
                Our support team is available 7 days a week.
                Feel free to reach out anytime — we are here to help!
            </p>
        </div>
    );
};

export default ContactUs;
