import { useEffect, useState, useRef, useContext, useCallback } from "react";
import axios from "axios";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { IoLocationOutline } from "react-icons/io5";
import { useNavigate, useSearchParams, useParams } from "react-router-dom";
import { authContext } from "../../all-contextApi/auth-context/AuthProviderFirebase";
import { FaSearch, FaSlidersH, FaTimes, FaBookmark } from "react-icons/fa";
import { FaChevronLeft, FaChevronRight, FaLocationDot, FaMap, FaRegBookmark, FaSatellite } from "react-icons/fa6";
import PageHead from "../PageHead";
import debounce from "lodash/debounce";

// ==================== UTILITIES ====================
const formatUrlSegment = (text) => {
    if (!text) return 'unknown';
    return text.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '').replace(/--+/g, '-').replace(/^-+|-+$/g, '');
};
const decodeUrlSegment = (seg) => seg ? seg.replace(/-/g, ' ') : '';

const US_STATES = ["alabama", "alaska", "arizona", "arkansas", "california", "colorado", "connecticut", "delaware", "florida", "georgia", "hawaii", "idaho", "illinois", "indiana", "iowa", "kansas", "kentucky", "louisiana", "maine", "maryland", "massachusetts", "michigan", "minnesota", "mississippi", "missouri", "montana", "nebraska", "nevada", "new hampshire", "new jersey", "new mexico", "new york", "north carolina", "north dakota", "ohio", "oklahoma", "oregon", "pennsylvania", "rhode island", "south carolina", "south dakota", "tennessee", "texas", "utah", "vermont", "virginia", "washington", "west virginia", "wisconsin", "wyoming"];

const CACHE_KEY = 'zylow_coords_v3';
const CACHE_TTL = 7 * 24 * 60 * 60 * 1000;

const loadCache = () => {
    try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (!raw) return new Map();
        const arr = JSON.parse(raw);
        return new Map(arr.filter(([, v]) => Date.now() - v.ts < CACHE_TTL));
    } catch { return new Map(); }
};
const coordCache = loadCache();

const cacheSet = (key, lat, lon) => {
    coordCache.set(key.toLowerCase(), { lat, lon, ts: Date.now() });
    try { localStorage.setItem(CACHE_KEY, JSON.stringify([...coordCache])); } catch { }
};
const cacheGet = (key) => coordCache.get(key.toLowerCase()) || null;

const FALLBACKS = {
    "dhaka": [23.8103, 90.4125], "chattogram": [22.3569, 91.7832],
    "khulna": [22.8456, 89.5403], "rajshahi": [24.3745, 88.6042],
    "sylhet": [24.8949, 91.8687], "new york": [40.7128, -74.0060],
    "los angeles": [34.0522, -118.2437], "chicago": [41.8781, -87.6298],
    "houston": [29.7604, -95.3698], "san francisco": [37.7749, -122.4194],
    "seattle": [47.6062, -122.3321], "boston": [42.3601, -71.0589],
    "london": [51.5074, -0.1278], "paris": [48.8566, 2.3522]
};

const getFallback = (city) => {
    if (!city) return [23.8103, 90.4125];
    const k = city.toLowerCase().trim();
    return FALLBACKS[k] || Object.entries(FALLBACKS).find(([key]) => k.includes(key) || key.includes(k))?.[1] || [23.8103, 90.4125];
};

const createCustomIcon = () => L.divIcon({
    html: `
    <div style="position:relative;width:36px;height:46px;filter:drop-shadow(0 3px 6px rgba(0,0,0,0.35))">
      <svg width="36" height="46" viewBox="0 0 36 46" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="pinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#f43f5e;stop-opacity:1"/>
            <stop offset="100%" style="stop-color:#be123c;stop-opacity:1"/>
          </linearGradient>
        </defs>
        <path d="M18 2 C9.16 2 2 9.16 2 18 C2 28.5 18 44 18 44 C18 44 34 28.5 34 18 C34 9.16 26.84 2 18 2Z"
              fill="url(#pinGrad)" stroke="white" stroke-width="2"/>
        <g transform="translate(9,9)">
          <polygon points="9,1 1,7 17,7" fill="white" opacity="0.95"/>
          <rect x="3" y="7" width="12" height="9" rx="0.5" fill="white" opacity="0.95"/>
          <rect x="7" y="11" width="4" height="5" rx="0.5" fill="#f43f5e"/>
        </g>
      </svg>
    </div>`,
    className: "", iconSize: [36, 46], iconAnchor: [18, 46], popupAnchor: [0, -46]
});

const createHoverIcon = () => L.divIcon({
    html: `
    <div style="position:relative;width:44px;height:54px;filter:drop-shadow(0 4px 10px rgba(59,130,246,0.5))">
      <style>
        @keyframes hoverPulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.1); } }
        @keyframes hoverRing { 0% { opacity: 0.7; transform: scale(0.85); } 100% { opacity: 0; transform: scale(1.7); } }
        .hover-pin { animation: hoverPulse 1.2s ease-in-out infinite; transform-origin: 50% 100%; }
        .hover-ring { animation: hoverRing 1.4s ease-out infinite; }
      </style>
      <div class="hover-ring" style="position:absolute;top:4px;left:4px;width:36px;height:36px;border:3px solid #3b82f6;border-radius:50%;"></div>
      <svg class="hover-pin" width="44" height="54" viewBox="0 0 44 54" xmlns="http://www.w3.org/2000/svg" style="position:absolute;top:0;left:0;">
        <defs>
          <linearGradient id="hoverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#60a5fa"/>
            <stop offset="100%" style="stop-color:#1d4ed8"/>
          </linearGradient>
        </defs>
        <path d="M22 2 C11.5 2 3 10.5 3 21 C3 33 22 52 22 52 C22 52 41 33 41 21 C41 10.5 32.5 2 22 2Z"
              fill="url(#hoverGrad)" stroke="white" stroke-width="2.5"/>
        <g transform="translate(11,10)">
          <polygon points="11,1 13.5,8 21,8 15,12.5 17.5,20 11,15.5 4.5,20 7,12.5 1,8 8.5,8" fill="white" opacity="0.95"/>
        </g>
      </svg>
    </div>`,
    className: "", iconSize: [44, 54], iconAnchor: [22, 54], popupAnchor: [0, -54]
});

const createCurrentLocationIcon = () => L.divIcon({
    html: `
    <div style="position:relative;width:48px;height:48px;">
      <style>
        @keyframes sonar1 { 0% { transform:scale(0.4);opacity:0.8; } 100% { transform:scale(1.8);opacity:0; } }
        @keyframes sonar2 { 0% { transform:scale(0.4);opacity:0.6; } 100% { transform:scale(1.8);opacity:0; } }
        .sonar1 { animation: sonar1 2s ease-out infinite; }
        .sonar2 { animation: sonar2 2s ease-out infinite 0.7s; }
      </style>
      <div class="sonar1" style="position:absolute;inset:0;border-radius:50%;border:2.5px solid #10b981;"></div>
      <div class="sonar2" style="position:absolute;inset:0;border-radius:50%;border:2.5px solid #10b981;"></div>
      <svg width="48" height="48" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" style="position:absolute;top:0;left:0;">
        <defs>
          <linearGradient id="locGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#34d399"/>
            <stop offset="100%" style="stop-color:#059669"/>
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="18" fill="url(#locGrad)" stroke="white" stroke-width="3"/>
        <circle cx="24" cy="24" r="7" fill="white"/>
        <polygon points="24,10 20,20 24,17 28,20" fill="#059669"/>
      </svg>
    </div>`,
    className: "", iconSize: [48, 48], iconAnchor: [24, 24], popupAnchor: [0, -24]
});

const LocationBoundary = ({ boundary, mapStyle }) => {
    const map = useMap();
    useEffect(() => {
        if (!boundary?.geojson) return;
        map.eachLayer(l => {
            if (l instanceof L.GeoJSON &&
                (l.options?.className === 'loc-boundary' || l.options?.className === 'loc-boundary-glow'))
                map.removeLayer(l);
        });
        const style = mapStyle === 'satellite'
            ? { color: '#fff', weight: 3, opacity: 0.9, fillColor: '#4285f4', fillOpacity: 0.2, dashArray: '8,8' }
            : { color: '#4285f4', weight: 4, opacity: 0.9, fillColor: '#4285f4', fillOpacity: 0.15, dashArray: '6,6' };
        try {
            L.geoJSON(boundary.geojson, { className: 'loc-boundary', style }).addTo(map);
            L.geoJSON(boundary.geojson, { className: 'loc-boundary-glow', style: { color: '#4285f4', weight: 8, opacity: 0.3, fill: false } }).addTo(map);
        } catch (e) { console.warn('GeoJSON render error:', e); }
        if (boundary.center && !isNaN(boundary.center[0]) && !isNaN(boundary.center[1])) {
            try { map.flyTo([boundary.center[0], boundary.center[1]], 12, { duration: 1.5 }); }
            catch (e) { console.warn('flyTo error:', e); }
        }
        return () => {
            map.eachLayer(l => {
                if (l instanceof L.GeoJSON &&
                    (l.options?.className === 'loc-boundary' || l.options?.className === 'loc-boundary-glow'))
                    map.removeLayer(l);
            });
        };
    }, [boundary, map, mapStyle]);
    return null;
};

