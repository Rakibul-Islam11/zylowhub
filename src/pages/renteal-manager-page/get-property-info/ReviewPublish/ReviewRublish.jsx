import { useContext, useState, useEffect } from "react";
import { FormContext } from "../../../../all-contextApi/FormContext/FormContext";
import { authContext } from "../../../../all-contextApi/auth-context/AuthProviderFirebase";
import PageHead from "../../../PageHead";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

const ReviewPublish = () => {
    const { user } = useContext(authContext);
    const { formData, updateFormData } = useContext(FormContext);
    const navigate = useNavigate();

    // Boosting plan states
    const [selectedBoostingPlan, setSelectedBoostingPlan] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);

    // Premium related states
    const [isPremiumApplicable, setIsPremiumApplicable] = useState(false);
    const [isPremiumMandatory, setIsPremiumMandatory] = useState(false);

    // Eligible states for premium listing (কমেন্ট করা হয়েছে - আপাতত সব স্টেটে ফ্রি পোস্ট করা যাবে)
    // const mandatoryPremiumStates = [
    //     "New York",
    //     "Nevada",
    //     "Illinois",
    //     "California",
    //     "Florida",
    //     "Texas"
    // ];

    // Check if updateFormData function exists, if not use a local state
    const safeUpdateFormData = (newData) => {
        if (updateFormData && typeof updateFormData === 'function') {
            updateFormData(newData);
        } else {
            console.warn("updateFormData is not available. Data not saved to context.");
            // You can still update local state if needed
            // Or use localStorage as fallback
            localStorage.setItem('rentFormData', JSON.stringify({
                ...formData,
                ...newData
            }));
        }
    };

    // Boosting plans
    const boostingPlans = [
        {
            id: 1,
            name: "7 Days Boost",
            price: 5,
            days: 7,
            label: "$5/7d",
            description: "Basic boosting for better visibility",
            features: [
                "Top placement in search results",
                "3x more views & clicks",
                "Priority badge on listing"
            ]
        },
        {
            id: 2,
            name: "10 Days Boost",
            price: 8,
            days: 10,
            label: "$8/10d",
            description: "Extended visibility period",
            features: [
                "Top placement in search results",
                "3x more views & clicks",
                "Priority badge on listing",
                "Extended 10-day visibility"
            ]
        },
        {
            id: 3,
            name: "15 Days Boost",
            price: 10,
            days: 15,
            label: "$10/15d",
            description: "Premium visibility package",
            features: [
                "Top placement in search results",
                "3x more views & clicks",
                "Priority badge on listing",
                "15-day extended visibility",
                "Featured in premium section"
            ]
        },
        {
            id: 4,
            name: "30 Days Boost",
            price: 15,
            days: 30,
            label: "$15/30d",
            description: "Maximum exposure for best results",
            features: [
                "Top placement in search results",
                "3x more views & clicks",
                "Priority badge on listing",
                "30-day extended visibility",
                "Featured in premium section",
                "Highlighted in email newsletters"
            ]
        },
    ];

    // Calculate total payment amount
    const calculateTotalAmount = () => {
        let total = 0;

        if (selectedBoostingPlan) {
            total += selectedBoostingPlan.price;
        }

        // If premium is mandatory, always add premium amount
        if (isPremiumMandatory) {
            total += 2; // Mandatory premium amount
        }
        // If premium is not mandatory but selected by user
        else if (isPremium && isPremiumApplicable) {
            total += 2;
        }

        return total;
    };

    // Check if premium listing is applicable based on country and state
    useEffect(() => {
        if (formData?.state) {
            const isInUSA = formData.state.country === "United States";
            const stateName = formData.state.state || formData.state;
            // const isMandatoryState = mandatoryPremiumStates.includes(stateName);

            // setIsPremiumApplicable(isInUSA && isMandatoryState);
            // setIsPremiumMandatory(isInUSA && isMandatoryState);

            // প্রিমিয়াম বাধ্যতামূলক নয় - সব স্টেটেই অপশনাল
            setIsPremiumApplicable(isInUSA);
            setIsPremiumMandatory(false);

            // // If premium is mandatory, automatically add it to formData
            // if (isInUSA && isMandatoryState) {
            //     safeUpdateFormData({
            //         ...formData,
            //         isPremium: true,
            //         premiumAmount: 2,
            //         postType: selectedBoostingPlan ? "premium_boosted" : "premium"
            //     });
            // }
        }
    }, [formData, selectedBoostingPlan]);

    // Check if boosting plan is already selected from formData
    useEffect(() => {
        if (formData?.boostingPlan) {
            setSelectedBoostingPlan(formData.boostingPlan);
        }
    }, [formData]);

    if (!formData) return null;

    const {
        state = {},
        postingTitle,
        squareFootage,
        availableDate,
        housingType,
        laundry,
        parking,
        bedrooms,
        bathrooms,
        catsOk,
        dogsOk,
        furnished,
        noSmoking,
        wheelchairAccessible,
        airConditioning,
        evCharging,
        description,
        monthlyRent,
        securityDeposit,
        offerStartDate,
        offerEndDate,
        offerDescription,
        petsAllowed,
        petPolicyNegotiable,
        listedBy,
        contactName,
        email,
        phoneNumber,
        showPhoneOnPost,
        photos = [],
        isPremium,
        premiumAmount
    } = formData;

    // Get state name safely
    const stateName = state.state || state;
    const countryName = state.country || "";

    // Calculate total amount for display
    const totalAmount = calculateTotalAmount();
    const hasBothPremiumAndBoosting = (isPremiumMandatory || (isPremium && isPremiumApplicable)) && selectedBoostingPlan;

    // Show boosting plan selection modal
    const showBoostingPlanSelection = () => {
        Swal.fire({
            title: '<div class="text-center">🚀 Select Boosting Plan</div>',
            html: `
                <style>
                    .boosting-container {
                        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
                    }
                    .plan-grid {
                        display: grid;
                        grid-template-columns: repeat(2, 1fr);
                        gap: 12px;
                        margin: 20px 0;
                    }
                    .plan-card {
                        border: 2px solid #e2e8f0;
                        border-radius: 16px;
                        padding: 20px 16px;
                        cursor: pointer;
                        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                        text-align: center;
                        position: relative;
                        overflow: hidden;
                        background: white;
                    }
                    .plan-card:hover {
                        border-color: #f59e0b;
                        transform: translateY(-2px);
                        box-shadow: 0 10px 25px -5px rgba(245, 158, 11, 0.1);
                    }
                    .plan-card.selected {
                        border-color: #f59e0b;
                        background: linear-gradient(135deg, #fff7ed 0%, #fffbeb 100%);
                        box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.15);
                    }
                    .plan-card input[type="radio"] {
                        display: none;
                    }
                    .plan-price {
                        font-size: 24px;
                        font-weight: 800;
                        color: #1f2937;
                        margin: 8px 0;
                        line-height: 1;
                    }
                    .plan-label {
                        font-size: 14px;
                        color: #6b7280;
                        font-weight: 500;
                    }
                    .plan-duration {
                        font-size: 12px;
                        color: #9ca3af;
                        margin-top: 4px;
                    }
                    .best-value {
                        position: absolute;
                        top: -10px;
                        right: -30px;
                        background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
                        color: white;
                        padding: 4px 30px;
                        font-size: 11px;
                        font-weight: 700;
                        transform: rotate(45deg);
                        transform-origin: center;
                    }
                    .benefits {
                        background: #f8fafc;
                        border: 1px solid #e2e8f0;
                        border-radius: 12px;
                        padding: 16px;
                        margin: 20px 0;
                    }
                    .benefit-item {
                        display: flex;
                        align-items: center;
                        margin-bottom: 8px;
                        color: #4b5563;
                        font-size: 14px;
                    }
                    .benefit-icon {
                        color: #10b981;
                        margin-right: 8px;
                        font-size: 16px;
                    }
                </style>
                <div class="boosting-container">
                    <p class="text-gray-600 text-center mb-6">
                        Boost your rental listing visibility
                    </p>
                    
                    <div class="plan-grid">
                        ${boostingPlans.map((plan, index) => `
                            <label class="plan-card ${selectedBoostingPlan?.id === plan.id ? 'selected' : ''}">
                                <input type="radio" name="boostingPlan" value='${JSON.stringify(plan)}' 
                                       ${selectedBoostingPlan?.id === plan.id ? 'checked' : ''}>
                                <div class="plan-price">$${plan.price}</div>
                                <div class="plan-label">${plan.label}</div>
                                <div class="plan-duration">${plan.days} days</div>
                                ${index === boostingPlans.length - 1 ? '<div class="best-value">BEST VALUE</div>' : ''}
                            </label>
                        `).join('')}
                    </div>
                    
                    <div class="benefits">
                        <div class="benefit-item">
                            <span class="benefit-icon">✓</span>
                            <span>Top placement in rental search results</span>
                        </div>
                        <div class="benefit-item">
                            <span class="benefit-icon">✓</span>
                            <span>3x more views & tenant inquiries</span>
                        </div>
                        <div class="benefit-item">
                            <span class="benefit-icon">✓</span>
                            <span>Priority badge on your listing</span>
                        </div>
                        <div class="benefit-item">
                            <span class="benefit-icon">✓</span>
                            <span>Extended visibility duration</span>
                        </div>
                    </div>
                    
                    <div class="text-center text-sm text-gray-500 mt-4">
                        Select a boosting plan for better visibility and faster rental
                    </div>
                </div>
            `,
            width: 500,
            padding: '2rem',
            showCloseButton: true,
            showCancelButton: true,
            confirmButtonText: selectedBoostingPlan ? `Select — $${selectedBoostingPlan.price}` : `Select Plan`,
            cancelButtonText: "Skip Boosting",
            confirmButtonColor: "#F59E0B",
            cancelButtonColor: "#6B7280",
            buttonsStyling: true,
            customClass: {
                confirmButton: '!py-3 !px-6 !rounded-lg !font-bold',
                cancelButton: '!py-3 !px-6 !rounded-lg !font-medium !border !border-gray-300',
                title: '!text-2xl !font-bold !text-gray-800 !mb-2'
            },
            didOpen: () => {
                // Auto-select first plan if none selected
                if (!selectedBoostingPlan) {
                    const firstPlan = boostingPlans[0];
                    setSelectedBoostingPlan(firstPlan);
                    Swal.getConfirmButton().innerHTML = `Select — $${firstPlan.price}`;
                    document.querySelector('.plan-card').classList.add('selected');
                }

                // Add event listeners to plan selection
                document.querySelectorAll('.plan-card input').forEach(radio => {
                    radio.addEventListener('change', (e) => {
                        const plan = JSON.parse(e.target.value);
                        setSelectedBoostingPlan(plan);
                        Swal.getConfirmButton().innerHTML = `Select — $${plan.price}`;

                        // Add selection animation
                        document.querySelectorAll('.plan-card').forEach(card => {
                            card.classList.remove('selected');
                        });
                        e.target.closest('.plan-card').classList.add('selected');
                    });
                });

                // Add click handlers for cards
                document.querySelectorAll('.plan-card').forEach(card => {
                    const radio = card.querySelector('input[type="radio"]');
                    card.addEventListener('click', () => {
                        if (!radio.checked) {
                            radio.checked = true;
                            radio.dispatchEvent(new Event('change', { bubbles: true }));
                        }
                    });
                });
            }
        }).then((result) => {
            if (result.isConfirmed && selectedBoostingPlan) {
                // Update form data with selected boosting plan
                safeUpdateFormData({
                    ...formData,
                    boostingPlan: selectedBoostingPlan,
                    postType: hasBothPremiumAndBoosting ? "premium_boosted" : "boosted"
                });

                Swal.fire({
                    icon: 'success',
                    title: 'Boosting Plan Selected!',
                    html: `
                        <div class="text-center">
                            <p class="mb-3">You selected: <strong>${selectedBoostingPlan.name}</strong></p>
                            <div class="bg-yellow-50 p-3 rounded-lg">
                                <p class="text-yellow-700">Your listing will be boosted for ${selectedBoostingPlan.days} days</p>
                                ${isPremiumMandatory ? `
                                <p class="text-yellow-700 mt-2">
                                    <strong>Total Payment:</strong> $2 (Mandatory Premium) + $${selectedBoostingPlan.price} (Boosting) = <strong>$${totalAmount}</strong>
                                </p>
                                ` : isPremium && isPremiumApplicable ? `
                                <p class="text-yellow-700 mt-2">
                                    <strong>Total Payment:</strong> $2 (Premium) + $${selectedBoostingPlan.price} (Boosting) = <strong>$${totalAmount}</strong>
                                </p>
                                ` : ''}
                            </div>
                        </div>
                    `,
                    timer: 2000,
                    showConfirmButton: false
                });
            } else if (result.dismiss === Swal.DismissReason.cancel) {
                // Remove boosting plan if user skips
                const updatedFormData = { ...formData };
                delete updatedFormData.boostingPlan;
                updatedFormData.postType = isPremiumMandatory ? "premium" : (isPremium && isPremiumApplicable ? "premium" : "normal");
                safeUpdateFormData(updatedFormData);
                setSelectedBoostingPlan(null);

                Swal.fire({
                    icon: 'info',
                    title: 'Boosting Skipped',
                    text: 'You can add boosting later if needed',
                    timer: 1500,
                    showConfirmButton: false
                });
            }
        });
    };

    // Show premium listing modal (for non-mandatory cases)
    const showPremiumListingModal = () => {
        if (!isPremiumApplicable) {
            Swal.fire({
                icon: 'info',
                title: 'Premium Listing Not Available',
                html: `
                    <div class="text-center">
                        <p class="mb-3">Premium listing is currently available only for properties in the United States.</p>
                        <p class="text-sm text-gray-600 mt-3">Your property is in ${stateName}, ${countryName}</p>
                    </div>
                `,
                confirmButtonText: 'OK',
                confirmButtonColor: '#3085d6'
            });
            return;
        }

        Swal.fire({
            title: '⭐ Premium Listing',
            html: `
                <div class="text-left space-y-4">
                    <p>Upgrade to <strong>Premium Listing</strong> for maximum visibility:</p>
                    
                    <div class="bg-linear-to-r from-purple-50 to-indigo-50 p-4 rounded-lg border border-purple-200">
                        <h4 class="font-bold text-purple-800 mb-2">Benefits:</h4>
                        <ul class="space-y-2 text-gray-700">
                            <li class="flex items-center gap-2">
                                <span class="text-green-500">✓</span>
                                <span>Featured at the top of search results</span>
                            </li>
                            <li class="flex items-center gap-2">
                                <span class="text-green-500">✓</span>
                                <span>Premium badge for credibility</span>
                            </li>
                            <li class="flex items-center gap-2">
                                <span class="text-green-500">✓</span>
                                <span>5x more views than regular listings</span>
                            </li>
                            <li class="flex items-center gap-2">
                                <span class="text-green-500">✓</span>
                                <span>Priority in email notifications to renters</span>
                            </li>
                            <li class="flex items-center gap-2">
                                <span class="text-green-500">✓</span>
                                <span>Highlighted in premium section</span>
                            </li>
                        </ul>
                    </div>
                    
                    <div class="bg-yellow-50 p-3 rounded-lg">
                        <p class="text-yellow-800">
                            <strong>Premium Price:</strong> $2 (one-time fee)
                        </p>
                        ${selectedBoostingPlan ? `
                        <div class="mt-2 p-2 bg-orange-50 rounded">
                            <p class="text-orange-700">
                                <strong>Boosting Plan:</strong> ${selectedBoostingPlan.name} - $${selectedBoostingPlan.price}
                            </p>
                            <p class="text-orange-800 font-bold mt-1">
                                <strong>Total Amount:</strong> $${totalAmount}
                            </p>
                        </div>
                        ` : ''}
                        <p class="text-sm text-yellow-700 mt-1">
                            Your property qualifies for premium listing in ${stateName}, ${countryName}
                        </p>
                    </div>
                </div>
            `,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: selectedBoostingPlan ? `Add Premium — Total: $${totalAmount}` : `Add Premium for $2`,
            cancelButtonText: 'Skip Premium',
            confirmButtonColor: '#8B5CF6',
            cancelButtonColor: '#6B7280',
            reverseButtons: true
        }).then((result) => {
            if (result.isConfirmed) {
                // Add premium to form data
                safeUpdateFormData({
                    ...formData,
                    isPremium: true,
                    premiumAmount: 2,
                    postType: selectedBoostingPlan ? "premium_boosted" : "premium"
                });

                Swal.fire({
                    icon: 'success',
                    title: 'Premium Added!',
                    html: `
                        <div class="text-center">
                            <p class="mb-3">Your listing will be featured as premium</p>
                            ${selectedBoostingPlan ? `
                            <div class="bg-purple-50 p-3 rounded-lg">
                                <p class="text-purple-700">
                                    <strong>Total Payment:</strong> $2 (Premium) + $${selectedBoostingPlan.price} (Boosting) = <strong>$${totalAmount}</strong>
                                </p>
                            </div>
                            ` : ''}
                        </div>
                    `,
                    timer: 1500,
                    showConfirmButton: false
                });
            } else if (result.dismiss === Swal.DismissReason.cancel) {
                // Remove premium if exists
                const updatedFormData = { ...formData };
                delete updatedFormData.isPremium;
                delete updatedFormData.premiumAmount;
                updatedFormData.postType = selectedBoostingPlan ? "boosted" : "normal";
                safeUpdateFormData(updatedFormData);

                Swal.fire({
                    icon: 'info',
                    title: 'Premium Skipped',
                    text: 'You can continue with regular listing',
                    timer: 1500,
                    showConfirmButton: false
                });
            }
        });
    };

    // Remove boosting plan
    const removeBoostingPlan = () => {
        Swal.fire({
            title: 'Remove Boosting?',
            text: 'Do you want to remove the boosting plan from your listing?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Remove',
            cancelButtonText: 'Keep'
        }).then((result) => {
            if (result.isConfirmed) {
                const updatedFormData = { ...formData };
                delete updatedFormData.boostingPlan;
                updatedFormData.postType = isPremiumMandatory ? "premium" : (isPremium && isPremiumApplicable ? "premium" : "normal");
                safeUpdateFormData(updatedFormData);
                setSelectedBoostingPlan(null);

                Swal.fire({
                    icon: 'success',
                    title: 'Boosting Removed!',
                    text: 'Your listing will be published as a normal post',
                    timer: 1500,
                    showConfirmButton: false
                });
            }
        });
    };

    // Submit listing to backend (ফ্রি পোস্টের জন্য)
    const submitListing = async (listingData) => {

        try {
            // Prepare data for server
            const requestData = {
                formData: listingData
            };

            // Send to backend - ফ্রি পোস্টের জন্য publish-rent-post endpoint
            const response = await fetch("https://zilloway-server-with-ver.vercel.app/api/rent-post/publish-rent-post", {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestData)
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('❌ Server error response:', errorText);

                try {
                    const errorData = JSON.parse(errorText);
                    throw new Error(errorData.message || `Failed to submit listing: ${response.status}`);
                } catch (parseError) {
                    console.log(parseError);

                    throw new Error(`Server error: ${response.status} - ${errorText}`);
                }
            }

            const result = await response.json();
            return result;

        } catch (error) {
            console.error('❌ Error in submitListing:', error);
            throw error;
        }
    };

    // Handle publish
    const handlePublish = async () => {
        if (!user) {
            Swal.fire({
                icon: 'error',
                title: 'Login Required',
                text: 'Please login to publish your listing',
                confirmButtonText: 'Login'
            });
            return;
        }

        setIsProcessing(true);

        try {
            // Calculate total amount
            const totalAmount = calculateTotalAmount();

            // Show confirmation dialog with mandatory premium warning
            let confirmationHtml = `
                <div class="text-left space-y-3">
                    <p>Your listing <strong>"${postingTitle}"</strong> will be published.</p>
                    ${photos.length > 0 ? `<p><strong>Photos:</strong> ${photos.length} photo(s) uploaded</p>` : ''}
            `;

            // Add mandatory premium notice if applicable
            if (isPremiumMandatory) {
                confirmationHtml += `
                    <div class="bg-red-50 border border-red-200 p-3 rounded-lg">
                        <p class="font-semibold text-red-800">⚠️ Mandatory Premium Listing</p>
                        <p class="text-red-700">
                            Premium listing is <strong>required</strong> for properties in ${stateName}, ${countryName}
                        </p>
                        <p class="text-red-700 font-bold">Amount: $2</p>
                    </div>
                `;
            } else if (isPremium && isPremiumApplicable) {
                confirmationHtml += `
                    <div class="bg-purple-50 border border-purple-200 p-3 rounded-lg">
                        <p class="font-semibold text-purple-800">Premium Listing: $2</p>
                        <p class="text-purple-700">Your listing will be featured prominently</p>
                    </div>
                `;
            }

            if (selectedBoostingPlan) {
                confirmationHtml += `
                    <div class="bg-yellow-50 border border-yellow-200 p-3 rounded-lg">
                        <p class="font-semibold text-yellow-800">Boosting Plan: ${selectedBoostingPlan.name}</p>
                        <p class="text-yellow-700">$${selectedBoostingPlan.price} for ${selectedBoostingPlan.days} days</p>
                    </div>
                `;
            }

            if (hasBothPremiumAndBoosting || selectedBoostingPlan || isPremiumMandatory || (isPremium && isPremiumApplicable)) {
                confirmationHtml += `
                    <div class="bg-linear-to-r from-purple-500 to-yellow-500 text-white p-3 rounded-lg">
                        <p class="font-bold text-center text-lg">Total Payment Amount: $${totalAmount}</p>
                        <p class="text-center text-sm opacity-90">
                            ${isPremiumMandatory ? '$2 (Mandatory Premium)' : ''}
                            ${isPremium && isPremiumApplicable && !isPremiumMandatory ? '$2 Premium' : ''}
                            ${selectedBoostingPlan ? (isPremiumMandatory || isPremium ? ` + $${selectedBoostingPlan.price} (Boosting)` : `$${selectedBoostingPlan.price} (Boosting)`) : ''}
                        </p>
                    </div>
                `;
            }

            confirmationHtml += `
                    <p class="text-sm text-gray-600">Your listing will be reviewed by our team within 4 hours.</p>
                </div>
            `;

            const confirmResult = await Swal.fire({
                title: 'Ready to Publish?',
                html: confirmationHtml,
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: hasBothPremiumAndBoosting ? `Publish & Pay $${totalAmount}` :
                    selectedBoostingPlan ? `Publish & Pay $${selectedBoostingPlan.price}` :
                        isPremiumMandatory ? `Publish & Pay $${totalAmount}` :
                            (isPremium && isPremiumApplicable) ? `Publish & Pay $${totalAmount}` :
                                'Publish Now',
                cancelButtonText: 'Review Again',
                confirmButtonColor: hasBothPremiumAndBoosting ? '#8B5CF6' :
                    selectedBoostingPlan ? '#F59E0B' :
                        isPremiumMandatory ? '#DC2626' :
                            (isPremium && isPremiumApplicable) ? '#8B5CF6' : '#3085d6',
                reverseButtons: true
            });

            if (confirmResult.isConfirmed) {
                // Check if payment is required
                const paymentRequired = selectedBoostingPlan || isPremiumMandatory || (isPremium && isPremiumApplicable);

                if (paymentRequired) {

                    // Determine payment type based on context
                    let paymentTypeForRent;

                    if (hasBothPremiumAndBoosting) {
                        paymentTypeForRent = "rent_post_premium_boosted";
                    } else if (selectedBoostingPlan) {
                        paymentTypeForRent = "rent_post_boosting";
                    } else if (isPremiumMandatory || (isPremium && isPremiumApplicable)) {
                        paymentTypeForRent = "rent_post_premium";
                    }

                    navigate('/payment-page', {
                        state: {
                            paymentType: paymentTypeForRent,
                            amount: totalAmount,
                            productName: postingTitle,
                            price: monthlyRent,
                            location: `${state.city || ''}, ${stateName}`,
                            category: "Rental Property",
                            country: countryName,
                            state: stateName,
                            city: state.city || '',
                            // ✅ ফটোগুলো সহ সম্পূর্ণ formData পাঠান
                            formData: {
                                ...formData,
                                userId: user.uid,
                                userEmail: user.email,
                                userName: user.displayName || user.email,
                                status: "pending",
                                createdAt: new Date().toISOString(),
                                postType: hasBothPremiumAndBoosting ? "premium_boosted" :
                                    selectedBoostingPlan ? "boosted" : "premium",
                                postCategory: "rent",
                                isRentPost: true,
                                // ✅ ফটোগুলো সঠিকভাবে কপি করুন
                                photos: [...(photos || [])].map(photo => ({
                                    url: photo.url,
                                    publicId: photo.publicId,
                                    caption: photo.caption || '',
                                    isPrimary: photo.isPrimary || false,
                                    id: photo.id || Date.now().toString()
                                }))
                            },
                            boostingPlan: selectedBoostingPlan,
                            premiumAmount: isPremiumMandatory ? 2 : (isPremium && isPremiumApplicable ? 2 : null),
                            isPremium: isPremiumMandatory || (isPremium && isPremiumApplicable),
                            isPremiumMandatory: isPremiumMandatory,
                            hasBoosting: !!selectedBoostingPlan,
                            isRentPostPayment: true,
                            // ✅ আলাদাভাবেও ফটোগুলো পাঠান
                            rentPhotos: [...(photos || [])]
                        }
                    });
                    return;
                }

                const finalFormData = {
                    ...formData,
                    userId: user.uid,
                    userEmail: user.email,
                    userName: user.displayName || user.email,
                    status: "pending",
                    createdAt: new Date().toISOString(),
                    postType: "normal",
                    boostingPlan: selectedBoostingPlan,
                    isPremium: isPremium,
                    premiumAmount: premiumAmount
                };

                const result = await submitListing(finalFormData);

                Swal.fire({
                    icon: 'success',
                    title: 'Listing Submitted Successfully!',
                    html: `
                        <div class="text-center space-y-3">
                            <p>Your listing <strong>"${postingTitle}"</strong> has been submitted.</p>
                            <div class="bg-green-50 p-3 rounded-lg">
                                <p class="text-green-700">${result.message}</p>
                                <p class="text-sm text-green-600">Status: ${result.postStatus === "approved" ? "Approved" : "Pending Review"}</p>
                            </div>
                        </div>
                    `,
                    showCancelButton: true,
                    confirmButtonText: 'View Post',
                    cancelButtonText: 'Go to Dashboard',
                    confirmButtonColor: '#3085d6',
                    cancelButtonColor: '#6b7280'
                }).then((swalResult) => {
                    if (swalResult.isConfirmed) {
                        if (result.payload && result.payload.postId) {
                            navigate(`/rent/${result.payload.postId}`);
                        } else {
                            navigate('/my-listings');
                        }
                    } else {
                        navigate('/my-listings');
                    }
                });
            }

        } catch (error) {
            console.error('❌ Error publishing listing:', error);
            Swal.fire({
                icon: 'error',
                title: 'Publishing Failed',
                text: error.message || 'Something went wrong. Please try again.',
                confirmButtonText: 'OK'
            });
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto md:p-6 space-y-6 mb-15">
            <PageHead
                title="zylowhub | review-publish"
            />
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Review Your Listing</h2>

            {/* Premium Listing Section - Show mandatory notice or optional button */}
            {isPremiumApplicable && (
                <section className={`p-6 rounded-lg border-2 shadow-lg ${isPremiumMandatory
                    ? 'bg-linear-to-r from-red-50 to-red-100 border-red-300'
                    : 'bg-linear-to-r from-purple-50 to-indigo-100 border-purple-300'}`}>
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div>
                            <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                                ⭐ Premium Listing
                                {isPremiumMandatory ? (
                                    <span className="px-3 py-1 bg-red-600 text-white text-sm rounded-full">
                                        Mandatory
                                    </span>
                                ) : isPremium && (
                                    <span className="px-3 py-1 bg-purple-600 text-white text-sm rounded-full">
                                        Selected
                                    </span>
                                )}
                            </h3>
                            <p className={`${isPremiumMandatory ? 'text-red-700' : 'text-purple-700'}`}>
                                {isPremiumMandatory ? (
                                    <>
                                        <strong>Mandatory Premium Listing:</strong> Premium listing is required for properties in {stateName}, {countryName}
                                    </>
                                ) : isPremium ? (
                                    `Premium listing selected for $2 - Maximum visibility for properties in ${stateName}`
                                ) : (
                                    `Eligible for premium listing in ${stateName}, ${countryName} - Get 5x more views!`
                                )}
                            </p>

                            {/* Show price information */}
                            <div className={`mt-2 p-3 rounded-lg ${isPremiumMandatory
                                ? 'bg-linear-to-r from-red-100 to-red-50 border border-red-200'
                                : 'bg-linear-to-r from-purple-100 to-yellow-100'}`}>
                                <p className={isPremiumMandatory ? 'text-red-800 font-bold' : 'text-purple-800 font-bold'}>
                                    {isPremiumMandatory ? 'Required Payment: $2' : 'Premium Price: $2'}
                                </p>
                                {hasBothPremiumAndBoosting && (
                                    <>
                                        <p className="text-sm text-gray-600 mt-1">
                                            ($2 Premium + ${selectedBoostingPlan.price} Boosting)
                                        </p>
                                        <p className="text-yellow-600 font-bold mt-1">
                                            Total Payment: ${totalAmount}
                                        </p>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Show button only if premium is NOT mandatory and NOT already selected */}
                        {!isPremiumMandatory && !isPremium && (
                            <div className="flex gap-3">
                                <button
                                    onClick={showPremiumListingModal}
                                    className="px-6 py-3 bg-linear-to-r from-purple-500 to-indigo-500 text-white rounded-lg hover:from-purple-600 hover:to-indigo-600 transition-all font-semibold shadow-lg"
                                >
                                    Add Premium Listing
                                </button>
                            </div>
                        )}
                    </div>
                </section>
            )}

            {/* Boosting Plan Section */}
            <section className="bg-linear-to-r from-yellow-50 to-orange-50 p-6 rounded-lg border-2 border-yellow-200 shadow-lg">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h3 className="text-xl font-bold text-yellow-800 mb-2">🚀 Boost Your Listing</h3>
                        <p className="text-yellow-700">
                            {selectedBoostingPlan
                                ? `You selected: ${selectedBoostingPlan.name} - $${selectedBoostingPlan.price} for ${selectedBoostingPlan.days} days`
                                : "Get 3x more views and top placement with boosting"
                            }
                        </p>
                        {selectedBoostingPlan && (
                            <div className="mt-2">
                                <ul className="space-y-1 text-sm text-yellow-600">
                                    {selectedBoostingPlan.features?.map((feature, idx) => (
                                        <li key={idx} className="flex items-center gap-2">
                                            <span>✓</span>
                                            <span>{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>

                    <div className="flex gap-3">
                        {selectedBoostingPlan ? (
                            <>
                                <button
                                    onClick={removeBoostingPlan}
                                    className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors font-medium"
                                >
                                    Remove
                                </button>
                                <button
                                    onClick={showBoostingPlanSelection}
                                    className="px-4 py-2 bg-yellow-100 text-yellow-800 rounded-lg hover:bg-yellow-200 transition-colors font-medium"
                                >
                                    Change Plan
                                </button>
                            </>
                        ) : (
                            <button
                                onClick={showBoostingPlanSelection}
                                className="px-6 py-3  bg-blue-400 text-white rounded-lg hover:from-yellow-600 hover:to-orange-600 transition-all font-semibold shadow-lg"
                            >
                                Select Boosting Plan
                            </button>
                        )}
                    </div>
                </div>
            </section>

            {/* Property Info */}
            <section className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <h3 className="text-xl font-semibold mb-4 text-gray-800">Property Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <p className="mb-2"><strong className="text-gray-700">Posting Title:</strong></p>
                        <p className="text-lg font-medium text-gray-900">{postingTitle}</p>
                    </div>
                    <div>
                        <p className="mb-2"><strong className="text-gray-700">Address:</strong></p>
                        <p className="text-gray-900">
                            {state.streetAddress}, {state.city}, {stateName} {state.zipCode}, {countryName}
                        </p>
                        {isPremiumApplicable && (
                            <div className="mt-1">
                                <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded ${isPremiumMandatory
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-green-100 text-green-800'}`}>
                                    {isPremiumMandatory ? '⚠️ Premium Required' : '✅ Eligible for premium listing'}
                                </span>
                            </div>
                        )}
                    </div>
                    <div>
                        <p><strong>Housing Type:</strong> {housingType}</p>
                        <p><strong>Square Footage:</strong> {squareFootage} sqft</p>
                        <p><strong>Bedrooms:</strong> {bedrooms}</p>
                        <p><strong>Bathrooms:</strong> {bathrooms}</p>
                    </div>
                    <div>
                        <p><strong>Laundry:</strong> {laundry}</p>
                        <p><strong>Parking:</strong> {parking}</p>
                        {availableDate && <p><strong>Available Date:</strong> {new Date(availableDate).toLocaleDateString()}</p>}
                    </div>
                </div>
                <div className="mt-4">
                    <p className="mb-2"><strong className="text-gray-700">Description:</strong></p>
                    <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">{description}</p>
                </div>
            </section>

            {/* Amenities */}
            <section className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <h3 className="text-xl font-semibold mb-4 text-gray-800">Amenities</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {catsOk && <div className="flex items-center gap-2 text-green-600"><span>✓</span> Cats Allowed</div>}
                    {dogsOk && <div className="flex items-center gap-2 text-green-600"><span>✓</span> Dogs Allowed</div>}
                    {furnished && <div className="flex items-center gap-2 text-green-600"><span>✓</span> Furnished</div>}
                    {noSmoking && <div className="flex items-center gap-2 text-green-600"><span>✓</span> No Smoking</div>}
                    {wheelchairAccessible && <div className="flex items-center gap-2 text-green-600"><span>✓</span> Wheelchair Access</div>}
                    {airConditioning && <div className="flex items-center gap-2 text-green-600"><span>✓</span> Air Conditioning</div>}
                    {evCharging && <div className="flex items-center gap-2 text-green-600"><span>✓</span> EV Charging</div>}
                </div>
            </section>

            {/* Rent Info */}
            <section className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <h3 className="text-xl font-semibold mb-4 text-gray-800">Rental Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                        <p className="text-sm text-blue-700">Monthly Rent</p>
                        <p className="text-3xl font-bold text-blue-900">${monthlyRent}</p>
                    </div>
                    {securityDeposit && (
                        <div className="bg-blue-50 p-4 rounded-lg">
                            <p className="text-sm text-blue-700">Security Deposit</p>
                            <p className="text-2xl font-bold text-blue-900">${securityDeposit}</p>
                        </div>
                    )}
                </div>
            </section>

            {/* Pet Policy */}
            <section className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <h3 className="text-xl font-semibold mb-4 text-gray-800">Pet Policy</h3>
                <div className="space-y-2">
                    <p><strong>Pets Allowed:</strong> {petsAllowed}</p>
                    {petPolicyNegotiable && <p><strong>Pet Policy Negotiable:</strong> Yes</p>}
                </div>
            </section>

            {/* Special Offer */}
            {offerStartDate && offerEndDate && (
                <section className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800">🎁 Special Offer</h3>
                    <div className="bg-yellow-50 p-4 rounded-lg">
                        <p className="text-yellow-800">
                            <strong>Duration:</strong> {new Date(offerStartDate).toLocaleDateString()} - {new Date(offerEndDate).toLocaleDateString()}
                        </p>
                        <p className="text-yellow-800 mt-2">{offerDescription}</p>
                    </div>
                </section>
            )}

            {/* Contact Info */}
            <section className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <h3 className="text-xl font-semibold mb-4 text-gray-800">Contact Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <p><strong>Listed By:</strong> {listedBy}</p>
                        <p><strong>Contact Name:</strong> {contactName}</p>
                    </div>
                    <div>
                        <p><strong>Email:</strong> {email}</p>
                        <p><strong>Phone:</strong> {phoneNumber}
                            <span className={`ml-2 px-2 py-1 text-xs rounded ${showPhoneOnPost ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                {showPhoneOnPost ? "Visible" : "Hidden"}
                            </span>
                        </p>
                    </div>
                </div>
            </section>

            {/* Photos */}
            {photos.length > 0 && (
                <section className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800">Photos ({photos.length})</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {photos.map((photo, idx) => (
                            <div key={photo.id || idx} className="relative bg-gray-100 rounded-lg overflow-hidden aspect-square group">
                                <img
                                    src={photo.url}
                                    alt={photo.caption || `Photo ${idx + 1}`}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                                />
                                {photo.isPrimary && (
                                    <div className="absolute top-2 right-2 bg-green-600 text-white text-xs px-2 py-1 rounded shadow">
                                        Primary
                                    </div>
                                )}
                                {photo.caption && (
                                    <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-70 text-white text-xs p-2">
                                        {photo.caption}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Action Buttons */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-lg mb-14">
                <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-sm text-gray-600">
                        <p>Review all details carefully before publishing</p>
                        {isPremiumMandatory && (
                            <p className="text-red-600 font-medium">
                                ⚠️ Mandatory Premium: $2
                            </p>
                        )}
                        {selectedBoostingPlan && (
                            <p className="text-yellow-600 font-medium">
                                Boosting: {selectedBoostingPlan.name} (${selectedBoostingPlan.price})
                            </p>
                        )}
                        {isPremium && !isPremiumMandatory && isPremiumApplicable && (
                            <p className="text-purple-600 font-medium">
                                Premium Listing: $2
                            </p>
                        )}
                        {hasBothPremiumAndBoosting && (
                            <p className="text-gradient-to-r from-purple-600 to-yellow-600 font-bold">
                                Total Payment: ${totalAmount}
                            </p>
                        )}
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={() => window.history.back()}
                            className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                        >
                            Back to Edit
                        </button>

                        <button
                            onClick={handlePublish}
                            disabled={isProcessing}
                            className={`px-1 md:px-8 py-3 rounded-lg font-semibold transition-all shadow-lg ${isProcessing
                                ? 'bg-gray-400 cursor-not-allowed '
                                : hasBothPremiumAndBoosting
                                    ? 'bg-linear-to-r from-purple-500 to-yellow-500 hover:from-purple-600 hover:to-yellow-600 text-white'
                                    : selectedBoostingPlan
                                        ? 'bg-linear-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white'
                                        : isPremiumMandatory
                                            ? 'bg-linear-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white'
                                            : (isPremium && isPremiumApplicable)
                                                ? 'bg-linear-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white'
                                                : 'bg-linear-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white'
                                }`}
                        >
                            {isProcessing ? (
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    Processing...
                                </div>
                            ) : hasBothPremiumAndBoosting ? (
                                `Publish & Pay $${totalAmount}`
                            ) : selectedBoostingPlan ? (
                                `Publish & Pay $${selectedBoostingPlan.price}`
                            ) : isPremiumMandatory ? (
                                `Publish & Pay $${totalAmount}`
                            ) : (isPremium && isPremiumApplicable) ? (
                                `Publish & Pay $${totalAmount}`
                            ) : (
                                'Publish for Free'
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReviewPublish;