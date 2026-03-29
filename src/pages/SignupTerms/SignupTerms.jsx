// SignupTerms.jsx
import React from "react";
import PageHead from "../PageHead";

const SignupTerms = () => {
    return (
        <div>
            <PageHead
                title="zylowhub | Terms & Conditions for Registration"
                description="Read the registration terms and conditions for zylowhub.com. Buy, sell, or rent properties, services, and more safely and securely."
            />

            <div className="max-w-3xl mx-auto bg-white p-6 rounded-lg shadow-md border border-gray-200">
                <h2 className="text-2xl font-bold mb-4 text-gray-800">Terms and Conditions</h2>
                <p className="text-gray-600 mb-4">
                    Welcome to <span className="font-semibold">zylowhub.com</span>. By signing up or using our website, you agree to comply with the following terms and conditions. Please read them carefully.
                </p>

                <div className="space-y-4 text-gray-700">
                    <div>
                        <h3 className="font-semibold">1. Eligibility</h3>
                        <p>
                            You must be at least 18 years old to register and use our services. You agree to provide accurate and truthful information during registration.
                        </p>
                    </div>

                    <div>
                        <h3 className="font-semibold">2. Account Responsibility</h3>
                        <p>
                            You are responsible for maintaining the confidentiality of your account credentials and for all activities under your account.
                        </p>
                    </div>

                    <div>
                        <h3 className="font-semibold">3. Website Usage</h3>
                        <p>
                            zylowhub.com allows users to buy, sell, and rent properties and products. All activities must be lawful and comply with our policies.
                        </p>
                    </div>

                    <div>
                        <h3 className="font-semibold">4. User Content</h3>
                        <p>
                            Any content, images, or information you post must be owned by you or you must have the right to share it. zylowhub.com reserves the right to remove any content that violates our policies.
                        </p>
                    </div>

                    <div>
                        <h3 className="font-semibold">5. Transactions and Payments</h3>
                        <p>
                            zylowhub.com provides a platform for transactions but is not responsible for the completion or security of payments. Users must ensure all transactions are lawful.
                        </p>
                    </div>

                    <div>
                        <h3 className="font-semibold">6. Prohibited Activities</h3>
                        <p>
                            Users may not post illegal, fraudulent, or harmful content, or attempt to harm other users or the platform. Uploading malware, viruses, or harmful code is strictly prohibited.
                        </p>
                    </div>

                    <div>
                        <h3 className="font-semibold">7. Disclaimers</h3>
                        <p>
                            zylowhub.com does not guarantee the accuracy, completeness, or reliability of any content posted by users. Services are provided "as-is".
                        </p>
                    </div>

                    <div>
                        <h3 className="font-semibold">8. Limitation of Liability</h3>
                        <p>
                            zylowhub.com is not liable for any damages or losses arising from the use of the website or user transactions.
                        </p>
                    </div>

                    <div>
                        <h3 className="font-semibold">9. Account Termination</h3>
                        <p>
                            We reserve the right to suspend or delete accounts that violate these terms. Users may also voluntarily delete their accounts at any time.
                        </p>
                    </div>

                    <div>
                        <h3 className="font-semibold">10. Changes to Terms</h3>
                        <p>
                            We may update these terms at any time. Changes will be effective immediately upon posting on zylowhub.com.
                        </p>
                    </div>

                    <div>
                        <h3 className="font-semibold">11. Governing Law</h3>
                        <p>
                            These terms are governed by the laws of Bangladesh. Any disputes will be subject to the exclusive jurisdiction of local courts.
                        </p>
                    </div>

                    <div className="mt-4">
                        <p className="text-gray-800 font-semibold">
                            By signing up, you acknowledge that you have read, understood, and agreed to these Terms and Conditions.
                        </p>
                    </div>
                </div>
            </div>
        </div>

    );
};

export default SignupTerms;
