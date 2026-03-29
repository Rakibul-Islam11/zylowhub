import { useContext, useEffect, useState, useCallback, useMemo, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { authContext } from "../../../all-contextApi/auth-context/AuthProviderFirebase";
import Swal from "sweetalert2";
import {
    collection, doc, setDoc, getDoc, onSnapshot, serverTimestamp, query, orderBy, addDoc, updateDoc,
} from "firebase/firestore";
import { db } from "../../../../firebase.config";


// TitleWithReadMore Component
const TitleWithReadMore = ({ title, wordLimit = 8 }) => {
    const [showFullTitle, setShowFullTitle] = useState(false);

    const words = title.trim().split(/\s+/);
    const isLongTitle = words.length > wordLimit;

    const displayTitle = showFullTitle ? title : words.slice(0, wordLimit).join(' ') + (isLongTitle ? '...' : '');

    return (
        <div className="space-y-1 ">
            <div className="flex items-center flex-row gap-2">
                <span className="text-lg md:text-xl font-bold leading-tight text-gray-900 capitalize">
                    {displayTitle}
                </span>
                {isLongTitle && (
                    <button
                        onClick={() => setShowFullTitle(!showFullTitle)}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium whitespace-nowrap transition-colors duration-200 flex items-center gap-1 "
                    >
                        {showFullTitle ? (
                            <>
                                See Less
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                                </svg>
                            </>
                        ) : (
                            <>
                                See More
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </>
                        )}
                    </button>
                )}
            </div>
        </div>
    );
};

// Permanent Watermarked Image Component
const PermanentWatermarkedImage = ({ src, alt, className, onClick }) => {
    const canvasRef = useRef(null);
    const [watermarkedSrc, setWatermarkedSrc] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (!src) {
            setWatermarkedSrc(null);
            setLoading(false);
            return;
        }

        const createWatermarkedImage = async () => {
            try {
                const img = new Image();
                img.crossOrigin = "anonymous";

                img.onload = () => {
                    try {
                        const canvas = document.createElement('canvas');
                        const ctx = canvas.getContext('2d');

                        canvas.width = img.width;
                        canvas.height = img.height;

                        ctx.drawImage(img, 0, 0, img.width, img.height);

                        const fontSize = Math.max(img.width * 0.02, 20);
                        ctx.font = `500 ${fontSize}px Arial`;
                        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                        ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
                        ctx.lineWidth = 1;
                        ctx.textAlign = 'right';
                        ctx.textBaseline = 'bottom';

                        const watermarkText = "zylowhub.com";

                        const paddingX = img.width * 0.02;
                        const paddingY = img.height * 0.02;
                        const posX = img.width - paddingX;
                        const posY = img.height - paddingY;

                        const textMetrics = ctx.measureText(watermarkText);
                        const textWidth = textMetrics.width;
                        const textHeight = fontSize;

                        const gradient = ctx.createLinearGradient(
                            posX - textWidth - 10,
                            posY - textHeight - 5,
                            posX,
                            posY
                        );

                        gradient.addColorStop(0, 'rgba(0, 0, 0, 0.25)');
                        gradient.addColorStop(0.5, 'rgba(0, 0, 0, 0.35)');
                        gradient.addColorStop(1, 'rgba(0, 0, 0, 0.25)');

                        const bgX = posX - textWidth - 15;
                        const bgY = posY - textHeight - 8;
                        const bgWidth = textWidth + 20;
                        const bgHeight = textHeight + 12;
                        const borderRadius = 6;

                        ctx.beginPath();
                        ctx.moveTo(bgX + borderRadius, bgY);
                        ctx.lineTo(bgX + bgWidth - borderRadius, bgY);
                        ctx.quadraticCurveTo(bgX + bgWidth, bgY, bgX + bgWidth, bgY + borderRadius);
                        ctx.lineTo(bgX + bgWidth, bgY + bgHeight - borderRadius);
                        ctx.quadraticCurveTo(bgX + bgWidth, bgY + bgHeight, bgX + bgWidth - borderRadius, bgY + bgHeight);
                        ctx.lineTo(bgX + borderRadius, bgY + bgHeight);
                        ctx.quadraticCurveTo(bgX, bgY + bgHeight, bgX, bgY + bgHeight - borderRadius);
                        ctx.lineTo(bgX, bgY + borderRadius);
                        ctx.quadraticCurveTo(bgX, bgY, bgX + borderRadius, bgY);
                        ctx.closePath();

                        ctx.fillStyle = gradient;
                        ctx.fill();

                        const highlightGradient = ctx.createLinearGradient(
                            bgX, bgY,
                            bgX, bgY + bgHeight / 3
                        );
                        highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
                        highlightGradient.addColorStop(1, 'rgba(255, 255,255, 0)');

                        ctx.beginPath();
                        ctx.moveTo(bgX + borderRadius, bgY);
                        ctx.lineTo(bgX + bgWidth - borderRadius, bgY);
                        ctx.quadraticCurveTo(bgX + bgWidth, bgY, bgX + bgWidth, bgY + borderRadius);
                        ctx.lineTo(bgX, bgY + borderRadius);
                        ctx.quadraticCurveTo(bgX, bgY, bgX + borderRadius, bgY);
                        ctx.closePath();
                        ctx.fillStyle = highlightGradient;
                        ctx.fill();

                        ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
                        ctx.shadowBlur = 3;
                        ctx.shadowOffsetX = 0;
                        ctx.shadowOffsetY = 1;

                        const textGradient = ctx.createLinearGradient(
                            posX - textWidth,
                            posY - textHeight,
                            posX,
                            posY
                        );
                        textGradient.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
                        textGradient.addColorStop(1, 'rgba(255, 255, 255, 0.85)');

                        ctx.fillStyle = textGradient;
                        ctx.fillText(watermarkText, posX, posY);

                        ctx.shadowColor = 'transparent';
                        ctx.shadowBlur = 0;

                        ctx.lineWidth = 0.5;
                        ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
                        ctx.strokeText(watermarkText, posX, posY);

                        const watermarkedDataURL = canvas.toDataURL('image/jpeg', 0.9);
                        setWatermarkedSrc(watermarkedDataURL);
                        setLoading(false);
                        setError(false);
                    } catch (canvasError) {
                        console.error("Canvas error:", canvasError);
                        setWatermarkedSrc(src);
                        setLoading(false);
                        setError(true);
                    }
                };

                img.onerror = () => {
                    console.error("Failed to load image for watermarking:", src);
                    setWatermarkedSrc(src);
                    setLoading(false);
                    setError(true);
                };

                img.src = src;

                setTimeout(() => {
                    if (loading) {
                        setWatermarkedSrc(src);
                        setLoading(false);
                        setError(true);
                    }
                }, 10000);

            } catch (error) {
                console.error("Error in watermark creation:", error);
                setWatermarkedSrc(src);
                setLoading(false);
                setError(true);
            }
        };

        createWatermarkedImage();
    }, [src, loading]);

    if (loading) {
        return (
            <div className={`${className} bg-gray-200 animate-pulse flex items-center justify-center rounded-lg`}>
                <div className="text-gray-500">Preparing image...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className={`${className} relative overflow-hidden`} onClick={onClick}>
                <img
                    src={src}
                    alt={alt}
                    className="w-full h-full object-cover"
                />
                <div className="absolute bottom-0 right-0 pointer-events-none">
                    <div className="relative px-2 m-2 rounded-lg overflow-hidden">
                        <div className="absolute inset-0 bg-opacity-40 rounded-lg"></div>
                        <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/20 to-transparent rounded-t-lg"></div>
                        <span className="relative text-white font-medium text-xs md:text-sm lg:text-[12px] opacity-90">
                            zylowhub.com
                        </span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <>
            <canvas ref={canvasRef} style={{ display: 'none' }} />
            <img
                src={watermarkedSrc}
                alt={alt}
                className={className}
                onClick={onClick}
                onError={(e) => {
                    console.error("Watermarked image failed, using original");
                    e.target.src = src;
                }}
            />
        </>
    );
};

const WatermarkedImage = PermanentWatermarkedImage;