// ==================== CHECK AVAILABILITY MODAL ====================
const CheckAvailabilityModal = ({ post, onClose }) => {
    const [form, setForm] = useState({ name: "", phone: "", email: "", message: "" });
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

    const handleSubmit = async () => {
        const { name, phone, email, message } = form;
        if (!name.trim() || !phone.trim() || !email.trim() || !message.trim()) {
            setError("সব field পূরণ করুন।");
            return;
        }
        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setError("সঠিক email address দিন।");
            return;
        }
        setError("");
        setSending(true);
        try {
            const ownerEmail =
                post.userEmail ||
                post.email ||
                post.ownerEmail ||
                post.contactEmail ||
                "";

            const res = await axios.post(
                "https://zilloway-server-with-ver.vercel.app/api/check/avaiability-check",
                {
                    postId: post._id,
                    postTitle: post.postingTitle,
                    postOwnerEmail: ownerEmail,
                    senderName: name,
                    senderPhone: phone,
                    senderEmail: email,
                    message
                }
            );
            if (res.data.success) setSent(true);
            else setError("পাঠানো সম্ভব হয়নি। আবার চেষ্টা করুন।");
        } catch {
            setError("Server error। আবার চেষ্টা করুন।");
        } finally {
            setSending(false);
        }
    };

    // Close on Escape key
    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [onClose]);

    return (
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-3"
            style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)" }}
            onClick={onClose}
        >
            <div
                className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-4 flex items-start justify-between">
                    <div>
                        <h2 className="text-white font-bold text-base">Check Availability</h2>
                        <p className="text-blue-100 text-xs mt-0.5 line-clamp-1">
                            {post.postingTitle || "Property"}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-white/80 hover:text-white mt-0.5 transition-colors"
                    >
                        <FaTimes />
                    </button>
                </div>

                {/* Body */}
                <div className="px-5 py-5">
                    {sent ? (
                        // ── Success state ──
                        <div className="text-center py-6">
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <h3 className="font-bold text-gray-800 text-base mb-1">Message Sent!</h3>
                            <p className="text-gray-500 text-sm mb-5">
                                Your inquiry has been sent to the property owner.<br />
                                They will get back to you shortly.
                            </p>
                            <button
                                onClick={onClose}
                                className="px-8 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    ) : (
                        <>
                            {/* Property mini info */}
                            {post.state && (
                                <div className="flex items-center gap-1.5 mb-4 p-2.5 bg-blue-50 rounded-lg border border-blue-100">
                                    <IoLocationOutline className="text-blue-500 text-sm flex-shrink-0" />
                                    <p className="text-xs text-blue-700 font-medium line-clamp-1 flex-1">
                                        {post.state.streetAddress}
                                        {post.state.city && `, ${post.state.city}`}
                                        {post.state.state && `, ${post.state.state}`}
                                    </p>
                                    {post.monthlyRent && (
                                        <span className="text-xs font-bold text-green-600 flex-shrink-0">
                                            ${post.monthlyRent}/mo
                                        </span>
                                    )}
                                </div>
                            )}

                            {/* Form */}
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                                        Full Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        placeholder="Your full name"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                                        Phone Number <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={form.phone}
                                        onChange={handleChange}
                                        placeholder="+880 1XXXXXXXXX"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                                        Email Address <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        placeholder="you@example.com"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                                        Message <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        name="message"
                                        value={form.message}
                                        onChange={handleChange}
                                        placeholder="write your text..."
                                        rows={3}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none transition-all"
                                    />
                                </div>

                                {error && (
                                    <div className="flex items-center gap-2 p-2 bg-red-50 border border-red-200 rounded-lg">
                                        <svg className="w-3.5 h-3.5 text-red-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                        </svg>
                                        <p className="text-red-600 text-xs font-medium">{error}</p>
                                    </div>
                                )}
                            </div>

                            {/* Action buttons */}
                            <div className="flex gap-2 mt-4">
                                <button
                                    onClick={onClose}
                                    className="flex-1 py-2.5 border border-gray-300 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSubmit}
                                    disabled={sending}
                                    className="flex-1 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg text-sm font-semibold disabled:opacity-60 flex items-center justify-center gap-2 hover:from-blue-700 hover:to-purple-700 transition-all shadow-md"
                                >
                                    {sending ? (
                                        <>
                                            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                            Sending...
                                        </>
                                    ) : (
                                        <>
                                            Send Message
                                            <FaChevronRight className="text-xs" />
                                        </>
                                    )}
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

// ==================== PROPERTY CARD ====================
const PropertyCard = ({ post, index, hoveredPostIndex, postsWithCoordinates, savedPosts, savingPost, onMouseEnter, onMouseLeave, onCardClick, onSavePost }) => {
    // ✅ Availability modal state
    const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);

    const isSaved = savedPosts.has(post._id);
    const isHovered = hoveredPostIndex === index;
    const postCoord = postsWithCoordinates.find(p => p._id === post._id);
    const isLocated = postCoord?.isPrecise === true;
    const isFallback = postCoord && postCoord.isPrecise === false;

    return (
        <>
            <div
                className={`group relative bg-white border-2 transition-all duration-300 cursor-pointer overflow-hidden ${isHovered ? 'border-blue-500 shadow-2xl ring-2 ring-blue-500/20' : 'border-black hover:border-blue-300 hover:shadow-lg'}`}
                onMouseEnter={() => onMouseEnter(index)}
                onMouseLeave={onMouseLeave}
                onClick={() => onCardClick(post)}
            >
                {/* Save button */}
                <button
                    onClick={(e) => onSavePost(post._id, e)}
                    disabled={savingPost === post._id}
                    className={`absolute top-2 right-2 z-20 w-7 h-7 md:w-8 md:h-8 flex items-center justify-center rounded-full transition-all duration-300 ${isSaved ? 'bg-blue-600 text-white' : 'bg-white/90 text-gray-600 hover:text-blue-600'} shadow-lg border border-gray-200`}
                >
                    {savingPost === post._id
                        ? <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        : isSaved ? <FaBookmark className="text-xs" /> : <FaRegBookmark className="text-xs" />}
                </button>

                {/* Premium badge */}
                {post?.paymentInfo?.amount > 0 && (
                    <div className="absolute top-2 left-2 z-10 bg-gradient-to-r from-amber-400 to-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-lg">PREMIUM</div>
                )}

                {/* Photo */}
                <div className="relative overflow-hidden">
                    {post.photos?.length > 0 ? (
                        <>
                            <img src={post.photos[0].url} alt={post.postingTitle} className="w-full h-24 md:h-32 object-cover transition-transform duration-700 group-hover:scale-110" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                        </>
                    ) : (
                        <div className="w-full h-24 md:h-32 bg-gradient-to-r from-gray-100 to-gray-200 flex items-center justify-center">
                            <div className="text-2xl md:text-3xl text-gray-400">🏡</div>
                        </div>
                    )}
                    <div className="absolute bottom-2 right-2 bg-white/95 backdrop-blur-sm rounded-lg px-2 py-0.5 shadow-lg">
                        <span className="font-bold text-green-600 text-xs md:text-sm">
                            ${post.monthlyRent}
                            <span className="text-gray-500 text-[10px] font-normal">/mo</span>
                        </span>
                    </div>
                </div>

                {/* Card body */}
                <div className="p-2 md:p-4">
                    <h3 className="font-semibold text-gray-800 mb-1 md:mb-2 line-clamp-1 text-sm md:text-base group-hover:text-blue-600 transition-colors">
                        {post.postingTitle || "Luxury Property"}
                    </h3>

                    {post.state && (
                        <div className="flex items-start space-x-1 mb-2 md:mb-3">
                            <span className="text-blue-500 mt-0.5 text-xs"><IoLocationOutline /></span>
                            <p className="text-[11px] md:text-xs text-gray-600 line-clamp-1 flex-1">
                                {post.state.streetAddress}{post.state.city && `, ${post.state.city}`}
                            </p>
                        </div>
                    )}

                    {/* Located status + listed by */}
                    <div className="flex items-center justify-between pt-2 border-t border-gray-100 mb-2">
                        <div className="text-[10px] md:text-xs">
                            {isLocated ? (
                                <span className="flex items-center space-x-1 text-green-600 font-medium">
                                    <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-green-500 rounded-full"></div>
                                    <span>Located</span>
                                </span>
                            ) : isFallback ? (
                                <span className="flex items-center space-x-1 text-amber-500 font-medium">
                                    <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-amber-400 rounded-full animate-pulse"></div>
                                    <span>Approx.</span>
                                </span>
                            ) : (
                                <span className="text-gray-400">Locating...</span>
                            )}
                        </div>
                        <div className="text-[10px] md:text-xs text-gray-500 truncate max-w-[80px]">
                            {post.listedBy && `By ${post.listedBy}`}
                        </div>
                    </div>

                    {/* ✅ Check Availability Button */}
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            setShowAvailabilityModal(true);
                        }}
                        className="w-full py-1.5 md:py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-lg text-[11px] md:text-xs font-semibold transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-1.5 group/btn"
                    >
                        <svg className="w-3 h-3 md:w-3.5 md:h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                        Check Availability
                        <FaChevronRight className="text-[9px] opacity-70 group-hover/btn:translate-x-0.5 transition-transform" />
                    </button>
                </div>
            </div>

            {/* ✅ Modal — card এর বাইরে render হয় */}
            {showAvailabilityModal && (
                <CheckAvailabilityModal
                    post={post}
                    onClose={() => setShowAvailabilityModal(false)}
                />
            )}
        </>
    );
};