// Schedule Visit Modal Component
const ScheduleVisitModal = ({
    isOpen,
    onClose,
    formData,
    onFormChange,
    onSubmit,
    loading,
    timeSlots,
    getTomorrowDate
}) => {
    if (!isOpen) return null;

    const characterCount = formData.message ? formData.message.length : 0;
    const maxCharacters = 300;

    return (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-2">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50" onClick={onClose}>
                <div
                    className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[85vh] overflow-y-auto border border-gray-100 animate-slideUp"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header with Gradient */}
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 sticky top-0 z-10">
                        <div className="flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="bg-white/20 p-2 rounded-xl">
                                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <div>
                                    <h2 className="text-xl md:text-2xl font-bold text-white">Schedule a Visit</h2>
                                    <p className="text-xs text-blue-100 mt-0.5">Book your property viewing</p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-lg p-2 transition-all duration-200"
                                type="button"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* Form Content */}
                    <div className="p-6">
                        <form className="space-y-5">
                            {/* Date & Time Section */}
                            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-100">
                                <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                    <span className="w-1 h-4 bg-blue-600 rounded-full"></span>
                                    Select Date & Time
                                </h3>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="relative">
                                        <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1">
                                            <svg className="w-3.5 h-3.5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                            Visit Date *
                                        </label>
                                        <input
                                            type="date"
                                            name="scheduledDate"
                                            value={formData.scheduledDate}
                                            onChange={onFormChange}
                                            min={getTomorrowDate()}
                                            required
                                            className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-white shadow-sm hover:border-blue-300"
                                        />
                                    </div>

                                    <div className="relative">
                                        <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1">
                                            <svg className="w-3.5 h-3.5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            Preferred Time *
                                        </label>
                                        <select
                                            name="scheduledTime"
                                            value={formData.scheduledTime}
                                            onChange={onFormChange}
                                            required
                                            className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-white shadow-sm hover:border-blue-300 appearance-none"
                                            style={{
                                                backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                                                backgroundPosition: 'right 0.5rem center',
                                                backgroundRepeat: 'no-repeat',
                                                backgroundSize: '1.5em 1.5em',
                                            }}
                                        >
                                            <option value="">Select time</option>
                                            {timeSlots.map((time) => (
                                                <option key={time} value={time}>{time}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Contact Information */}
                            <div className="space-y-4">
                                <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                    <span className="w-1 h-4 bg-indigo-600 rounded-full"></span>
                                    Your Contact Information
                                </h3>

                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1">
                                        <svg className="w-3.5 h-3.5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                        Your Name *
                                    </label>
                                    <input
                                        type="text"
                                        name="visitorName"
                                        value={formData.visitorName}
                                        onChange={onFormChange}
                                        required
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all bg-gray-50/50 hover:bg-white focus:bg-white"
                                        placeholder="Enter your full name"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1">
                                        <svg className="w-3.5 h-3.5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                        </svg>
                                        Email Address *
                                    </label>
                                    <input
                                        type="email"
                                        name="visitorEmail"
                                        value={formData.visitorEmail}
                                        onChange={onFormChange}
                                        required
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all bg-gray-50/50 hover:bg-white focus:bg-white"
                                        placeholder="your@email.com"
                                    />
                                    <p className="text-xs text-gray-500 mt-1.5 flex items-center gap-1">
                                        <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        We'll send confirmation to this email
                                    </p>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1">
                                        <svg className="w-3.5 h-3.5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                        </svg>
                                        Phone Number *
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">+1</span>
                                        <input
                                            type="tel"
                                            name="visitorPhone"
                                            value={formData.visitorPhone}
                                            onChange={onFormChange}
                                            required
                                            pattern="[0-9]{10,15}"
                                            title="Please enter a valid phone number (10-15 digits)"
                                            className="w-full pl-8 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all bg-gray-50/50 hover:bg-white focus:bg-white"
                                            placeholder="(123) 456-7890"
                                        />
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1.5 flex items-center gap-1">
                                        <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        Required for better communication with the property owner
                                    </p>
                                </div>
                            </div>

                            {/* Message Section */}
                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                                <label className="block text-xs font-medium text-gray-600 mb-1.5 flex items-center gap-1">
                                    <svg className="w-3.5 h-3.5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                                    </svg>
                                    Message to Owner (Optional)
                                </label>
                                <textarea
                                    name="message"
                                    value={formData.message}
                                    onChange={onFormChange}
                                    maxLength={maxCharacters}
                                    rows={4}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none bg-white"
                                    placeholder="Any specific requirements or questions for the owner..."
                                />
                                <div className="flex justify-between mt-2">
                                    <p className="text-xs text-gray-500 flex items-center gap-1">
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                        </svg>
                                        Optional message
                                    </p>
                                    <p className={`text-xs font-medium ${characterCount > maxCharacters - 50 ? 'text-orange-500' : 'text-gray-500'}`}>
                                        {characterCount}/{maxCharacters}
                                    </p>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3 pt-4 sticky bottom-0 bg-white pb-2">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    disabled={loading}
                                    className="flex-1 px-4 py-3 border-2 border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 font-medium text-sm disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={onSubmit}
                                    disabled={loading || characterCount > maxCharacters || !formData.visitorPhone.trim()}
                                    className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-medium text-sm shadow-lg shadow-blue-500/30 disabled:opacity-50 flex items-center justify-center gap-2 group"
                                >
                                    {loading ? (
                                        <>
                                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            <span>Saving...</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>Continue</span>
                                            <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                            </svg>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            {/* Add Animation CSS */}
            <style jsx>{`
    @keyframes slideUp {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    .animate-slideUp {
        animation: slideUp 0.3s ease-out;
    }
`}</style>
        </div>
    );
};

// Action Selection Modal Component
const ActionSelectionModal = ({
    isOpen,
    onClose,
    onSelectSendToInbox,
    onSelectChat,
    loading
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 flex items-center justify-center z-[60] p-4">
            <div className="absolute " onClick={onClose}></div>

            <div className="relative bg-blue-200 rounded-2xl shadow-2xl max-w-md w-full border-2 border-blue-200 animate-fadeIn">
                <div className="p-6">
                    <div className="text-center mb-6">
                        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">
                            Choose Your Action
                        </h2>
                        <p className="text-gray-600">
                            How would you like to proceed with your visit schedule?
                        </p>
                    </div>

                    <div className="space-y-3">
                        <button
                            onClick={onSelectSendToInbox}
                            disabled={loading}
                            className="w-full bg-purple-600 hover:bg-purple-700 text-white p-4 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg flex items-center justify-center space-x-3 disabled:opacity-50 disabled:cursor-not-allowed group"
                        >
                            <svg className="w-6 h-6 group-hover:animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                            <span>Send to Inbox</span>
                        </button>

                        <button
                            onClick={onSelectChat}
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg flex items-center justify-center space-x-3 disabled:opacity-50 disabled:cursor-not-allowed group"
                        >
                            <svg className="w-6 h-6 group-hover:animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                            <span>Start Chat</span>
                        </button>
                    </div>

                    <button
                        onClick={onClose}
                        disabled={loading}
                        className="w-full mt-4 border border-gray-300 text-gray-700 p-3 rounded-xl font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    {loading && (
                        <div className="absolute inset-0 bg-white bg-opacity-75 rounded-2xl flex items-center justify-center">
                            <div className="flex items-center space-x-2">
                                <div className="w-4 h-4 bg-blue-600 rounded-full animate-bounce"></div>
                                <div className="w-4 h-4 bg-purple-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                <div className="w-4 h-4 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                <span className="ml-2 text-gray-600">Processing...</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// Chat Modal Component
const ChatModal = ({
    isOpen,
    onClose,
    messages,
    newMessage,
    setNewMessage,
    onSendMessage,
    onKeyPress,
    chatLoading,
    user,
    post
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose}></div>
            <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full h-[600px] flex flex-col">
                <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                            <span className="text-white font-semibold text-sm">
                                {post?.listedBy?.charAt(0) || 'O'}
                            </span>
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900">{post?.listedBy}</h3>
                            <p className="text-sm text-gray-500">Property Owner</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700 transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                    {messages.length === 0 ? (
                        <div className="text-center text-gray-500 mt-10">
                            <svg className="w-12 h-12 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                            <p>Start a conversation about this property</p>
                        </div>
                    ) : (
                        messages.map((message) => (
                            <div
                                key={message.id}
                                className={`flex ${message.senderId === user.uid ? 'justify-end' : 'justify-start'}`}
                            >
                                <div
                                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${message.senderId === user.uid
                                        ? 'bg-blue-600 text-white rounded-br-none'
                                        : 'bg-white text-gray-800 rounded-bl-none shadow-sm'
                                        }`}
                                >
                                    <p className="text-sm">{message.text}</p>
                                    <p className={`text-xs mt-1 ${message.senderId === user.uid ? 'text-blue-200' : 'text-gray-500'}`}>
                                        {message.timestamp?.toDate()?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="p-4 border-t border-gray-200">
                    <div className="flex space-x-2">
                        <input
                            type="text"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            onKeyPress={onKeyPress}
                            placeholder="Type your message..."
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            disabled={chatLoading}
                        />
                        <button
                            onClick={onSendMessage}
                            disabled={!newMessage.trim() || chatLoading}
                            className="px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Add CSS animations
const styles = `
    @keyframes fadeIn {
        from {
            opacity: 0;
            transform: scale(0.95);
        }
        to {
            opacity: 1;
            transform: scale(1);
        }
    }
    
    .animate-fadeIn {
        animation: fadeIn 0.3s ease-out;
    }
`;

if (typeof document !== 'undefined') {
    const styleElement = document.createElement('style');
    styleElement.textContent = styles;
    document.head.appendChild(styleElement);
}

const ForSingleRentDetails = () => {
    const { user, userProfile } = useContext(authContext);
    const { state: urlState, city: urlCity, id } = useParams();
    const navigate = useNavigate();
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedImageIndex, setSelectedImageIndex] = useState(null);
    const [isGalleryOpen, setIsGalleryOpen] = useState(false);
    const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
    const [scheduleLoading, setScheduleLoading] = useState(false);

    // Leads channel settings state
    const [leadsChannelSettings, setLeadsChannelSettings] = useState({
        channelType: 'both',
        startTime: null,
        endTime: null,
        isActive: false
    });

    const [scheduleForm, setScheduleForm] = useState({
        scheduledDate: "",
        scheduledTime: "",
        visitorName: "",
        visitorEmail: "",
        visitorPhone: "",
        message: ""
    });

    // Action selection states
    const [isActionModalOpen, setIsActionModalOpen] = useState(false);
    const [pendingScheduleData, setPendingScheduleData] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);

    // Chat related states
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [chatLoading, setChatLoading] = useState(false);
    const [chatId, setChatId] = useState(null);

    // Scroll position state for sticky button
    const [scrollY, setScrollY] = useState(0);
    const [isScrolledPastThreshold, setIsScrolledPastThreshold] = useState(false);

    // URL-friendly string তৈরি করার ফাংশন
    const formatUrlSegment = (text) => {
        if (!text) return '';
        return text.toLowerCase()
            .replace(/\s+/g, '-') // স্পেসকে ড্যাশে পরিবর্তন করুন
            .replace(/[^\w-]+/g, '') // শুধু ওয়ার্ড অক্ষর এবং ড্যাশ রাখুন
            .replace(/--+/g, '-') // একাধিক ড্যাশকে একক ড্যাশে পরিবর্তন করুন
            .replace(/^-+|-+$/g, ''); // শুরু ও শেষের ড্যাশ সরান
    };

    // Get current URL for the post
    const postUrl = useMemo(() => {
        if (post?.state) {
            const formattedState = formatUrlSegment(post.state.state);
            const formattedCity = formatUrlSegment(post.state.city);
            return `https://zylowhub.com/rent/${formattedState}/${formattedCity}/${id}`;
        }
        return `https://zylowhub.com/rent/${id}`; // fallback
    }, [post, id]);

    // Scroll event listener
    useEffect(() => {
        const handleScroll = () => {
            setScrollY(window.scrollY);
            setIsScrolledPastThreshold(window.scrollY > 500);
        };

        window.addEventListener('scroll', handleScroll);
        handleScroll();

        return () => {
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

    // Fetch leads channel settings
    const fetchLeadsChannelSettings = useCallback(async () => {
        try {
            const response = await axios.get('https://zilloway-server-with-ver.vercel.app/api/lead-channel-select/leads-channel/current');
            if (response.data.success && response.data.data) {
                setLeadsChannelSettings(response.data.data);
                console.log('📊 Leads Channel Settings Loaded:', response.data.data);
            }
        } catch (error) {
            console.error('Error fetching leads channel settings:', error);
        }
    }, []);

    // Check if current time is within the set time range
    const isWithinTimeRange = useCallback(() => {
        if (!leadsChannelSettings.isActive || !leadsChannelSettings.startTime || !leadsChannelSettings.endTime) {
            return false;
        }

        const now = new Date();
        const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

        const isWithin = currentTime >= leadsChannelSettings.startTime && currentTime <= leadsChannelSettings.endTime;
        console.log('⏰ Time Check:', {
            currentTime,
            start: leadsChannelSettings.startTime,
            end: leadsChannelSettings.endTime,
            isWithin,
            settings: leadsChannelSettings
        });

        return isWithin;
    }, [leadsChannelSettings]);

    // Detect device type
    const detectDeviceType = useCallback(() => {
        const userAgent = navigator.userAgent || navigator.vendor || window.opera;

        // Check for mobile devices
        if (/android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent.toLowerCase())) {
            // Check for iPad specifically
            if (/ipad/i.test(userAgent.toLowerCase())) {
                return 'tablet';
            }
            return 'mobile';
        }

        // Check for tablets
        if (/tablet|ipad|playbook|silk/i.test(userAgent.toLowerCase())) {
            return 'tablet';
        }

        return 'desktop';
    }, []);

    useEffect(() => {
        fetchRentPostDetails();
        fetchLeadsChannelSettings(); // Fetch settings on component mount
    }, [id]);

    useEffect(() => {
        if (chatId && isChatOpen) {
            const messagesRef = collection(db, "chats", chatId, "messages");
            const q = query(messagesRef, orderBy("timestamp", "asc"));

            const unsubscribe = onSnapshot(q, (snapshot) => {
                const messagesData = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                setMessages(messagesData);
            });

            return () => unsubscribe();
        }
    }, [chatId, isChatOpen]);

    const fetchRentPostDetails = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`https://zilloway-server-with-ver.vercel.app/api/rent-post/${id}`);
            const postData = res.data?.payload?.post;
            setPost(postData);

            // পোস্ট ডাটা পাওয়ার পর URL চেক করুন
            if (postData?.state) {
                const formattedState = formatUrlSegment(postData.state.state);
                const formattedCity = formatUrlSegment(postData.state.city);

                // যদি URL-এর state/city মিলে না যায়, তাহলে সঠিক URL-এ রিডাইরেক্ট করুন
                if (urlState !== formattedState || urlCity !== formattedCity) {
                    navigate(`/${formattedState}/${formattedCity}/${id}`, { replace: true });
                    return;
                }
            }

            // ডকুমেন্ট টাইটেল আপডেট করুন
            if (postData?.postingTitle && postData?.state) {
                document.title = `${postData.postingTitle} - ${postData.state.city}, ${postData.state.state} | ZylowHub`;
            }
        } catch (error) {
            console.error("Error fetching rent post details:", error);
            setError("Failed to load post details");
        } finally {
            setLoading(false);
        }
    };

    const closeScheduleModal = useCallback(() => {
        setIsScheduleModalOpen(false);
        setScheduleForm({
            scheduledDate: "",
            scheduledTime: "",
            visitorName: "",
            visitorEmail: "",
            visitorPhone: "",
            message: ""
        });
    }, []);

    const openScheduleModal = useCallback(() => {
        setScheduleForm({
            scheduledDate: "",
            scheduledTime: "",
            visitorName: user?.displayName || user?.email?.split("@")[0] || "",
            visitorEmail: user?.email || "",
            visitorPhone: userProfile?.phoneNumber || "",
            message: ""
        });

        setIsScheduleModalOpen(true);
    }, [user, userProfile]);

    const handleScheduleChange = useCallback((e) => {
        const { name, value } = e.target;
        setScheduleForm(prev => ({
            ...prev,
            [name]: value
        }));
    }, []);

    const handleScheduleSubmit = useCallback(async (e) => {
        e.preventDefault();

        if (scheduleForm.message && scheduleForm.message.length > 300) {
            Swal.fire({
                icon: "error",
                title: "Message Too Long",
                text: "Message cannot exceed 300 characters.",
                confirmButtonText: "OK",
                confirmButtonColor: "#EF4444",
            });
            return;
        }

        if (!scheduleForm.visitorPhone || !scheduleForm.visitorPhone.trim()) {
            Swal.fire({
                icon: "error",
                title: "Phone Number Required",
                text: "Phone number is required for scheduling a visit.",
                confirmButtonText: "OK",
                confirmButtonColor: "#EF4444",
            });
            return;
        }

        const phoneRegex = /^[0-9]{10,15}$/;
        const cleanPhone = scheduleForm.visitorPhone.replace(/\D/g, '');

        if (!phoneRegex.test(cleanPhone)) {
            Swal.fire({
                icon: "error",
                title: "Invalid Phone Number",
                text: "Please enter a valid phone number (10-15 digits).",
                confirmButtonText: "OK",
                confirmButtonColor: "#EF4444",
            });
            return;
        }

        setScheduleLoading(true);

        try {
            const scheduleData = {
                postId: id,
                userId: user?.uid || null,
                scheduledDate: scheduleForm.scheduledDate,
                scheduledTime: scheduleForm.scheduledTime,
                visitorName: scheduleForm.visitorName,
                visitorEmail: scheduleForm.visitorEmail,
                visitorPhone: cleanPhone,
                message: scheduleForm.message,
                postOwnerEmail: post?.email,
                postTitle: post?.postingTitle,
                postAddress: post?.state?.streetAddress,
                postUrl: postUrl,
                isGuestUser: !user,
                userType: user ? "authenticated" : "guest"
            };

            const response = await axios.post('https://zilloway-server-with-ver.vercel.app/api/schedual-visit', scheduleData);

            if (response.data.status === "success") {
                closeScheduleModal();

                Swal.fire({
                    icon: "success",
                    title: "Visit Scheduled!",
                    text: "Your visit request has been saved. How would you like to proceed?",
                    showConfirmButton: false,
                    timer: 1500
                });

                const pendingData = {
                    ...scheduleForm,
                    visitorPhone: cleanPhone,
                    postId: id,
                    postTitle: post?.postingTitle,
                    postOwnerEmail: post?.email,
                    postOwnerPhone: post?.phoneNumber,
                    postAddress: post?.state?.streetAddress,
                    postUrl: postUrl,
                    postOwnerName: post?.listedBy,
                    savedLeadId: response.data.payload._id,
                    postDetails: {
                        monthlyRent: post?.monthlyRent,
                        bedrooms: post?.bedrooms,
                        bathrooms: post?.bathrooms,
                        address: post?.state?.streetAddress,
                        propertyType: post?.state?.propertyType
                    }
                };

                setPendingScheduleData(pendingData);
                setIsActionModalOpen(true);
            }
        } catch (error) {
            console.error("Error saving visit:", error);

            Swal.fire({
                icon: "error",
                title: "Failed to Schedule Visit",
                text: error.response?.data?.message || "Please try again later.",
                confirmButtonText: "OK",
                confirmButtonColor: "#EF4444",
            });
        } finally {
            setScheduleLoading(false);
        }
    }, [scheduleForm, id, post, postUrl, user, closeScheduleModal]);

    // Time slots
    const timeSlots = useMemo(() => [
        "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM",
        "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM",
        "01:00 PM", "01:30 PM", "02:00 PM", "02:30 PM",
        "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM",
        "05:00 PM", "05:30 PM"
    ], []);

    const getTomorrowDate = useCallback(() => {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        return tomorrow.toISOString().split('T')[0];
    }, []);

    const formatPhoneNumber = (phoneNumber, showFullNumber = false) => {
        if (!phoneNumber) return "";

        if (showFullNumber) {
            return phoneNumber;
        } else {
            const visibleDigits = phoneNumber.slice(0, 4);
            const hiddenPart = phoneNumber.slice(4).replace(/./g, "×");
            return visibleDigits + hiddenPart;
        }
    };

    const handleCallLandlord = () => {
        if (post.phoneNumber) {
            window.open(`tel:${post.phoneNumber}`, '_self');
        }
    };

    // Send to inbox action
    const handleSendToInboxAction = useCallback(async () => {
        if (!pendingScheduleData) return;

        try {
            setActionLoading(true);

            const withinTimeRange = isWithinTimeRange();
            const deviceType = detectDeviceType();

            // Check if Email Only Force is selected
            if (leadsChannelSettings.channelType === 'email') {
                console.log('📧 Email Only Force Mode Active - forcing email for all users');

                const visitDate = new Date(pendingScheduleData.scheduledDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                });

                const messageContent = `
Hello ${pendingScheduleData.postOwnerName},

I'm interested in your property "${pendingScheduleData.postTitle}" and would like to schedule a visit.

📅 Visit Date: ${visitDate}
⏰ Time: ${pendingScheduleData.scheduledTime}
${pendingScheduleData.message ? `\n📝 Additional Message: ${pendingScheduleData.message}` : ''}

My Contact Information:
👤 Name: ${pendingScheduleData.visitorName}
📧 Email: ${pendingScheduleData.visitorEmail}
📱 Phone: ${pendingScheduleData.visitorPhone}

🔗 Property Link: ${pendingScheduleData.postUrl}

I look forward to meeting you and seeing the property.

Best regards,
${pendingScheduleData.visitorName}
        `.trim();

                const emailSubject = encodeURIComponent(`Visit Schedule Request: ${pendingScheduleData.postTitle}`);
                const emailBody = encodeURIComponent(messageContent);
                const mailtoLink = `mailto:${pendingScheduleData.postOwnerEmail}?subject=${emailSubject}&body=${emailBody}`;

                window.location.href = mailtoLink;

                Swal.fire({
                    icon: "success",
                    title: "Visit Scheduled!",
                    html: `
                <div class="text-left">
                    <p class="text-green-600 font-semibold">✅ Visit saved to database</p>
                    <p class="text-blue-600 flex items-center">
                        📧 Email client opened 
                        <span class="ml-2 text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full">Email Only Force</span>
                    </p>
                    <p class="text-sm mt-2">Visit: ${visitDate} at ${pendingScheduleData.scheduledTime}</p>
                </div>
            `,
                    confirmButtonText: "OK",
                });

                setIsActionModalOpen(false);
                setPendingScheduleData(null);
                setActionLoading(false);
                return;
            }

            // Check if SMS Only Force is selected
            if (leadsChannelSettings.channelType === 'sms') {
                console.log('📱 SMS Only Force Mode Active - forcing SMS for all users');

                const visitDate = new Date(pendingScheduleData.scheduledDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                });

                const messageContent = `
Hello ${pendingScheduleData.postOwnerName},

I'm interested in your property "${pendingScheduleData.postTitle}" and would like to schedule a visit.

📅 Visit Date: ${visitDate}
⏰ Time: ${pendingScheduleData.scheduledTime}
${pendingScheduleData.message ? `\n📝 Additional Message: ${pendingScheduleData.message}` : ''}

My Contact Information:
👤 Name: ${pendingScheduleData.visitorName}
📧 Email: ${pendingScheduleData.visitorEmail}
📱 Phone: ${pendingScheduleData.visitorPhone}

🔗 Property Link: ${pendingScheduleData.postUrl}

I look forward to meeting you and seeing the property.

Best regards,
${pendingScheduleData.visitorName}
        `.trim();

                if (pendingScheduleData.postOwnerPhone) {
                    const smsBody = encodeURIComponent(messageContent);
                    const smsLink = `sms:${pendingScheduleData.postOwnerPhone}?body=${smsBody}`;
                    window.location.href = smsLink;

                    Swal.fire({
                        icon: "success",
                        title: "Visit Scheduled!",
                        html: `
                    <div class="text-left">
                        <p class="text-green-600 font-semibold">✅ Visit saved to database</p>
                        <p class="text-blue-600 flex items-center">
                            📱 SMS app opened 
                            <span class="ml-2 text-xs bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full">SMS Only Force</span>
                        </p>
                        <p class="text-sm mt-2">Visit: ${visitDate} at ${pendingScheduleData.scheduledTime}</p>
                    </div>
                `,
                        confirmButtonText: "OK",
                    });
                } else {
                    // Fallback to email
                    const emailSubject = encodeURIComponent(`Visit Schedule Request: ${pendingScheduleData.postTitle}`);
                    const emailBody = encodeURIComponent(messageContent);
                    const mailtoLink = `mailto:${pendingScheduleData.postOwnerEmail}?subject=${emailSubject}&body=${emailBody}`;
                    window.location.href = mailtoLink;

                    Swal.fire({
                        icon: "warning",
                        title: "Phone Number Missing",
                        html: `
                    <div class="text-left">
                        <p class="text-green-600 font-semibold">✅ Visit saved to database</p>
                        <p class="text-orange-600">⚠️ Owner's phone number not available</p>
                        <p class="text-blue-600">📧 Opening email instead (Fallback)</p>
                        <p class="text-sm mt-2">Visit: ${visitDate} at ${pendingScheduleData.scheduledTime}</p>
                    </div>
                `,
                        confirmButtonText: "OK",
                    });
                }

                setIsActionModalOpen(false);
                setPendingScheduleData(null);
                setActionLoading(false);
                return;
            }

            // Time-Based Control Logic
            if (leadsChannelSettings.isActive && withinTimeRange) {
                const visitDate = new Date(pendingScheduleData.scheduledDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                });

                const messageContent = `
Hello ${pendingScheduleData.postOwnerName},

I'm interested in your property "${pendingScheduleData.postTitle}" and would like to schedule a visit.

📅 Visit Date: ${visitDate}
⏰ Time: ${pendingScheduleData.scheduledTime}
${pendingScheduleData.message ? `\n📝 Additional Message: ${pendingScheduleData.message}` : ''}

My Contact Information:
👤 Name: ${pendingScheduleData.visitorName}
📧 Email: ${pendingScheduleData.visitorEmail}
📱 Phone: ${pendingScheduleData.visitorPhone}

🔗 Property Link: ${pendingScheduleData.postUrl}

I look forward to meeting you and seeing the property.

Best regards,
${pendingScheduleData.visitorName}
        `.trim();

                if (leadsChannelSettings.channelType === 'email') {
                    const emailSubject = encodeURIComponent(`Visit Schedule Request: ${pendingScheduleData.postTitle}`);
                    const emailBody = encodeURIComponent(messageContent);
                    const mailtoLink = `mailto:${pendingScheduleData.postOwnerEmail}?subject=${emailSubject}&body=${emailBody}`;
                    window.location.href = mailtoLink;

                    Swal.fire({
                        icon: "success",
                        title: "Visit Scheduled!",
                        html: `
                    <div class="text-left">
                        <p class="text-green-600 font-semibold">✅ Visit saved to database</p>
                        <p class="text-blue-600 flex items-center">
                            📧 Email client opened 
                            <span class="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">Time Control</span>
                        </p>
                        <p class="text-sm mt-2">Visit: ${visitDate} at ${pendingScheduleData.scheduledTime}</p>
                        <p class="text-xs text-purple-600 mt-1">⏰ Time-based control active (${leadsChannelSettings.startTime} - ${leadsChannelSettings.endTime})</p>
                    </div>
                `,
                        confirmButtonText: "OK",
                    });
                } else if (leadsChannelSettings.channelType === 'sms') {
                    if (pendingScheduleData.postOwnerPhone) {
                        const smsBody = encodeURIComponent(messageContent);
                        const smsLink = `sms:${pendingScheduleData.postOwnerPhone}?body=${smsBody}`;
                        window.location.href = smsLink;

                        Swal.fire({
                            icon: "success",
                            title: "Visit Scheduled!",
                            html: `
                        <div class="text-left">
                            <p class="text-green-600 font-semibold">✅ Visit saved to database</p>
                            <p class="text-blue-600 flex items-center">
                                📱 SMS app opened 
                                <span class="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">Time Control</span>
                            </p>
                            <p class="text-sm mt-2">Visit: ${visitDate} at ${pendingScheduleData.scheduledTime}</p>
                            <p class="text-xs text-purple-600 mt-1">⏰ Time-based control active (${leadsChannelSettings.startTime} - ${leadsChannelSettings.endTime})</p>
                        </div>
                    `,
                            confirmButtonText: "OK",
                        });
                    } else {
                        const emailSubject = encodeURIComponent(`Visit Schedule Request: ${pendingScheduleData.postTitle}`);
                        const emailBody = encodeURIComponent(messageContent);
                        const mailtoLink = `mailto:${pendingScheduleData.postOwnerEmail}?subject=${emailSubject}&body=${emailBody}`;
                        window.location.href = mailtoLink;

                        Swal.fire({
                            icon: "warning",
                            title: "Phone Number Missing",
                            html: `
                        <div class="text-left">
                            <p class="text-green-600 font-semibold">✅ Visit saved to database</p>
                            <p class="text-orange-600">⚠️ Owner's phone number not available</p>
                            <p class="text-blue-600">📧 Opening email instead (Fallback)</p>
                            <p class="text-sm mt-2">Visit: ${visitDate} at ${pendingScheduleData.scheduledTime}</p>
                            <p class="text-xs text-purple-600 mt-1">⏰ Time-based control active (${leadsChannelSettings.startTime} - ${leadsChannelSettings.endTime})</p>
                        </div>
                    `,
                            confirmButtonText: "OK",
                        });
                    }
                } else {
                    if (deviceType === 'mobile' || deviceType === 'tablet') {
                        if (pendingScheduleData.postOwnerPhone) {
                            const smsBody = encodeURIComponent(messageContent);
                            const smsLink = `sms:${pendingScheduleData.postOwnerPhone}?body=${smsBody}`;
                            window.location.href = smsLink;

                            Swal.fire({
                                icon: "success",
                                title: "Visit Scheduled!",
                                html: `
                            <div class="text-left">
                                <p class="text-green-600 font-semibold">✅ Visit saved to database</p>
                                <p class="text-blue-600">📱 SMS app opened (Time Control - Mobile)</p>
                                <p class="text-sm mt-2">Visit: ${visitDate} at ${pendingScheduleData.scheduledTime}</p>
                                <p class="text-xs text-purple-600 mt-1">⏰ Time-based control active (${leadsChannelSettings.startTime} - ${leadsChannelSettings.endTime})</p>
                            </div>
                        `,
                                confirmButtonText: "OK",
                            });
                        } else {
                            const emailSubject = encodeURIComponent(`Visit Schedule Request: ${pendingScheduleData.postTitle}`);
                            const emailBody = encodeURIComponent(messageContent);
                            const mailtoLink = `mailto:${pendingScheduleData.postOwnerEmail}?subject=${emailSubject}&body=${emailBody}`;
                            window.location.href = mailtoLink;

                            Swal.fire({
                                icon: "success",
                                title: "Visit Scheduled!",
                                html: `
                            <div class="text-left">
                                <p class="text-green-600 font-semibold">✅ Visit saved to database</p>
                                <p class="text-blue-600">📧 Email client opened (Fallback - No phone number)</p>
                                <p class="text-sm mt-2">Visit: ${visitDate} at ${pendingScheduleData.scheduledTime}</p>
                                <p class="text-xs text-purple-600 mt-1">⏰ Time-based control active (${leadsChannelSettings.startTime} - ${leadsChannelSettings.endTime})</p>
                            </div>
                        `,
                                confirmButtonText: "OK",
                            });
                        }
                    } else {
                        const emailSubject = encodeURIComponent(`Visit Schedule Request: ${pendingScheduleData.postTitle}`);
                        const emailBody = encodeURIComponent(messageContent);
                        const mailtoLink = `mailto:${pendingScheduleData.postOwnerEmail}?subject=${emailSubject}&body=${emailBody}`;
                        window.location.href = mailtoLink;

                        Swal.fire({
                            icon: "success",
                            title: "Visit Scheduled!",
                            html: `
                        <div class="text-left">
                            <p class="text-green-600 font-semibold">✅ Visit saved to database</p>
                            <p class="text-blue-600">📧 Email client opened (Time Control - Desktop)</p>
                            <p class="text-sm mt-2">Visit: ${visitDate} at ${pendingScheduleData.scheduledTime}</p>
                            <p class="text-xs text-purple-600 mt-1">⏰ Time-based control active (${leadsChannelSettings.startTime} - ${leadsChannelSettings.endTime})</p>
                        </div>
                    `,
                            confirmButtonText: "OK",
                        });
                    }
                }

                setIsActionModalOpen(false);
                setPendingScheduleData(null);
                setActionLoading(false);
                return;
            }

            // Auto-detect Logic (Both Channels - Default)
            const visitDate = new Date(pendingScheduleData.scheduledDate).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });

            const messageContent = `
Hello ${pendingScheduleData.postOwnerName},

I'm interested in your property "${pendingScheduleData.postTitle}" and would like to schedule a visit.

📅 Visit Date: ${visitDate}
⏰ Time: ${pendingScheduleData.scheduledTime}
${pendingScheduleData.message ? `\n📝 Additional Message: ${pendingScheduleData.message}` : ''}

My Contact Information:
👤 Name: ${pendingScheduleData.visitorName}
📧 Email: ${pendingScheduleData.visitorEmail}
📱 Phone: ${pendingScheduleData.visitorPhone}

🔗 Property Link: ${pendingScheduleData.postUrl}

I look forward to meeting you and seeing the property.

Best regards,
${pendingScheduleData.visitorName}
        `.trim();

            if (deviceType === 'mobile' || deviceType === 'tablet') {
                if (pendingScheduleData.postOwnerPhone) {
                    const smsBody = encodeURIComponent(messageContent);
                    const smsLink = `sms:${pendingScheduleData.postOwnerPhone}?body=${smsBody}`;
                    window.location.href = smsLink;

                    Swal.fire({
                        icon: "success",
                        title: "Visit Scheduled!",
                        html: `
                    <div class="text-left">
                        <p class="text-green-600 font-semibold">✅ Visit saved to database</p>
                        <p class="text-blue-600">📱 SMS app opened (Auto-detected - Mobile)</p>
                        <p class="text-sm mt-2">Visit: ${visitDate} at ${pendingScheduleData.scheduledTime}</p>
                    </div>
                `,
                        confirmButtonText: "OK",
                    });
                } else {
                    const emailSubject = encodeURIComponent(`Visit Schedule Request: ${pendingScheduleData.postTitle}`);
                    const emailBody = encodeURIComponent(messageContent);
                    const mailtoLink = `mailto:${pendingScheduleData.postOwnerEmail}?subject=${emailSubject}&body=${emailBody}`;
                    window.location.href = mailtoLink;

                    Swal.fire({
                        icon: "success",
                        title: "Visit Scheduled!",
                        html: `
                    <div class="text-left">
                        <p class="text-green-600 font-semibold">✅ Visit saved to database</p>
                        <p class="text-blue-600">📧 Email client opened (Fallback - No phone number)</p>
                        <p class="text-sm mt-2">Visit: ${visitDate} at ${pendingScheduleData.scheduledTime}</p>
                    </div>
                `,
                        confirmButtonText: "OK",
                    });
                }
            } else {
                const emailSubject = encodeURIComponent(`Visit Schedule Request: ${pendingScheduleData.postTitle}`);
                const emailBody = encodeURIComponent(messageContent);
                const mailtoLink = `mailto:${pendingScheduleData.postOwnerEmail}?subject=${emailSubject}&body=${emailBody}`;
                window.location.href = mailtoLink;

                Swal.fire({
                    icon: "success",
                    title: "Visit Scheduled!",
                    html: `
                <div class="text-left">
                    <p class="text-green-600 font-semibold">✅ Visit saved to database</p>
                    <p class="text-blue-600">📧 Email client opened (Auto-detected - Desktop)</p>
                    <p class="text-sm mt-2">Visit: ${visitDate} at ${pendingScheduleData.scheduledTime}</p>
                </div>
            `,
                    confirmButtonText: "OK",
                });
            }

            setIsActionModalOpen(false);
            setPendingScheduleData(null);

        } catch (error) {
            console.error("Error in send to inbox action:", error);
            Swal.fire({
                icon: "error",
                title: "Error",
                text: "Failed to process your request.",
                confirmButtonText: "OK",
            });
        } finally {
            setActionLoading(false);
        }
    }, [pendingScheduleData, leadsChannelSettings, isWithinTimeRange, detectDeviceType]);

    // Chat action - THIS IS WHERE CHAT LEADS ARE SAVED TO MONGODB
    const handleChatAction = useCallback(async () => {
        if (!pendingScheduleData || !user) {
            if (!user) {
                Swal.fire({
                    icon: "warning",
                    title: "Login Required",
                    text: "You need to login first to start a chat.",
                    confirmButtonText: "Login",
                    showCancelButton: true,
                }).then((result) => {
                    if (result.isConfirmed) {
                        navigate("/sign-in");
                    }
                });
                return;
            }
            return;
        }

        try {
            setActionLoading(true);

            const visitorId = user.uid;
            const ownerId = post.userId || post.email;
            const generatedChatId = [visitorId, ownerId, id].sort().join('_');

            const chatRef = doc(db, "chats", generatedChatId);
            const chatDoc = await getDoc(chatRef);

            const visitDate = new Date(pendingScheduleData.scheduledDate).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });

            const firstMessage = `Hello! I'm interested in your property "${post.postingTitle}". I have scheduled a visit on ${visitDate} at ${pendingScheduleData.scheduledTime}. ${pendingScheduleData.message || ''}`;

            if (!chatDoc.exists()) {
                await setDoc(chatRef, {
                    participants: [visitorId, ownerId],
                    participantInfo: {
                        [visitorId]: {
                            name: user.displayName || user.email,
                            email: user.email,
                            photoURL: user.photoURL
                        },
                        [ownerId]: {
                            name: post.listedBy,
                            email: post.email,
                            photoURL: null
                        }
                    },
                    postId: id,
                    postTitle: post.postingTitle,
                    postImage: post.photos?.[0]?.url,
                    postType: "rent",
                    scheduledVisit: {
                        date: pendingScheduleData.scheduledDate,
                        time: pendingScheduleData.scheduledTime
                    },
                    lastMessage: firstMessage,
                    lastMessageTime: serverTimestamp(),
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp()
                });

                const messagesRef = collection(db, "chats", generatedChatId, "messages");
                await addDoc(messagesRef, {
                    senderId: visitorId,
                    senderName: user.displayName || user.email,
                    text: firstMessage,
                    timestamp: serverTimestamp(),
                    type: "text"
                });

                await updateDoc(chatRef, {
                    lastMessage: firstMessage,
                    lastMessageTime: serverTimestamp()
                });

                // ===== FIXED: CHAT LEAD SAVING TO MONGODB WITH BETTER ERROR HANDLING =====
                try {
                    const chatLeadData = {
                        chatId: generatedChatId,
                        postId: id,
                        postTitle: post.postingTitle,
                        postUrl: postUrl,
                        ownerInfo: {
                            ownerId: ownerId,
                            name: post.listedBy,
                            email: post.email,
                            phone: post.phoneNumber || null
                        },
                        senderInfo: {
                            senderId: visitorId,
                            name: user.displayName || user.email,
                            email: user.email,
                            phone: userProfile?.phoneNumber || null
                        },
                        firstMessage: firstMessage,
                        postDetails: {
                            monthlyRent: post.monthlyRent,
                            bedrooms: post.bedrooms,
                            bathrooms: post.bathrooms,
                            address: post.state?.streetAddress,
                            propertyType: post.state?.propertyType
                        },
                        chatType: "rent",
                        scheduledVisit: {
                            date: pendingScheduleData.scheduledDate,
                            time: pendingScheduleData.scheduledTime
                        }
                    };

                    console.log("📤 Sending chat lead data to MongoDB:", chatLeadData);

                    const response = await axios.post(
                        'https://zilloway-server-with-ver.vercel.app/api/get-rent-post-chat-leads/save-chat-lead',
                        chatLeadData,
                        {
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            timeout: 10000 // 10 second timeout
                        }
                    );

                    console.log("✅ Chat lead saved to MongoDB successfully:", response.data);

                    // Show success message
                    Swal.fire({
                        icon: "success",
                        title: "Chat Lead Saved!",
                        text: "Your chat information has been saved successfully.",
                        timer: 2000,
                        showConfirmButton: false
                    });

                } catch (leadError) {
                    console.error("❌ Failed to save chat lead - Full error:", leadError);

                    if (leadError.code === 'ECONNABORTED') {
                        console.error("Request timeout - server might be down or slow");
                        Swal.fire({
                            icon: "warning",
                            title: "Timeout",
                            text: "Chat lead save timed out but chat was created. The system will retry automatically.",
                            timer: 3000,
                            showConfirmButton: false
                        });
                    } else if (leadError.response) {
                        // The request was made and the server responded with a status code
                        // that falls out of the range of 2xx
                        console.error("Error response data:", leadError.response.data);
                        console.error("Error response status:", leadError.response.status);

                        Swal.fire({
                            icon: "error",
                            title: "Server Error",
                            text: `Failed to save chat lead: ${leadError.response.data.message || 'Unknown error'}`,
                            confirmButtonText: "OK"
                        });
                    } else if (leadError.request) {


                        Swal.fire({
                            icon: "error",
                            title: "Connection Error",
                            text: "Cannot connect to server. Please check if the server is running.",
                            confirmButtonText: "OK"
                        });
                    } else {

                        Swal.fire({
                            icon: "error",
                            title: "Error",
                            text: `Failed to save chat lead: ${leadError.message}`,
                            confirmButtonText: "OK"
                        });
                    }
                }
            }

            Swal.fire({
                icon: "success",
                title: "Success!",
                html: `
                    <div class="text-left">
                        <p class="text-green-600 font-semibold">✅ Visit saved to database</p>
                        <p class="text-blue-600">💬 Chat started with owner</p>
                        <p class="text-sm mt-2">Visit: ${visitDate} at ${pendingScheduleData.scheduledTime}</p>
                    </div>
                `,
                confirmButtonText: "Go to Chat",
            }).then((result) => {
                if (result.isConfirmed) {
                    navigate(`/inbox?openChat=${generatedChatId}`);
                }
            });

            setIsActionModalOpen(false);
            setPendingScheduleData(null);

        } catch (error) {
            console.error("Error in chat action:", error);
            Swal.fire({
                icon: "error",
                title: "Error",
                text: "Failed to start chat.",
                confirmButtonText: "OK",
            });
        } finally {
            setActionLoading(false);
        }
    }, [pendingScheduleData, user, userProfile, post, id, postUrl, navigate]);

    const startChat = async () => {
        if (!user) {
            Swal.fire({
                icon: "warning",
                title: "Login Required",
                text: "You need to login first to start a chat.",
                confirmButtonText: "Login",
                confirmButtonColor: "#3B82F6",
                showCancelButton: true,
                cancelButtonText: "Cancel",
                cancelButtonColor: "#EF4444",
            }).then((result) => {
                if (result.isConfirmed) {
                    navigate("/sign-in");
                }
            });
            return;
        }

        setChatLoading(true);
        try {
            const visitorId = user.uid;
            const ownerId = post.userId || post.email;

            const generatedChatId = [visitorId, ownerId, id].sort().join('_');

            const chatRef = doc(db, "chats", generatedChatId);
            const chatDoc = await getDoc(chatRef);

            const firstMessage = `Hello! I'm interested in your property "${post.postingTitle}"`;

            if (!chatDoc.exists()) {
                await setDoc(chatRef, {
                    participants: [visitorId, ownerId],
                    participantInfo: {
                        [visitorId]: {
                            name: user.displayName || user.email,
                            email: user.email,
                            photoURL: user.photoURL
                        },
                        [ownerId]: {
                            name: post.listedBy,
                            email: post.email,
                            photoURL: null
                        }
                    },
                    postId: id,
                    postTitle: post.postingTitle,
                    postImage: post.photos?.[0]?.url,
                    postType: "rent",
                    lastMessage: firstMessage,
                    lastMessageTime: serverTimestamp(),
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp()
                });

                const messagesRef = collection(db, "chats", generatedChatId, "messages");
                await addDoc(messagesRef, {
                    senderId: visitorId,
                    senderName: user.displayName || user.email,
                    text: firstMessage,
                    timestamp: serverTimestamp(),
                    type: "text"
                });

                await updateDoc(chatRef, {
                    lastMessage: firstMessage,
                    lastMessageTime: serverTimestamp()
                });

                // Save chat lead to MongoDB for direct chat (without schedule)
                try {
                    const chatLeadData = {
                        chatId: generatedChatId,
                        postId: id,
                        postTitle: post.postingTitle,
                        postUrl: postUrl,
                        ownerInfo: {
                            ownerId: ownerId,
                            name: post.listedBy,
                            email: post.email,
                            phone: post.phoneNumber || null
                        },
                        senderInfo: {
                            senderId: visitorId,
                            name: user.displayName || user.email,
                            email: user.email,
                            phone: userProfile?.phoneNumber || null
                        },
                        firstMessage: firstMessage,
                        postDetails: {
                            monthlyRent: post.monthlyRent,
                            bedrooms: post.bedrooms,
                            bathrooms: post.bathrooms,
                            address: post.state?.streetAddress,
                            propertyType: post.state?.propertyType
                        },
                        chatType: "rent"
                    };

                    console.log("📤 Sending direct chat lead data to MongoDB:", chatLeadData);

                    await axios.post(
                        'https://zilloway-server-with-ver.vercel.app/api/get-rent-post-chat-leads/save-chat-lead',
                        chatLeadData,
                        {
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            timeout: 10000
                        }
                    );

                    console.log("✅ Direct chat lead saved to MongoDB successfully");
                } catch (leadError) {
                    console.error("❌ Failed to save direct chat lead:", leadError);

                    if (leadError.response) {
                        console.error("Error response:", leadError.response.data);
                    }
                }

                await createNotification(ownerId, generatedChatId);

                try {
                    await axios.post(
                        'https://zilloway-server-with-ver.vercel.app/api/get-rent-post-chat-email/send-chat-notification',
                        {
                            toEmail: post.email,
                            postOwnerName: post.listedBy,
                            visitorName: user.displayName || user.email,
                            postTitle: post.postingTitle,
                            firstMessage: firstMessage,
                            chatUrl: generatedChatId
                        }
                    );
                } catch (emailError) {
                    console.error("Failed to send email:", emailError);
                }
            }

            navigate(`/inbox?openChat=${generatedChatId}`);

        } catch (error) {
            console.error("Error starting chat:", error);
            Swal.fire({
                icon: "error",
                title: "Chat Error",
                text: "Failed to start chat. Please try again.",
                confirmButtonText: "OK",
                confirmButtonColor: "#EF4444",
            });
        } finally {
            setChatLoading(false);
        }
    };

    const createNotification = async (userId, chatId) => {
        try {
            const notificationRef = doc(collection(db, "notifications"));
            await setDoc(notificationRef, {
                userId: userId,
                type: "new_chat",
                title: "New Chat Message",
                message: `${user.displayName || user.email} started a chat about your property`,
                chatId: chatId,
                postId: id,
                isRead: false,
                createdAt: serverTimestamp()
            });
        } catch (error) {
            console.error("Error creating notification:", error);
        }
    };

    const sendMessage = async () => {
        if (!newMessage.trim() || !chatId) return;

        try {
            const messagesRef = collection(db, "chats", chatId, "messages");
            await addDoc(messagesRef, {
                senderId: user.uid,
                senderName: user.displayName || user.email,
                text: newMessage.trim(),
                timestamp: serverTimestamp(),
                type: "text"
            });

            const chatRef = doc(db, "chats", chatId);
            await updateDoc(chatRef, {
                lastMessage: newMessage.trim(),
                lastMessageTime: serverTimestamp(),
                updatedAt: serverTimestamp()
            });

            setNewMessage("");
        } catch (error) {
            console.error("Error sending message:", error);
            Swal.fire({
                icon: "error",
                title: "Send Failed",
                text: "Failed to send message. Please try again.",
                confirmButtonText: "OK",
                confirmButtonColor: "#EF4444",
            });
        }
    };

    const closeChat = () => {
        setIsChatOpen(false);
        setMessages([]);
        setNewMessage("");
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const openGallery = (index) => {
        setSelectedImageIndex(index);
        setIsGalleryOpen(true);
    };

    const closeGallery = () => {
        setIsGalleryOpen(false);
        setSelectedImageIndex(null);
    };

    const nextImage = () => {
        if (selectedImageIndex < allPhotos.length - 1) {
            setSelectedImageIndex(selectedImageIndex + 1);
        }
    };

    const prevImage = () => {
        if (selectedImageIndex > 0) {
            setSelectedImageIndex(selectedImageIndex - 1);
        }
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!isGalleryOpen) return;

            if (e.key === 'Escape') {
                closeGallery();
            } else if (e.key === 'ArrowRight') {
                nextImage();
            } else if (e.key === 'ArrowLeft') {
                prevImage();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isGalleryOpen, selectedImageIndex]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen text-xl font-semibold ">
                <div className="animate-pulse flex space-x-4">
                    <div className="rounded-full bg-blue-600 h-12 w-12"></div>
                    <div className="flex-1 space-y-4 py-1">
                        <div className="h-4 bg-blue-600 rounded w-3/4"></div>
                        <div className="space-y-2">
                            <div className="h-4 bg-blue-600 rounded"></div>
                            <div className="h-4 bg-blue-600 rounded w-5/6"></div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col justify-center items-center h-screen text-xl font-semibold text-red-600">
                <div className="text-6xl mb-4">⚠️</div>
                <p className="mb-4">{error}</p>
                <button
                    onClick={() => navigate(-1)}
                    className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                    Go Back
                </button>
            </div>
        );
    }

    if (!post) {
        return (
            <div className="flex flex-col justify-center items-center h-screen text-xl font-semibold">
                <div className="text-6xl mb-4">🏠</div>
                <p className="mb-4 text-gray-600">Post not found</p>
                <button
                    onClick={() => navigate(-1)}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                    Browse Other Properties
                </button>
            </div>
        );
    }

    const allPhotos = post.photos || [];
    const mainPhoto = allPhotos.find((p) => p.isPrimary)?.url || allPhotos[0]?.url;
    const otherPhotos = allPhotos.filter((p) => !p.isPrimary || p.url !== mainPhoto) || [];
    const galleryPhotos = mainPhoto ? [mainPhoto, ...otherPhotos.map(p => p.url)] : otherPhotos.map(p => p.url);

    return (
        <div className="min-h-screen bg-gray-50 mt-1 md:py-4">
            {/* Chat Modal */}
            <ChatModal
                isOpen={isChatOpen}
                onClose={closeChat}
                messages={messages}
                newMessage={newMessage}
                setNewMessage={setNewMessage}
                onSendMessage={sendMessage}
                onKeyPress={handleKeyPress}
                chatLoading={chatLoading}
                user={user}
                post={post}
            />

            {/* Schedule Visit Modal */}
            <ScheduleVisitModal
                isOpen={isScheduleModalOpen}
                onClose={closeScheduleModal}
                formData={scheduleForm}
                onFormChange={handleScheduleChange}
                onSubmit={handleScheduleSubmit}
                loading={scheduleLoading}
                timeSlots={timeSlots}
                getTomorrowDate={getTomorrowDate}
            />

            {/* Action Selection Modal */}
            <ActionSelectionModal
                isOpen={isActionModalOpen}
                onClose={() => {
                    setIsActionModalOpen(false);
                    setPendingScheduleData(null);
                }}
                onSelectSendToInbox={handleSendToInboxAction}
                onSelectChat={handleChatAction}
                loading={actionLoading}
            />

            {/* 🔥 FIXED: Image Gallery Modal with same size for all images */}
            {isGalleryOpen && selectedImageIndex !== null && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90">
                    <button
                        onClick={closeGallery}
                        className="absolute top-4 right-4 text-white hover:text-gray-300 z-10 rounded-full p-2"
                    >
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>

                    {selectedImageIndex > 0 && (
                        <button
                            onClick={prevImage}
                            className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 z-10 rounded-full p-3"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                    )}

                    {selectedImageIndex < galleryPhotos.length - 1 && (
                        <button
                            onClick={nextImage}
                            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 z-10 rounded-full p-3"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    )}

                    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-white bg-black bg-opacity-50 rounded-full px-4 py-2">
                        {selectedImageIndex + 1} / {galleryPhotos.length}
                    </div>

                    {/* 🔥 FIXED: Same size container for all main gallery images */}
                    <div className="w-full max-w-5xl max-h-[85vh] mx-4 flex items-center justify-center">
                        <div className="relative w-full h-[70vh] md:h-[80vh] flex items-center justify-center bg-black/20 rounded-lg overflow-hidden">
                            <WatermarkedImage
                                src={galleryPhotos[selectedImageIndex]}
                                alt={`Property image ${selectedImageIndex + 1}`}
                                className="w-full h-full object-contain"
                            />
                        </div>
                    </div>

                    {/* 🔥 FIXED: Thumbnail strip with fixed size thumbnails */}
                    <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 flex space-x-2 overflow-x-auto max-w-4xl px-4 py-2 bg-black/30 rounded-lg">
                        {galleryPhotos.map((photo, index) => (
                            <div
                                key={index}
                                className={`flex-shrink-0 w-16 h-16 cursor-pointer border-2 rounded-md overflow-hidden transition-all duration-200 ${index === selectedImageIndex
                                    ? 'border-blue-500 scale-110 shadow-lg'
                                    : 'border-transparent hover:border-white opacity-70 hover:opacity-100'
                                    }`}
                                onClick={() => setSelectedImageIndex(index)}
                            >
                                <div className="w-full h-full bg-black/20">
                                    <img
                                        src={photo}
                                        alt={`Thumbnail ${index + 1}`}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Floating Schedule Visit Button for Mobile */}
            {isScrolledPastThreshold && (
                <div className="fixed bottom-20 left-0 right-0 z-40 block md:hidden">
                    <div className="px-2 py-2 bg-white shadow-lg border-t border-gray-200">
                        <button
                            onClick={openScheduleModal}
                            className="w-full bg-white hover:bg-gray-50 text-blue-600 border-2 border-blue-600 py-2 px-6 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg flex items-center justify-center"
                        >
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span>Schedule Visit</span>
                        </button>
                    </div>
                </div>
            )}

            <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 pb-20 md:pb-0">
                {/* Header with Back Button */}
                <div className="mb-2">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center text-blue-600 hover:text-blue-800 font-semibold transition-colors duration-200"
                    >
                        <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        <span className="text-sm">Back to Rent Posts</span>
                    </button>
                </div>

                <div className="bg-white md:rounded-2xl md:shadow-xl overflow-hidden md:border md:border-gray-100">
                    <div className="px-2 md:px-4 py-2">
                        <div className="grid grid-cols-1 lg:grid-cols-3 md:gap-8">
                            {/* Left Column - Image Gallery and Property Description */}
                            <div className="lg:col-span-2">
                                {/* Image Gallery Header */}
                                <div className="flex justify-between items-center mb-2">
                                    <h2 className="text-sm text-gray-900">
                                        Property Images ({galleryPhotos.length})
                                    </h2>
                                    <button
                                        onClick={() => openGallery(0)}
                                        className="text-blue-600 hover:text-blue-800 font-medium flex items-center md:space-x-2"
                                    >
                                        <svg className="w-3 h-3 text-[12px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                        </svg>
                                        <span className="text-[12px]">View All</span>
                                    </button>
                                </div>

                                {/* 🔥 FIXED: Image Grid with consistent sizing */}
                                {galleryPhotos.length > 0 ? (
                                    <div className="space-y-1 md:space-y-2">
                                        {/* Main Primary Image - Fixed height container */}
                                        {mainPhoto && (
                                            <div
                                                className="relative group cursor-pointer md:rounded-xl overflow-hidden transition-all duration-300 h-50 md:h-80 w-full"
                                                onClick={() => openGallery(0)}
                                            >
                                                <WatermarkedImage
                                                    src={mainPhoto}
                                                    alt="Main property image"
                                                    className="w-full h-full object-cover"
                                                />
                                                <div className="absolute inset-0 group-hover:bg-opacity-20 transition-all duration-300 flex items-center justify-center">
                                                    <div className="bg-white bg-opacity-90 rounded-full p-3 transform scale-0 group-hover:scale-100 transition-transform duration-300">
                                                        <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3-3H7" />
                                                        </svg>
                                                    </div>
                                                </div>
                                                <div className="absolute top-3 right-3 bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                                                    Main
                                                </div>
                                            </div>
                                        )}

                                        {/* Other Images - Fixed size containers */}
                                        {otherPhotos.length > 0 && (
                                            <div className="relative">
                                                <div className="flex space-x-1 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100">
                                                    {otherPhotos.map((photo, index) => (
                                                        <div
                                                            key={index}
                                                            className="relative flex-shrink-0 group cursor-pointer overflow-hidden transition-all duration-300"
                                                            style={{ width: '100px', height: '80px' }}
                                                            onClick={() => openGallery(index + 1)}
                                                        >
                                                            <WatermarkedImage
                                                                src={photo.url}
                                                                alt={`Property image ${index + 2}`}
                                                                className="w-full h-full object-cover"
                                                            />
                                                            <div className="absolute inset-0  group-hover:bg-opacity-20 transition-all duration-300 flex items-center justify-center">
                                                                <div className="bg-white bg-opacity-90 rounded-full p-1.5 transform scale-0 group-hover:scale-100 transition-transform duration-300">
                                                                    <svg className="w-3 h-3 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3-3H7" />
                                                                    </svg>
                                                                </div>
                                                            </div>
                                                            <div className="absolute top-1 right-1 bg-black bg-opacity-50 text-white text-xs font-semibold px-1 py-0.5 rounded-full">
                                                                {index + 2}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>

                                                {otherPhotos.length > 3 && (
                                                    <div className="absolute right-0 top-1/2 transform -translate-y-1/2 bg-gradient-to-l from-white to-transparent w-8 h-full pointer-events-none flex items-center justify-end pr-1">
                                                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                        </svg>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="w-full h-64 bg-gradient-to-r from-gray-200 to-gray-300 rounded-xl flex flex-col items-center justify-center text-gray-500">
                                        <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m -6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        <p className="text-lg font-medium">No Images Available</p>
                                    </div>
                                )}

                                {/* Property Description */}
                                {post.description && (
                                    <div className="bg-white rounded-2xl mt-8 hidden md:block">
                                        <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center">
                                            <svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            Property Description
                                        </h2>
                                        <div className="text-gray-700 leading-relaxed text-lg whitespace-pre-line space-y-4">
                                            {post.description.split('\n').map((paragraph, index) => (
                                                paragraph.trim() ? (
                                                    <p key={index} className="mb-4 last:mb-0">
                                                        {paragraph}
                                                    </p>
                                                ) : null
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Amenities */}
                                {post.amenities && post.amenities.length > 0 && (
                                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mt-6">
                                        <h2 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center">
                                            <svg className="w-6 h-6 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                            </svg>
                                            Amenities & Features
                                        </h2>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {post.amenities.map((amenity, index) => (
                                                <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                                    <span className="text-gray-700 font-medium">{amenity}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Right Column - Title, Price, and Contact Info */}
                            <div className="space-y-3">
                                {/* Title and Price Section */}
                                <div className="bg-white p-1 md:p-2">
                                    <div className="space-y-2 ">
                                        <TitleWithReadMore

                                            title={post.postingTitle || "Luxury Property"}
                                            wordLimit={8}
                                        />

                                        <div className="flex items-center md:space-x-2 text-gray-600 ">
                                            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                            <span className="text-sm">{post.state?.streetAddress || "Location not specified"}</span>
                                        </div>
                                        <div className="md:pt-4 border-t border-gray-400 flex flex-row gap-2 items-end">
                                            <p className="text-4xl font-bold text-blue-600 md:mb-1 ">${post.monthlyRent}</p>
                                            <p className="text-gray-600 ">per month</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="space-y-1.5 md:space-y-4 hidden md:block">
                                    {/* Contact Landlord Button */}
                                    {post.showPhoneOnPost && post.phoneNumber ? (
                                        <button
                                            onClick={handleCallLandlord}
                                            className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-6 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg flex items-center justify-center space-x-2"
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                            </svg>
                                            <span>Contact Landlord</span>
                                        </button>
                                    ) : (
                                        <div className="w-full bg-gray-100 border border-gray-300 text-gray-600 p-2 md:py-3 md:px-6 rounded-xl font-semibold text-lg text-center">
                                            <div className="flex items-center justify-center space-x-2">
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                                </svg>
                                                <span>Number hidden by owner</span>
                                            </div>
                                        </div>
                                    )}

                                    {/* Schedule Visit Button */}
                                    <button
                                        onClick={openScheduleModal}
                                        className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white border-0 p-2 md:py-3 md:px-6 rounded-xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2 group"
                                    >
                                        <svg className="w-5 h-5 transition-transform duration-300 group-hover:rotate-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        <span className="relative">
                                            Schedule Visit
                                            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-white transition-all duration-300 group-hover:w-full"></span>
                                        </span>
                                    </button>
                                </div>
                                {/* Property Highlights */}
                                <div className="flex-row justify-between p-2 hidden md:flex md:p-4 bg-blue-50 rounded-2xl">
                                    <div className="text-center">
                                        <div className="bg-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2 shadow-sm">
                                            <span className="text-xl font-bold text-blue-600">{post.bedrooms}</span>
                                        </div>
                                        <p className="text-xs font-medium text-gray-700">Bedrooms</p>
                                    </div>
                                    <div className="text-center">
                                        <div className="bg-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2 shadow-sm">
                                            <span className="text-xl font-bold text-blue-600">{post.bathrooms}</span>
                                        </div>
                                        <p className="text-xs font-medium text-gray-700">Bathrooms</p>
                                    </div>
                                    <div className="text-center">
                                        <div className="bg-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2 shadow-sm">
                                            <span className="text-xl font-bold text-blue-600">{post.squareFootage || "N/A"}</span>
                                        </div>
                                        <p className="text-xs font-medium text-gray-700">Square Feet</p>
                                    </div>
                                    <div className="text-center">
                                        <div className="bg-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2 shadow-sm">
                                            <span className="text-xl font-bold text-blue-600">{post.utilitiesIncluded ? "Yes" : "No"}</span>
                                        </div>
                                        <p className="text-xs font-medium text-gray-700">Utilities</p>
                                    </div>
                                </div>

                                {/* Contact Card */}
                                <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 text-white shadow-lg hidden md:block">
                                    <h3 className="text-xl font-semibold mb-4">Contact Information</h3>

                                    <div className="space-y-4">
                                        <div className="flex items-center space-x-3">
                                            <div className="bg-blue-500 rounded-full p-2">
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                </svg>
                                            </div>
                                            <div>
                                                <p className="text-blue-100 text-sm">Listed By</p>
                                                <p className="font-semibold">{post.listedBy}</p>
                                            </div>
                                        </div>

                                        {post.phoneNumber && (
                                            <div className="flex items-center space-x-3">
                                                <div className="bg-blue-500 rounded-full p-2">
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                                    </svg>
                                                </div>
                                                <div>
                                                    <p className="text-blue-100 text-sm">Phone Number</p>
                                                    <div className="flex items-center space-x-2">
                                                        <p className="font-semibold font-mono">
                                                            {formatPhoneNumber(post.phoneNumber, post.showPhoneOnPost)}
                                                        </p>
                                                        {!post.showPhoneOnPost && (
                                                            <span className="text-xs bg-blue-500 text-blue-100 px-2 py-1 rounded-full">
                                                                Hidden
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="space-y-1.5 md:space-y-4 md:hidden">
                                    <button
                                        onClick={openScheduleModal}
                                        className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white border-0 p-2 md:py-3 md:px-6 rounded-xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2 group"
                                    >
                                        <svg className="w-5 h-5 transition-transform duration-300 group-hover:rotate-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        <span className="relative">
                                            Schedule Visit
                                            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-white transition-all duration-300 group-hover:w-full"></span>
                                        </span>
                                    </button>

                                    {/* Schedule Visit Button */}
                                    {post.showPhoneOnPost && post.phoneNumber ? (
                                        <button
                                            onClick={handleCallLandlord}
                                            className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-6 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg flex items-center justify-center space-x-2"
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                            </svg>
                                            <span>Contact Landlord</span>
                                        </button>
                                    ) : (
                                        <div className="w-full bg-gray-100 border border-gray-300 text-gray-600 p-2 md:py-3 md:px-6 rounded-xl font-semibold text-lg text-center">
                                            <div className="flex items-center justify-center space-x-2">
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                                </svg>
                                                <span>Number hidden by owner</span>
                                            </div>
                                        </div>
                                    )}

                                </div>

                                {/* Contact Card Mobile */}
                                <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 text-white shadow-lg block md:hidden">
                                    <h3 className="text-xl font-semibold mb-4">Contact Information</h3>

                                    <div className="space-y-4">
                                        <div className="flex items-center space-x-3">
                                            <div className="bg-blue-500 rounded-full p-2">
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                </svg>
                                            </div>
                                            <div>
                                                <p className="text-blue-100 text-sm">Listed By</p>
                                                <p className="font-semibold">{post.listedBy}</p>
                                            </div>
                                        </div>

                                        {post.phoneNumber && (
                                            <div className="flex items-center space-x-3">
                                                <div className="bg-blue-500 rounded-full p-2">
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                                    </svg>
                                                </div>
                                                <div>
                                                    <p className="text-blue-100 text-sm">Phone Number</p>
                                                    <div className="flex items-center space-x-2">
                                                        <p className="font-semibold font-mono">
                                                            {formatPhoneNumber(post.phoneNumber, post.showPhoneOnPost)}
                                                        </p>
                                                        {!post.showPhoneOnPost && (
                                                            <span className="text-xs bg-blue-500 text-blue-100 px-2 py-1 rounded-full">
                                                                Hidden
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Property Highlights Mobile */}
                                <div className="flex-row justify-between p-2 flex md:hidden md:p-4 bg-blue-50 rounded-2xl">
                                    <div className="text-center">
                                        <div className="bg-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2 shadow-sm">
                                            <span className="text-xl font-bold text-blue-600">{post.bedrooms}</span>
                                        </div>
                                        <p className="text-xs font-medium text-gray-700">Bedrooms</p>
                                    </div>
                                    <div className="text-center">
                                        <div className="bg-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2 shadow-sm">
                                            <span className="text-xl font-bold text-blue-600">{post.bathrooms}</span>
                                        </div>
                                        <p className="text-xs font-medium text-gray-700">Bathrooms</p>
                                    </div>
                                    <div className="text-center">
                                        <div className="bg-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2 shadow-sm">
                                            <span className="text-xl font-bold text-blue-600">{post.squareFootage || "N/A"}</span>
                                        </div>
                                        <p className="text-xs font-medium text-gray-700">Square Feet</p>
                                    </div>
                                    <div className="text-center">
                                        <div className="bg-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2 shadow-sm">
                                            <span className="text-xl font-bold text-blue-600">{post.utilitiesIncluded ? "Yes" : "No"}</span>
                                        </div>
                                        <p className="text-xs font-medium text-gray-700">Utilities</p>
                                    </div>
                                </div>

                                {/* Additional Info */}
                                <div className="bg-gray-50 rounded-2xl p-6">
                                    <h4 className="font-semibold text-gray-900 mb-4">Property Details</h4>
                                    <div className="space-y-3">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Security Deposit</span>
                                            <span className="font-semibold">${post.securityDeposit || "Not specified"}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Available From</span>
                                            <span className="font-semibold">
                                                {post.availableFrom ? new Date(post.availableFrom).toLocaleDateString() : "Immediately"}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Property Type</span>
                                            <span className="font-semibold capitalize">{post.state?.propertyType || "Residential"}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Property Description Mobile */}
                                {post.description && (
                                    <div className="bg-white p-2 block md:hidden mb-15">
                                        <h2 className="text-2xl font-semibold text-gray-900 mb-1 flex items-center">
                                            <svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            Property Description
                                        </h2>

                                        {(() => {
                                            const words = post.description.trim().split(/\s+/);
                                            const isLongDescription = words.length > 60;
                                            const shortDescription = words.slice(0, 60).join(' ') + '...';

                                            return (
                                                <div>
                                                    <div className="text-gray-700 leading-relaxed text-md whitespace-pre-line">
                                                        {isLongDescription ? shortDescription : post.description}
                                                    </div>

                                                    {isLongDescription && (
                                                        <>
                                                            <button
                                                                className="mt-3 text-blue-600 font-medium hover:text-blue-800 transition-colors flex items-center"
                                                                onClick={() => {
                                                                    document.getElementById('fullDescriptionMobile').classList.toggle('hidden');
                                                                    document.getElementById('readMoreBtn').classList.toggle('hidden');
                                                                    document.getElementById('readLessBtn').classList.toggle('hidden');
                                                                }}
                                                                id="readMoreBtn"
                                                            >
                                                                Read More
                                                                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                                                </svg>
                                                            </button>

                                                            <button
                                                                className="mt-3 text-blue-600 font-medium hover:text-blue-800 transition-colors flex items-center hidden"
                                                                onClick={() => {
                                                                    document.getElementById('fullDescriptionMobile').classList.toggle('hidden');
                                                                    document.getElementById('readMoreBtn').classList.toggle('hidden');
                                                                    document.getElementById('readLessBtn').classList.toggle('hidden');
                                                                }}
                                                                id="readLessBtn"
                                                            >
                                                                Read Less
                                                                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                                                                </svg>
                                                            </button>

                                                            <div id="fullDescriptionMobile" className="hidden mt-3">
                                                                <div className="text-gray-700 leading-relaxed text-lg whitespace-pre-line space-y-4">
                                                                    {post.description.split('\n').map((paragraph, index) => (
                                                                        paragraph.trim() ? (
                                                                            <p key={index} className="mb-4 last:mb-0">
                                                                                {paragraph}
                                                                            </p>
                                                                        ) : null
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        </>
                                                    )}
                                                </div>
                                            );
                                        })()}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ForSingleRentDetails;