// ==================== MAIN RENT COMPONENT ====================
const Rent = () => {
    const { user } = useContext(authContext);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { state: urlState, city: urlCity } = useParams();

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [center, setCenter] = useState([23.8103, 90.4125]);
    const [postsWithCoordinates, setPostsWithCoordinates] = useState([]);
    const [hoveredPostIndex, setHoveredPostIndex] = useState(null);
    const [openPopupIndex, setOpenPopupIndex] = useState(null);
    const [userLocation, setUserLocation] = useState(null);
    const [isLocating, setIsLocating] = useState(false);
    const [mapStyle, setMapStyle] = useState("standard");
    const [isSyncing, setIsSyncing] = useState(false);
    const [savedPosts, setSavedPosts] = useState(new Set());
    const [savingPost, setSavingPost] = useState(null);
    const [locationBoundary, setLocationBoundary] = useState(null);
    const [selectedLocationName, setSelectedLocationName] = useState(null);
    const [isLoadingBoundary, setIsLoadingBoundary] = useState(false);

    const [filters, setFilters] = useState({ searchText: "", minPrice: "", maxPrice: "", bedrooms: "any", bathrooms: "any", housingType: "any", petsAllowed: "any", laundry: "any", parking: "any", listedBy: "any", amenities: [] });
    const [showFilters, setShowFilters] = useState(false);
    const [isFiltering, setIsFiltering] = useState(false);
    const [activeFiltersCount, setActiveFiltersCount] = useState(0);

    const [searchQuery, setSearchQuery] = useState("");
    const [isSearching, setIsSearching] = useState(false);
    const [addressSuggestions, setAddressSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [searchResults, setSearchResults] = useState([]);
    const [showSearchResults, setShowSearchResults] = useState(false);
    const [selectedAddress, setSelectedAddress] = useState(null);
    const [searchPagination, setSearchPagination] = useState({ currentPage: 1, totalPages: 1, totalResults: 0 });

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [pagination, setPagination] = useState({});
    const [displayedPosts, setDisplayedPosts] = useState([]);
    const [allPosts, setAllPosts] = useState([]);
    const [rentPosts, setRentPosts] = useState([]);

    const [mobileTab, setMobileTab] = useState("list");

    const mapRef = useRef();
    const markerRefs = useRef([]);
    const searchInputRef = useRef(null);

    const mapStyles = {
        standard: { url: "https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}", attribution: '&copy; Google Maps', name: "Map", icon: FaMap, style: { backgroundColor: "#f8f9fa" } },
        satellite: { url: "https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}", attribution: '&copy; Google Maps', name: "Satellite", icon: FaSatellite, style: { backgroundColor: "#1a1a1a" } }
    };

    const mapPostsToCoordinates = useCallback((posts) => {
        const mapped = [];
        for (const post of posts) {
            if (post.coordinates?.lat && post.coordinates?.lon) {
                mapped.push({ ...post, coordinates: [post.coordinates.lat, post.coordinates.lon], isPrecise: true });
                const addr = [post.state?.streetAddress, post.state?.city, post.state?.state, post.state?.country].filter(Boolean).join(', ');
                if (addr) cacheSet(addr, post.coordinates.lat, post.coordinates.lon);
                continue;
            }
            const addr = [post.state?.streetAddress, post.state?.city, post.state?.state, post.state?.country].filter(Boolean).join(', ');
            if (addr) {
                const cached = cacheGet(addr);
                if (cached) { mapped.push({ ...post, coordinates: [cached.lat, cached.lon], isPrecise: true }); continue; }
            }
            const cityKey = [post.state?.city, post.state?.state].filter(Boolean).join(', ');
            if (cityKey) {
                const cityCached = cacheGet(cityKey);
                if (cityCached) { mapped.push({ ...post, coordinates: [cityCached.lat, cityCached.lon], isPrecise: false }); continue; }
            }
            const fallback = getFallback(post.state?.city);
            mapped.push({ ...post, coordinates: fallback, isPrecise: false, needsGeocode: true });
        }
        return mapped;
    }, []);

    const geocodeMissingPosts = useCallback(async (posts) => {
        const missing = posts.filter(p => p.needsGeocode && p.state);
        if (missing.length === 0) return;
        const uniqueCities = [...new Set(missing.map(p => [p.state?.city, p.state?.state].filter(Boolean).join(', ')).filter(Boolean))];
        try {
            for (const cityAddr of uniqueCities) {
                if (cacheGet(cityAddr)) continue;
                try {
                    const res = await axios.get(`https://zilloway-server-with-ver.vercel.app/api/location/geocode?address=${encodeURIComponent(cityAddr)}`, { timeout: 8000 });
                    if (res.data.success) { const { lat, lon } = res.data.data; cacheSet(cityAddr, lat, lon); }
                } catch (e) { if (e.response?.status === 429) break; }
                await new Promise(r => setTimeout(r, 1200));
            }
            setPostsWithCoordinates(prev => prev.map(post => {
                if (!post.needsGeocode) return post;
                const cityKey = [post.state?.city, post.state?.state].filter(Boolean).join(', ');
                const cached = cacheGet(cityKey);
                if (cached) return { ...post, coordinates: [cached.lat, cached.lon], isPrecise: true, needsGeocode: false };
                return post;
            }));
        } catch (e) { console.error("Background geocoding error:", e.message); }
    }, []);

    const syncPostsWithCoordinates = useCallback(async (postsToSync) => {
        const posts = postsToSync && postsToSync.length > 0 ? postsToSync : displayedPosts;
        if (!posts || !posts.length) return;
        setIsSyncing(true);
        const mapped = mapPostsToCoordinates(posts);
        setPostsWithCoordinates(mapped);
        setIsSyncing(false);
        geocodeMissingPosts(mapped);
    }, [displayedPosts, mapPostsToCoordinates, geocodeMissingPosts]);

    const fetchAddressSuggestions = useCallback(debounce(async (query) => {
        if (!query || query.trim().length < 2) { setAddressSuggestions([]); setShowSuggestions(false); return; }
        setIsSearching(true);
        try {
            const res = await axios.get(`https://zilloway-server-with-ver.vercel.app/api/rent-post-for-map/address-suggestions?q=${encodeURIComponent(query)}&limit=8`);
            if (res.data.success) { setAddressSuggestions(res.data.payload.suggestions || []); setShowSuggestions(true); }
        } catch { } finally { setIsSearching(false); }
    }, 300), []);

    const cleanSearchQuery = (q) => {
        if (!q) return '';
        return q.replace(/,+\s*,+/g, ',').replace(/,\s*$/, '').replace(/^\s*,/, '').split(',').map(p => p.trim()).filter(p => p).join(', ');
    };

    const parseAddress = (address) => {
        const parts = address.split(',').map(p => p.trim()).filter(Boolean);
        if (parts.length >= 2) return { city: parts[0], state: parts[1] };
        if (parts.length === 1) return US_STATES.includes(parts[0].toLowerCase()) ? { city: null, state: parts[0] } : { city: parts[0], state: null };
        return { city: null, state: null };
    };

    const updateLocationUrl = (city, state) => {
        const citySlug = city ? formatUrlSegment(city) : '';
        const stateSlug = state ? formatUrlSegment(state) : '';
        let url = '/rent';
        if (citySlug && stateSlug) url = `/rent/${stateSlug}/${citySlug}`;
        else if (stateSlug) url = `/rent/${stateSlug}`;
        else if (citySlug) url = `/rent/${citySlug}`;
        navigate(url, { replace: true });
    };

    const searchPostsByAddress = async (address, page = 1) => {
        if (!address) return;
        setIsSearching(true);
        setIsLoadingBoundary(true);
        try {
            const cleaned = cleanSearchQuery(address);
            setPostsWithCoordinates([]);
            setLocationBoundary(null);
            markerRefs.current?.forEach(m => m?.closePopup());
            const [boundaryRes, postsRes] = await Promise.all([
                axios.get(`https://zilloway-server-with-ver.vercel.app/api/location/geocode?address=${encodeURIComponent(cleaned)}`, { timeout: 10000 }).catch(() => null),
                axios.get(`https://zilloway-server-with-ver.vercel.app/api/rent-post-for-map/search-by-address?address=${encodeURIComponent(cleaned)}&page=${page}&limit=10`).catch(() => null)
            ]);
            if (boundaryRes?.data?.success) {
                const r = boundaryRes.data.data;
                if (r.geojson) {
                    setLocationBoundary({ displayName: r.displayName, center: [r.lat, r.lon], boundingbox: r.boundingbox, geojson: r.geojson });
                    setSelectedLocationName(r.displayName);
                } else { mapRef.current?.flyTo([r.lat, r.lon], 13, { duration: 1.5 }); }
                setCenter([r.lat, r.lon]);
            }
            if (postsRes?.data?.success) {
                const results = postsRes.data.payload.users || [];
                const pg = postsRes.data.payload.pagination || {};
                setSearchResults(results);
                setDisplayedPosts(results);
                setSelectedAddress(cleaned);
                setShowSearchResults(true);
                setShowSuggestions(false);
                setSearchPagination({ currentPage: page, totalPages: pg.totalPages || 1, totalResults: pg.totalPosts || 0 });
                if (results.length > 0) syncPostsWithCoordinates(results);
                else setPostsWithCoordinates([]);
                const { city, state } = parseAddress(cleaned);
                updateLocationUrl(city, state);
            }
        } catch (e) { console.error("Search error:", e); }
        finally { setIsSearching(false); setIsLoadingBoundary(false); }
    };

    const handleAddressSelect = (s) => {
        setSearchQuery(s.display);
        setFilters(p => ({ ...p, searchText: s.display }));
        setPostsWithCoordinates([]);
        searchPostsByAddress(s.display, 1);
        setShowSuggestions(false);
    };

    const handleSearchInputChange = (v) => {
        setSearchQuery(v);
        setFilters(p => ({ ...p, searchText: v }));
        if (v.trim().length >= 2) fetchAddressSuggestions(v.trim());
        else { setAddressSuggestions([]); setShowSuggestions(false); setShowSearchResults(false); }
    };

    const handleSearchButtonClick = () => {
        if (searchQuery.trim().length >= 2) {
            const cleaned = cleanSearchQuery(searchQuery);
            setFilters(p => ({ ...p, searchText: cleaned }));
            searchPostsByAddress(cleaned);
        }
    };

    const handleClearSearch = () => {
        setSearchQuery(""); setAddressSuggestions([]); setSearchResults([]);
        setShowSuggestions(false); setShowSearchResults(false);
        setSelectedAddress(null); setLocationBoundary(null); setSelectedLocationName(null);
        setFilters(p => ({ ...p, searchText: "" }));
        setDisplayedPosts(allPosts); setRentPosts(allPosts); setPostsWithCoordinates([]);
        setCurrentPage(1);
        const dc = [23.8103, 90.4125];
        setCenter(dc);
        mapRef.current?.flyTo(dc, 12, { duration: 1.5 });
        navigate('/rent', { replace: true });
        if (allPosts.length > 0) syncPostsWithCoordinates(allPosts);
    };

    useEffect(() => {
        let c = 0;
        if (filters.searchText) c++;
        if (filters.minPrice || filters.maxPrice) c++;
        if (filters.bedrooms !== "any") c++;
        if (filters.bathrooms !== "any") c++;
        if (filters.housingType !== "any") c++;
        if (filters.petsAllowed !== "any") c++;
        if (filters.laundry !== "any") c++;
        if (filters.parking !== "any") c++;
        if (filters.listedBy !== "any") c++;
        if (filters.amenities.length > 0) c++;
        setActiveFiltersCount(c);
    }, [filters]);

    const handleFilterChange = (k, v) => setFilters(p => ({ ...p, [k]: v }));
    const handleAmenityToggle = (a) => setFilters(p => ({ ...p, amenities: p.amenities.includes(a) ? p.amenities.filter(x => x !== a) : [...p.amenities, a] }));

    const clearAllFilters = () => {
        setFilters({ searchText: "", minPrice: "", maxPrice: "", bedrooms: "any", bathrooms: "any", housingType: "any", petsAllowed: "any", laundry: "any", parking: "any", listedBy: "any", amenities: [] });
        setSearchQuery(""); setSearchResults([]); setShowSearchResults(false);
        setSelectedAddress(null); setLocationBoundary(null); setSelectedLocationName(null);
        setCurrentPage(1); setDisplayedPosts(allPosts); setRentPosts(allPosts); setPostsWithCoordinates([]);
        navigate('/rent', { replace: true });
        if (allPosts.length > 0) syncPostsWithCoordinates(allPosts);
    };

    const applyFilters = async () => {
        setIsFiltering(true);
        try {
            const params = new URLSearchParams();
            Object.entries(filters).forEach(([k, v]) => {
                if (v && v !== "any") {
                    if (Array.isArray(v) && v.length > 0) v.forEach(i => params.append(k, i));
                    else if (!Array.isArray(v)) params.append(k, v);
                }
            });
            params.append("limit", "100");
            const res = await axios.get(`https://zilloway-server-with-ver.vercel.app/api/rent-post-for-map/filter-rent-posts?${params}`);
            if (res.data.success) {
                const pd = res.data.payload.users || [];
                setRentPosts(pd); setDisplayedPosts(pd);
                setPagination(res.data.payload.pagination || {}); setTotalPages(res.data.payload.pagination?.totalPages || 1);
                setCurrentPage(1); setPostsWithCoordinates([]);
                if (pd.length > 0) syncPostsWithCoordinates(pd);
            }
        } catch (e) { setError("Failed to apply filters."); }
        finally { setIsFiltering(false); setShowFilters(false); }
    };

    const getUserLocation = () => {
        if (!navigator.geolocation) return;
        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
            pos => { const c = [pos.coords.latitude, pos.coords.longitude]; setCenter(c); setUserLocation(c); setIsLocating(false); mapRef.current?.flyTo(c, 16, { duration: 1.5 }); },
            () => setIsLocating(false),
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
        );
    };

    const fetchSavedPosts = async () => {
        if (!user?.uid) return;
        try {
            const res = await axios.get(`https://zilloway-server-with-ver.vercel.app/api/bookmark/user-saved-posts/${user.uid}`);
            if (res.data.success) setSavedPosts(new Set(res.data.data.map(p => p.postId)));
        } catch { }
    };

    const handleSavePost = async (postId, e) => {
        e.stopPropagation();
        if (!user) { alert("Please login"); navigate('/login'); return; }
        setSavingPost(postId);
        try {
            if (savedPosts.has(postId)) {
                await axios.delete(`https://zilloway-server-with-ver.vercel.app/api/bookmark/remove-saved-post`, { data: { userId: user.uid, postId, postType: 'rent' } });
                setSavedPosts(p => { const s = new Set(p); s.delete(postId); return s; });
            } else {
                await axios.post(`https://zilloway-server-with-ver.vercel.app/api/bookmark/save-post`, { userId: user.uid, postId, postType: 'rent' });
                setSavedPosts(p => new Set(p.add(postId)));
            }
        } catch { alert("Failed to save."); }
        finally { setSavingPost(null); }
    };

    const getStateAndCity = (post) => {
        if (post.state && typeof post.state === 'object') {
            return { state: formatUrlSegment(post.state.state || 'unknown'), city: formatUrlSegment(post.state.city || 'unknown') };
        }
        return { state: formatUrlSegment(post.state || 'unknown'), city: formatUrlSegment(post.city || 'unknown') };
    };

    const handleMouseEnter = (index) => {
        const activePosts = showSearchResults ? searchResults : displayedPosts;
        const hovered = activePosts[index];
        if (!hovered) return;
        const mi = postsWithCoordinates.findIndex(p => String(p._id) === String(hovered._id));
        if (mi !== -1) {
            setHoveredPostIndex(mi);
            setOpenPopupIndex(mi);
            const post = postsWithCoordinates[mi];
            if (post?.coordinates && mapRef.current) {
                mapRef.current.flyTo(post.coordinates, 15, { duration: 1 });
                setTimeout(() => markerRefs.current[mi]?.openPopup(), 800);
            }
        }
    };
    const handleMouseLeave = () => { setHoveredPostIndex(null); setOpenPopupIndex(null); markerRefs.current?.forEach(m => m?.closePopup()); };
    const handleCardClick = (post) => { const { state, city } = getStateAndCity(post); navigate(`/rent/${state}/${city}/${post._id}`); };
    const handlePopupClick = (postId) => {
        const post = postsWithCoordinates.find(p => p._id === postId);
        if (post) { const { state, city } = getStateAndCity(post); navigate(`/rent/${state}/${city}/${post._id}`); }
        else navigate(`/rent/${postId}`);
    };

    const fetchPostsByPage = async (page) => {
        try {
            setLoading(true);
            const res = await axios.get(`https://zilloway-server-with-ver.vercel.app/api/rent-post-for-map/with-map-rent-post-for-ony-rent?page=${page}&limit=6`);
            if (res.data?.payload?.users) {
                const pd = res.data.payload.users;
                setRentPosts(pd); setDisplayedPosts(pd);
                setPagination(res.data.payload.pagination || {}); setTotalPages(res.data.payload.pagination?.totalPages || 1);
                setPostsWithCoordinates([]);
                if (pd.length > 0) syncPostsWithCoordinates(pd);
            }
        } finally { setLoading(false); }
    };

    const handleNextPage = () => { if (currentPage < totalPages) { setCurrentPage(p => p + 1); fetchPostsByPage(currentPage + 1); } };
    const handlePrevPage = () => { if (currentPage > 1) { setCurrentPage(p => p - 1); fetchPostsByPage(currentPage - 1); } };
    const handlePageClick = (p) => { setCurrentPage(p); fetchPostsByPage(p); };
    const handleSearchPageChange = (p) => { if (selectedAddress) searchPostsByAddress(selectedAddress, p); };

    const getPagNums = (cur, total) => {
        const max = 5, pages = [];
        let s = Math.max(1, cur - Math.floor(max / 2));
        let e = Math.min(total, s + max - 1);
        if (e - s + 1 < max) s = Math.max(1, e - max + 1);
        for (let i = s; i <= e; i++) pages.push(i);
        return pages;
    };

    useEffect(() => {
        const state = urlState ? decodeUrlSegment(urlState) : null;
        const city = urlCity ? decodeUrlSegment(urlCity) : null;
        if (state || city) {
            const term = city && state ? `${city}, ${state}` : city || state;
            setSearchQuery(term); setFilters(p => ({ ...p, searchText: term })); searchPostsByAddress(term, 1);
        } else {
            const q = searchParams.get('q');
            if (q?.trim().length >= 2) { const c = cleanSearchQuery(q); setSearchQuery(c); setFilters(p => ({ ...p, searchText: c })); searchPostsByAddress(c, 1); }
        }
    }, [searchParams, urlState, urlCity]);

    useEffect(() => { getUserLocation(); if (user?.uid) fetchSavedPosts(); }, [user]);

    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                const res = await axios.get(`https://zilloway-server-with-ver.vercel.app/api/rent-post-for-map/with-map-rent-post-for-ony-rent?page=1&limit=10`);
                if (res.data?.payload?.users) {
                    const pd = res.data.payload.users;
                    const pg = res.data.payload.pagination || {};
                    setAllPosts(pd); setRentPosts(pd); setDisplayedPosts(pd);
                    setPagination(pg); setTotalPages(pg.totalPages || 1);
                    if (pd.length > 0) syncPostsWithCoordinates(pd);
                }
            } catch (e) { setError("Failed to load posts."); }
            finally { setLoading(false); }
        })();
    }, []);

    useEffect(() => { if (locationBoundary) setTimeout(() => mapRef.current?.invalidateSize(), 200); }, [locationBoundary]);

    useEffect(() => {
        if (mobileTab === 'map') {
            setTimeout(() => mapRef.current?.invalidateSize(), 150);
        }
    }, [mobileTab]);

    const cardProps = { hoveredPostIndex, postsWithCoordinates, savedPosts, savingPost, onMouseEnter: handleMouseEnter, onMouseLeave: handleMouseLeave, onCardClick: handleCardClick, onSavePost: handleSavePost };

    if (loading && displayedPosts.length === 0) return (
        <div className="flex justify-center items-center h-64">
            <div className="text-center">
                <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <div className="text-lg font-semibold text-gray-700">Loading properties...</div>
            </div>
        </div>
    );

    if (error && rentPosts.length === 0) return (
        <div className="flex justify-center items-center h-64">
            <div className="text-center">
                <div className="text-4xl mb-4">⚠️</div>
                <div className="text-lg text-red-600">{error}</div>
            </div>
        </div>
    );

    const activePosts = showSearchResults ? searchResults : displayedPosts;

    return (
        <div className="w-full h-screen overflow-hidden">
            <PageHead title="zylowhub | Rent" />

            {/* ============================================================
                FILTER BAR
            ============================================================ */}
            <div className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-gray-200 z-10">
                <div className="md:max-w-7xl mx-auto px-2 py-1">

                    {/* Mobile search row */}
                    <div className="flex md:hidden items-center gap-2 py-1">
                        <div className="relative flex-1">
                            <div className="flex items-stretch">
                                <div className="relative flex-1">
                                    <FaSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs z-10" />
                                    <input
                                        ref={searchInputRef}
                                        type="text"
                                        placeholder="City, state..."
                                        value={searchQuery}
                                        onChange={e => handleSearchInputChange(e.target.value)}
                                        onFocus={() => searchQuery.length >= 2 && setShowSuggestions(true)}
                                        onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                                        onKeyPress={e => e.key === 'Enter' && handleSearchButtonClick()}
                                        className="pl-8 pr-7 py-1.5 w-full border border-gray-300 focus:ring-2 focus:ring-blue-500 rounded-l-lg text-xs"
                                    />
                                    {searchQuery && (
                                        <button onClick={handleClearSearch} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400">
                                            <FaTimes className="text-xs" />
                                        </button>
                                    )}
                                </div>
                                <button
                                    onClick={handleSearchButtonClick}
                                    disabled={isSearching || searchQuery.trim().length < 2}
                                    className={`px-3 py-1.5 rounded-r-lg text-xs font-medium ${searchQuery.trim().length >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                                >
                                    {isSearching ? <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : "Go"}
                                </button>
                            </div>
                            {showSuggestions && addressSuggestions.length > 0 && (
                                <div className="absolute w-full top-full left-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-2xl max-h-60 overflow-y-auto z-50">
                                    {addressSuggestions.map((s, i) => (
                                        <button key={i} onClick={() => handleAddressSelect(s)} className="w-full text-left px-3 py-2.5 hover:bg-blue-50 border-b border-gray-100 transition-all flex items-center gap-2">
                                            <IoLocationOutline className="text-blue-500 text-base flex-shrink-0" />
                                            <span className="text-xs text-gray-800 font-medium line-clamp-1">{s.display}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="relative flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-medium flex-shrink-0 shadow-md"
                        >
                            <FaSlidersH className="text-xs" />
                            <span>Filter</span>
                            {activeFiltersCount > 0 && (
                                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">{activeFiltersCount}</span>
                            )}
                        </button>
                    </div>

                    {/* Mobile filter panel */}
                    {showFilters && (
                        <div className="md:hidden mt-2 p-3 bg-gray-50 border border-gray-200 rounded-xl shadow-lg">
                            <div className="flex items-center gap-2 mb-3">
                                <input type="number" placeholder="Min $" value={filters.minPrice} onChange={e => handleFilterChange("minPrice", e.target.value)}
                                    className="flex-1 px-2 py-1.5 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-400" />
                                <span className="text-gray-400 text-xs">—</span>
                                <input type="number" placeholder="Max $" value={filters.maxPrice} onChange={e => handleFilterChange("maxPrice", e.target.value)}
                                    className="flex-1 px-2 py-1.5 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-400" />
                            </div>
                            <div className="grid grid-cols-3 gap-2 mb-3">
                                <select value={filters.bedrooms} onChange={e => handleFilterChange("bedrooms", e.target.value)}
                                    className="px-2 py-1.5 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-400 bg-white">
                                    <option value="any">Beds</option><option value="1">1+</option><option value="2">2+</option><option value="3">3+</option><option value="4+">4+</option>
                                </select>
                                <select value={filters.bathrooms} onChange={e => handleFilterChange("bathrooms", e.target.value)}
                                    className="px-2 py-1.5 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-400 bg-white">
                                    <option value="any">Baths</option><option value="1">1+</option><option value="2">2+</option><option value="3">3+</option>
                                </select>
                                <select value={filters.housingType} onChange={e => handleFilterChange("housingType", e.target.value)}
                                    className="px-2 py-1.5 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-400 bg-white">
                                    <option value="any">Type</option><option value="apartment">Apt</option><option value="house">House</option><option value="condo">Condo</option>
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-2 mb-3">
                                <select value={filters.petsAllowed} onChange={e => handleFilterChange("petsAllowed", e.target.value)}
                                    className="px-2 py-1.5 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-400 bg-white">
                                    <option value="any">Pets</option><option value="Yes">Allowed</option><option value="No">No Pets</option>
                                </select>
                                <select value={filters.parking} onChange={e => handleFilterChange("parking", e.target.value)}
                                    className="px-2 py-1.5 border border-gray-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-400 bg-white">
                                    <option value="any">Parking</option><option value="garage">Garage</option><option value="street">Street</option><option value="none">None</option>
                                </select>
                            </div>
                            <div className="flex flex-wrap gap-1.5 mb-3">
                                {[{ id: "furnished", label: "Furnished" }, { id: "airConditioning", label: "AC" }, { id: "catsOk", label: "Cats" }, { id: "dogsOk", label: "Dogs" }, { id: "noSmoking", label: "No Smoke" }, { id: "evCharging", label: "EV" }].map(a => (
                                    <button key={a.id} onClick={() => handleAmenityToggle(a.id)}
                                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-all ${filters.amenities.includes(a.id) ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-300'}`}>
                                        {a.label}
                                    </button>
                                ))}
                            </div>
                            <div className="flex gap-2">
                                <button onClick={clearAllFilters} className="flex-1 py-1.5 border border-gray-300 text-gray-600 rounded-lg text-xs font-medium">Clear All</button>
                                <button onClick={applyFilters} disabled={isFiltering}
                                    className="flex-1 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold disabled:opacity-50 flex items-center justify-center gap-1">
                                    {isFiltering ? <><div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>Wait...</> : "Apply"}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Desktop filter bar */}
                    <div className="hidden md:flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
                        <div className="flex flex-col md:flex-row md:flex-wrap items-stretch md:items-center gap-3 w-full">
                            <div className="relative w-full md:w-64 lg:w-80">
                                <div className="flex items-stretch">
                                    <div className="relative flex-1">
                                        <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm z-10" />
                                        <input ref={searchInputRef} type="text" placeholder="Search by city, state..."
                                            value={searchQuery}
                                            onChange={e => handleSearchInputChange(e.target.value)}
                                            onFocus={() => searchQuery.length >= 2 && setShowSuggestions(true)}
                                            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                                            onKeyPress={e => e.key === 'Enter' && handleSearchButtonClick()}
                                            className="pl-10 pr-10 py-1 w-full border border-black focus:ring-2 focus:ring-blue-500 rounded-l-lg text-sm" />
                                        {searchQuery && <button onClick={handleClearSearch} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"><FaTimes className="text-sm" /></button>}
                                    </div>
                                    <button onClick={handleSearchButtonClick} disabled={isSearching || searchQuery.trim().length < 2}
                                        className={`px-4 py-1 rounded-r-lg font-medium text-sm ${searchQuery.trim().length >= 2 ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}>
                                        {isSearching ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : "Search"}
                                    </button>
                                </div>
                                {showSuggestions && addressSuggestions.length > 0 && (
                                    <div className="absolute w-full md:w-[550px] top-full left-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-2xl max-h-[70vh] overflow-y-auto z-50">
                                        <div className="sticky top-0 bg-blue-50 p-3 border-b border-blue-200">
                                            <p className="text-[12px] font-semibold text-blue-700"><FaSearch className="inline mr-2" />Found {addressSuggestions.length} locations</p>
                                        </div>
                                        {addressSuggestions.map((s, i) => (
                                            <button key={i} onClick={() => handleAddressSelect(s)} className="w-full text-left p-3 hover:bg-blue-50 border-b border-gray-100 transition-all">
                                                <div className="flex items-start gap-2"><IoLocationOutline className="text-xl text-blue-500 mt-0.5" /><span className="font-semibold text-gray-800 text-sm">{s.display}</span></div>
                                            </button>
                                        ))}
                                        <div className="p-3 bg-gray-50 border-t">
                                            <button onClick={() => { searchPostsByAddress(cleanSearchQuery(searchQuery)); setShowSuggestions(false); }} className="w-full text-center text-blue-600 text-xs font-semibold py-2 hover:bg-blue-50 rounded-lg">Search all for "{searchQuery}" →</button>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="flex items-center gap-2 w-full md:w-auto">
                                <input type="number" placeholder="Min $" value={filters.minPrice} onChange={e => handleFilterChange("minPrice", e.target.value)} className="w-1/2 md:w-24 px-3 py-1 border border-black focus:ring-2 focus:ring-blue-500 text-sm" />
                                <span className="text-gray-400">-</span>
                                <input type="number" placeholder="Max $" value={filters.maxPrice} onChange={e => handleFilterChange("maxPrice", e.target.value)} className="w-1/2 md:w-24 px-3 py-1 border border-black focus:ring-2 focus:ring-blue-500 text-sm" />
                            </div>
                            <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto hide-scrollbar">
                                <select value={filters.bedrooms} onChange={e => handleFilterChange("bedrooms", e.target.value)} className="px-3 py-1 border border-black focus:ring-2 focus:ring-blue-500 text-sm flex-shrink-0">
                                    <option value="any">Any Beds</option><option value="1">1 Bed</option><option value="2">2 Beds</option><option value="3">3 Beds</option><option value="4+">4+ Beds</option>
                                </select>
                                <select value={filters.bathrooms} onChange={e => handleFilterChange("bathrooms", e.target.value)} className="px-3 py-1 border border-black focus:ring-2 focus:ring-blue-500 text-sm flex-shrink-0">
                                    <option value="any">Any Baths</option><option value="1">1 Bath</option><option value="2">2 Baths</option><option value="3">3 Baths</option><option value="4+">4+ Baths</option>
                                </select>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                            <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2 px-4 py-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg shadow-lg text-sm">
                                <FaSlidersH className="text-sm" /><span>Filters</span>
                                {activeFiltersCount > 0 && <span className="bg-white text-blue-600 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">{activeFiltersCount}</span>}
                            </button>
                            {activeFiltersCount > 0 && <button onClick={clearAllFilters} className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:text-gray-800"><FaTimes className="text-sm" /><span className="text-sm">Clear</span></button>}
                        </div>
                    </div>

                    {/* Desktop full filters panel */}
                    {showFilters && (
                        <div className="hidden md:block mt-4 p-4 md:p-6 bg-gray-50 border border-gray-200 rounded-lg max-h-[80vh] overflow-y-auto">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                                {[
                                    { key: "housingType", label: "Housing Type", opts: [["any", "Any"], ["apartment", "Apartment"], ["house", "House"], ["condo", "Condo"], ["townhouse", "Townhouse"]] },
                                    { key: "petsAllowed", label: "Pet Policy", opts: [["any", "Any"], ["Yes", "Pets Allowed"], ["No", "No Pets"]] },
                                    { key: "laundry", label: "Laundry", opts: [["any", "Any"], ["in-unit", "In-Unit"], ["in-building", "In-Building"], ["none", "None"]] },
                                    { key: "parking", label: "Parking", opts: [["any", "Any"], ["street", "Street"], ["garage", "Garage"], ["off-street", "Off-street"], ["none", "None"]] },
                                    { key: "listedBy", label: "Listed By", opts: [["any", "Any"], ["Property owner", "Property Owner"], ["Management company or broker", "Management Co."], ["Tenant", "Tenant"]] }
                                ].map(({ key, label, opts }) => (
                                    <div key={key}>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>
                                        <select value={filters[key]} onChange={e => handleFilterChange(key, e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm">
                                            {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                                        </select>
                                    </div>
                                ))}
                                <div className="md:col-span-2 lg:col-span-4">
                                    <label className="block text-sm font-semibold text-gray-700 mb-3">Amenities</label>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
                                        {[{ id: "catsOk", label: "Cats" }, { id: "dogsOk", label: "Dogs" }, { id: "furnished", label: "Furnished" }, { id: "noSmoking", label: "No Smoking" }, { id: "wheelchairAccessible", label: "Wheelchair" }, { id: "airConditioning", label: "AC" }, { id: "evCharging", label: "EV Charging" }].map(a => (
                                            <label key={a.id} className="flex items-center space-x-2 p-2 bg-white border border-gray-300 rounded-lg hover:border-blue-300 cursor-pointer">
                                                <input type="checkbox" checked={filters.amenities.includes(a.id)} onChange={() => handleAmenityToggle(a.id)} className="w-4 h-4 text-blue-600 rounded" />
                                                <span className="text-sm text-gray-700">{a.label}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 mt-4 md:mt-6 pt-4 border-t border-gray-200">
                                <button onClick={() => setShowFilters(false)} className="px-4 md:px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-semibold text-sm">Cancel</button>
                                <button onClick={applyFilters} disabled={isFiltering} className="px-4 md:px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg font-semibold disabled:opacity-50 text-sm">
                                    {isFiltering ? <span className="flex items-center gap-2"><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>Applying...</span> : "Apply Filters"}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ============================================================
                MAIN CONTENT
            ============================================================ */}
            <div className="w-full h-[calc(100vh-120px)] md:h-[calc(100vh-120px)]">

                {/* Mobile Tab Bar */}
                <div className="flex md:hidden border-b border-gray-200 bg-white">
                    <button
                        onClick={() => setMobileTab('list')}
                        className={`flex-1 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${mobileTab === 'list' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}
                    >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>
                        List
                        {activePosts.length > 0 && <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${mobileTab === 'list' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'}`}>{activePosts.length}</span>}
                    </button>
                    <button
                        onClick={() => setMobileTab('map')}
                        className={`flex-1 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${mobileTab === 'map' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}
                    >
                        <FaMap className="w-3 h-3" />
                        Map
                        {postsWithCoordinates.length > 0 && <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${mobileTab === 'map' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'}`}>{postsWithCoordinates.length}</span>}
                    </button>
                </div>

                <div className="flex flex-col md:flex-row h-[calc(100%-36px)] md:h-full">

                    {/* ============================================================
                        CARDS PANEL
                    ============================================================ */}
                    <div className={`w-full md:w-[55%] md:h-full ${mobileTab === 'list' ? 'flex' : 'hidden'} md:flex flex-col`}
                        style={{ height: mobileTab === 'list' ? 'calc(100vh - 160px)' : undefined }}>
                        <div className="bg-white shadow-xl border border-gray-200/60 px-1 h-full flex flex-col">

                            {/* Header */}
                            {showSearchResults && selectedAddress ? (
                                <div className="mb-1.5 md:mb-3 p-2 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg border border-blue-200 flex-shrink-0 mx-1 mt-1">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h2 className="text-[11px] md:text-[13px] font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent line-clamp-1">📍 {selectedAddress}</h2>
                                            <p className="text-[10px] text-gray-500">{searchPagination.totalResults} properties found</p>
                                        </div>
                                        <button onClick={handleClearSearch} className="flex items-center gap-1 px-2 py-1 text-[10px] bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                                            <FaTimes className="text-[9px]" /><span>Clear</span>
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-center justify-between mb-1.5 md:mb-3.5 flex-shrink-0 px-1 mt-1">
                                    <h2 className="text-sm md:text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Available Properties</h2>
                                    {!filters.searchText && totalPages > 1 && (
                                        <div className="bg-blue-500 text-white text-[10px] px-2 py-0.5 rounded-full">Page {currentPage}/{totalPages}</div>
                                    )}
                                </div>
                            )}

                            {/* Cards Grid */}
                            <div className="flex-1 overflow-hidden">
                                <div className="h-full overflow-y-auto custom-scrollbar">
                                    {activePosts.length === 0 ? (
                                        <div className="text-center py-10">
                                            <div className="text-4xl mb-3">🏠</div>
                                            <h3 className="text-sm font-semibold text-gray-600">No properties found</h3>
                                            {activeFiltersCount > 0 && (
                                                <button onClick={clearAllFilters} className="mt-3 px-3 py-1.5 bg-blue-500 text-white rounded-lg text-xs">Clear Filters</button>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-1">
                                            {activePosts.map((post, i) => (
                                                <PropertyCard key={post._id || i} post={post} index={i} {...cardProps} />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Search Pagination */}
                            {showSearchResults && searchPagination.totalPages > 1 && (
                                <div className="flex items-center justify-between px-2 py-1.5 border-t flex-shrink-0">
                                    <button onClick={() => handleSearchPageChange(searchPagination.currentPage - 1)} disabled={searchPagination.currentPage === 1}
                                        className="flex items-center gap-1 px-2 py-1 text-xs text-gray-700 bg-white border rounded-lg hover:bg-gray-50 disabled:opacity-50">
                                        <FaChevronLeft className="text-[10px]" />Prev
                                    </button>
                                    <div className="flex gap-1 overflow-x-auto max-w-[140px] hide-scrollbar">
                                        {getPagNums(searchPagination.currentPage, searchPagination.totalPages).map(p =>
                                            <button key={p} onClick={() => handleSearchPageChange(p)}
                                                className={`w-6 h-6 md:w-8 md:h-8 text-[11px] md:text-sm font-medium rounded-lg flex items-center justify-center ${searchPagination.currentPage === p ? 'bg-blue-500 text-white' : 'bg-white border text-gray-700'}`}>{p}</button>
                                        )}
                                    </div>
                                    <button onClick={() => handleSearchPageChange(searchPagination.currentPage + 1)} disabled={searchPagination.currentPage === searchPagination.totalPages}
                                        className="flex items-center gap-1 px-2 py-1 text-xs text-gray-700 bg-white border rounded-lg hover:bg-gray-50 disabled:opacity-50">
                                        Next<FaChevronRight className="text-[10px]" />
                                    </button>
                                </div>
                            )}

                            {/* Normal Pagination */}
                            {!showSearchResults && !filters.searchText && totalPages > 1 && (
                                <div className="flex items-center justify-between px-2 py-1 border-t flex-shrink-0">
                                    <button onClick={handlePrevPage} disabled={currentPage === 1}
                                        className="flex items-center gap-1 px-2 py-1 text-xs text-gray-700 bg-white border rounded-lg hover:bg-gray-50 disabled:opacity-50">
                                        <FaChevronLeft className="w-2.5 h-2.5" />Prev
                                    </button>
                                    <div className="flex gap-1 overflow-x-auto max-w-[140px] hide-scrollbar">
                                        {getPagNums(currentPage, totalPages).map(p =>
                                            <button key={p} onClick={() => handlePageClick(p)}
                                                className={`w-6 h-6 md:w-8 md:h-8 text-[11px] md:text-sm font-medium rounded-lg flex items-center justify-center ${currentPage === p ? 'bg-blue-500 text-white' : 'bg-white border text-gray-700'}`}>{p}</button>
                                        )}
                                    </div>
                                    <button onClick={handleNextPage} disabled={currentPage === totalPages}
                                        className="flex items-center gap-1 px-2 py-1 text-xs text-gray-700 bg-white border rounded-lg hover:bg-gray-50 disabled:opacity-50">
                                        Next<FaChevronRight className="w-2.5 h-2.5" />
                                    </button>
                                </div>
                            )}

                            {/* Mobile Map shortcut */}
                            <div className="md:hidden flex-shrink-0 px-2 py-1.5 border-t bg-gray-50">
                                <button
                                    onClick={() => setMobileTab('map')}
                                    className="w-full py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-2 shadow-md"
                                >
                                    <FaMap className="text-xs" />
                                    View on Map ({postsWithCoordinates.length} pins)
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* ============================================================
                        MAP PANEL
                    ============================================================ */}
                    <div className={`w-full md:w-[45%] md:h-full ${mobileTab === 'map' ? 'flex' : 'hidden'} md:flex flex-col z-0`}
                        style={{ height: mobileTab === 'map' ? 'calc(100vh - 160px)' : undefined }}>
                        <div className="bg-white shadow-xl border border-gray-200/60 overflow-hidden h-full flex flex-col">

                            {/* Map controls */}
                            <div className="px-2 md:px-6 border-b flex-shrink-0">
                                <div className="flex items-center gap-1.5 md:gap-3 py-1 overflow-x-auto hide-scrollbar">
                                    <div className="flex items-center gap-0.5 bg-white/80 rounded-lg border p-0.5">
                                        {Object.entries(mapStyles).map(([k, s]) => {
                                            const Icon = s.icon;
                                            return (
                                                <button key={k} onClick={() => setMapStyle(k)}
                                                    className={`flex items-center gap-1 px-2 py-1 rounded-md transition-all text-[10px] md:text-sm ${mapStyle === k ? 'bg-blue-500 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'}`}>
                                                    <Icon className="text-[10px] md:text-sm" />
                                                    <span className="hidden sm:inline text-[10px] md:text-xs">{s.name}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <button onClick={() => syncPostsWithCoordinates()} disabled={isSyncing || displayedPosts.length === 0}
                                        className="flex items-center bg-gradient-to-r from-purple-500 to-purple-600 text-white px-2 py-1 rounded-lg font-medium text-[10px] md:text-sm disabled:opacity-50 whitespace-nowrap">
                                        {isSyncing ? <><div className="w-2.5 h-2.5 md:w-4 md:h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-1"></div>Sync</> : "Sync"}
                                    </button>
                                    <button onClick={getUserLocation} disabled={isLocating}
                                        className="flex items-center bg-gradient-to-r from-green-500 to-green-600 text-white px-2 py-1 rounded-lg font-medium text-[10px] md:text-sm disabled:opacity-50 whitespace-nowrap">
                                        {isLocating
                                            ? <><div className="w-2.5 h-2.5 border-2 border-white border-t-transparent rounded-full animate-spin mr-1"></div>Locating</>
                                            : <><FaLocationDot className="text-[10px] mr-1" /><span>My Loc</span></>}
                                    </button>
                                    <button
                                        onClick={() => setMobileTab('list')}
                                        className="md:hidden flex items-center gap-1 bg-gray-100 text-gray-700 px-2 py-1 rounded-lg text-[10px] font-medium whitespace-nowrap border border-gray-200 ml-auto"
                                    >
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>
                                        List
                                    </button>
                                </div>
                            </div>

                            {/* Map */}
                            <div className="flex-1 relative">
                                {isLoadingBoundary && (
                                    <div className="absolute top-2 left-2 bg-white/90 px-2 py-1 rounded-lg shadow-lg border border-blue-200 z-[1000]">
                                        <div className="flex items-center gap-1.5"><div className="w-3 h-3 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div><span className="text-[10px]">Loading...</span></div>
                                    </div>
                                )}
                                {selectedLocationName && !isLoadingBoundary && (
                                    <div className="absolute top-2 left-2 bg-black/80 text-white px-2 py-1 rounded-lg z-[1000] max-w-[160px] md:max-w-xs">
                                        <div className="flex items-center gap-1.5">
                                            <IoLocationOutline className="text-blue-400 text-sm flex-shrink-0" />
                                            <div>
                                                <p className="text-[9px] font-semibold">Selected Area</p>
                                                <p className="text-[8px] text-gray-300 truncate">{selectedLocationName}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <MapContainer center={center} zoom={12} className="h-full w-full" scrollWheelZoom={true} ref={mapRef} style={mapStyles[mapStyle].style}>
                                    <TileLayer url={mapStyles[mapStyle].url} attribution={mapStyles[mapStyle].attribution} />
                                    {locationBoundary && <LocationBoundary boundary={locationBoundary} mapStyle={mapStyle} />}
                                    {userLocation && (
                                        <Marker position={userLocation} icon={createCurrentLocationIcon()}>
                                            <Popup><div className="text-center font-semibold text-sm">Your Location</div></Popup>
                                        </Marker>
                                    )}
                                    {postsWithCoordinates.map((post, i) => {
                                        const isSaved = savedPosts.has(post._id);
                                        return (
                                            <Marker key={post._id || i} position={post.coordinates}
                                                icon={hoveredPostIndex === i ? createHoverIcon() : createCustomIcon()}
                                                ref={r => markerRefs.current[i] = r}
                                                eventHandlers={{ popupclose: () => { if (openPopupIndex === i) setOpenPopupIndex(null); } }}>
                                                <Popup className="compact-popup">
                                                    <div className="min-w-[170px] max-w-[200px] p-2 cursor-pointer hover:bg-blue-50 transition-colors rounded-lg"
                                                        onClick={() => handlePopupClick(post._id)}>
                                                        <div className="flex justify-between items-start mb-1.5">
                                                            <h3 className="font-bold text-xs line-clamp-1 flex-1 mr-1">{post.postingTitle || "Property"}</h3>
                                                            <button onClick={e => { e.stopPropagation(); handleSavePost(post._id, e); }} disabled={savingPost === post._id}
                                                                className={`shrink-0 w-5 h-5 flex items-center justify-center rounded-full ${isSaved ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>
                                                                {savingPost === post._id ? <div className="w-2 h-2 border border-white border-t-transparent rounded-full animate-spin"></div> : isSaved ? <FaBookmark className="text-[8px]" /> : <FaRegBookmark className="text-[8px]" />}
                                                            </button>
                                                        </div>
                                                        {post.photos?.[0] && (
                                                            <div className="relative mb-1.5 rounded-lg overflow-hidden">
                                                                <img src={post.photos[0].url} alt="" className="w-full h-20 object-cover" />
                                                                <div className="absolute top-1 right-1 bg-black/80 text-white text-[9px] px-1.5 py-0.5 rounded-full">${post.monthlyRent}/mo</div>
                                                            </div>
                                                        )}
                                                        <div className="flex items-center gap-1 mb-1">
                                                            <FaLocationDot className="text-blue-500 text-[9px] shrink-0" />
                                                            <p className="text-[9px] text-gray-600 line-clamp-1">{post.state?.streetAddress || post.state?.city || "N/A"}</p>
                                                        </div>
                                                        <div className="flex items-center justify-between text-[9px] text-gray-500 mb-1.5">
                                                            {post.bedrooms && <span>🛏 {post.bedrooms}bd</span>}
                                                            {post.bathrooms && <span>🛁 {post.bathrooms}ba</span>}
                                                            {post.housingType && <span>🏠 {post.housingType}</span>}
                                                        </div>
                                                        <div className="mt-1 pt-1.5 border-t border-blue-100 bg-blue-50 -mx-2 -mb-2 px-2 py-1 rounded-b-lg">
                                                            <p className="text-[9px] text-blue-600 font-semibold text-center flex items-center justify-center gap-1">
                                                                View Details <FaChevronRight className="text-[7px]" />
                                                            </p>
                                                        </div>
                                                    </div>
                                                </Popup>
                                            </Marker>
                                        );
                                    })}
                                </MapContainer>

                                {/* Map style indicator */}
                                <div className="absolute top-2 right-2 bg-black/70 text-white px-2 py-1 rounded-lg z-[1000]">
                                    <div className="flex items-center gap-1">
                                        {mapStyle === "satellite" ? <FaSatellite className="text-green-400 text-[10px]" /> : <FaMap className="text-blue-400 text-[10px]" />}
                                        <span className="text-[9px] md:text-xs font-bold">{mapStyles[mapStyle].name}</span>
                                    </div>
                                </div>

                                {/* Legend */}
                                <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-1.5 rounded-lg z-[1000]">
                                    <div className="text-[8px] space-y-0.5">
                                        <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>📍 My Loc</div>
                                        <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 bg-red-500 rounded-full"></div>🏠 Props</div>
                                        <div className="flex items-center gap-1"><div className="w-1.5 h-1.5 bg-blue-400 rounded-full opacity-60"></div>🔵 Area</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar { width: 3px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 4px; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
                .hide-scrollbar::-webkit-scrollbar { display: none; }
                .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
                .compact-popup .leaflet-popup-content-wrapper { border-radius: 10px; box-shadow: 0 4px 20px rgba(0,0,0,0.15); background: rgba(255,255,255,0.99); padding: 0; overflow: hidden; }
                .compact-popup .leaflet-popup-content { margin: 0; line-height: 1.4; }
                .compact-popup .leaflet-popup-tip { display: none; }
                .loc-boundary { animation: bp 3s ease-in-out infinite; }
                @keyframes bp { 0%,100% { opacity: 0.8; } 50% { opacity: 0.4; } }
            `}</style>
        </div>
    );
};

export default Rent;