9// src/all-contextApi/auth-context/AuthProviderFirebase.jsx
import { createContext, useEffect, useState } from "react";
import { app } from './../../../firebase.config';
import {
    getAuth,
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    signOut,
    updateProfile,
    signInWithPopup,
    GoogleAuthProvider,
    sendPasswordResetEmail,
} from "firebase/auth";
import axios from "axios";

export const authContext = createContext(null);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

const AuthContextProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [userProfile, setUserProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [profileLoading, setProfileLoading] = useState(false);

    ("Auth Context User:", user);
    ("Auth Context User Profile:", userProfile);

    // ✅ Username availability check function
    const checkUsernameAvailability = async (username) => {
        try {
            const response = await axios.get(`https://zilloway-server-with-ver.vercel.app/api/user-registration/check-username/${username}`);
            return response.data;
        } catch (error) {
            console.error("Error checking username:", error);
            throw error;
        }
    };

    // ✅ Referral code validation function
    const validateReferralCode = async (referCode) => {
        try {
            const response = await axios.get(`https://zilloway-server-with-ver.vercel.app/api/user-registration/validate-referral/${referCode}`);
            return response.data;
        } catch (error) {
            console.error("Error validating referral code:", error);
            throw error;
        }
    };

    // ✅ Get referral stats
    const getReferralStats = async (firebaseUid) => {
        try {
            const response = await axios.get(`https://zilloway-server-with-ver.vercel.app/api/user-registration/referral-stats/${firebaseUid}`);
            return response.data;
        } catch (error) {
            console.error("Error fetching referral stats:", error);
            throw error;
        }
    };

    // MongoDB-তে ইউজার ক্রিয়েট করার ফাংশন
    const createUserInMongoDB = async (userData) => {
        try {
            const response = await axios.post('https://zilloway-server-with-ver.vercel.app/api/user-registration', userData);
            return response.data;
        } catch (error) {
            console.error("MongoDB user creation error:", error);
            throw error;
        }
    };

    // ✅ Email Verification ফাংশনগুলো
    const sendVerificationEmail = async (email, firebaseUid) => {
        setLoading(true);
        try {
            const response = await axios.post('https://zilloway-server-with-ver.vercel.app/api/smtp-email-send/send-verification-email', {
                email: email,
                firebaseUid: firebaseUid
            });

            return response.data;
        } catch (error) {
            console.error("Error sending verification email:", error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const verifyEmailToken = async (token) => {
        setLoading(true);
        try {
            const response = await axios.post('https://zilloway-server-with-ver.vercel.app/api/smtp-email-send/verify-email', {
                token: token
            });

            // server থেকে custom firebase token পাবেন
            const firebaseCustomToken = response.data.firebaseToken;

            if (firebaseCustomToken) {
                // 🔥 Firebase-এ লগইন করিয়ে দিন
                const loggedUser = await signInWithCustomToken(auth, firebaseCustomToken);

                // এরপর profile fetch করুন
                await fetchUserProfile(loggedUser.user.uid);

                setUser(loggedUser.user);
            }

            return response.data;
        } catch (error) {
            console.error("Error verifying email:", error);
            throw error;
        } finally {
            setLoading(false);
        }
    };


    const resendVerificationEmail = async (email) => {
        setLoading(true);
        try {
            const response = await axios.post('https://zilloway-server-with-ver.vercel.app/api/smtp-email-send/resend-verification-email', {
                email: email
            });

            return response.data;
        } catch (error) {
            console.error("Error resending verification email:", error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    // ✅ Forgot Password ফাংশন
    const forgotPassword = async (email) => {
        setLoading(true);
        try {
            await sendPasswordResetEmail(auth, email);
            return true;
        } catch (error) {
            console.error("Password reset error:", error);

            let errorMessage = "Failed to send password reset email. Please try again.";

            if (error.code === 'auth/user-not-found') {
                errorMessage = "No account found with this email address.";
            } else if (error.code === 'auth/invalid-email') {
                errorMessage = "Invalid email address format.";
            } else if (error.code === 'auth/too-many-requests') {
                errorMessage = "Too many attempts. Please try again later.";
            }

            throw new Error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    // Google Sign-In ফাংশন
    const signInWithGoogle = async () => {
        setLoading(true);
        try {
            // Firebase Google Sign-In
            const result = await signInWithPopup(auth, googleProvider);
            const firebaseUser = result.user;

            // MongoDB-তে ইউজার ডেটা সেভ করুন
            const userData = {
                email: firebaseUser.email,
                firebaseUid: firebaseUser.uid,
                displayName: firebaseUser.displayName,
                photoURL: firebaseUser.photoURL,
                provider: "google",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                isVerified: true // Google users are automatically verified
            };

            try {
                await createUserInMongoDB(userData);
            } catch (error) {
                // যদি ইউজার ইতিমধ্যে exists থাকে, তাহলে error ignore করুন
                if (error.response && error.response.status !== 409) {
                    console.error("MongoDB user creation error:", error);
                }
            }

            setUser(firebaseUser);
            return firebaseUser;
        } catch (error) {
            console.error("Google Sign-In error:", error);

            // Specific error handling
            if (error.code === 'auth/popup-closed-by-user') {
                throw new Error("Sign-in popup was closed. Please try again.");
            } else if (error.code === 'auth/popup-blocked') {
                throw new Error("Popup was blocked by your browser. Please allow popups for this site.");
            } else {
                throw error;
            }
        } finally {
            setLoading(false);
        }
    };

    // ✅ UPDATED: Create user with username and referral code
    const createUser = async (email, password, username, referredBy = null) => {
        setLoading(true);
        try {
            ("🔄 Creating user with:", { email, username, referredBy });

            // Step 1: Create user in Firebase
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const firebaseUser = userCredential.user;
            ("✅ Firebase user created:", firebaseUser.uid);

            // Step 2: Create user in MongoDB with username and referral code
            const userData = {
                email: email,
                firebaseUid: firebaseUser.uid,
                username: username,
                referredBy: referredBy, // ✅ referral code যদি থাকে
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                profileCompleted: false,
                role: "user",
                status: "inactive",
                image: "https://i.ibb.co.com/7xCNx0Y0/avatar-1.png",
                isAdmin: false,
                isVerified: false,
                isBanned: false,
                isPremium: false
            };

            ("📦 Sending user data to MongoDB:", userData);

            const mongoResponse = await createUserInMongoDB(userData);
            ("✅ MongoDB user created:", mongoResponse);

            // Step 3: Send verification email
            try {
                await sendVerificationEmail(email, firebaseUser.uid);
                ("✅ Verification email sent");
            } catch (emailError) {
                console.error("❌ Failed to send verification email:", emailError);
            }

            // ✅ IMPORTANT: Immediately sign out the user after registration
            await signOut(auth);
            setUser(null);
            setUserProfile(null);

            ("🎉 User registration completed successfully");
            return {
                firebaseUser,
                mongoResponse
            };
        } catch (error) {
            console.error("❌ Firebase create user error:", error);

            // Handle specific errors
            if (error.code === 'auth/email-already-in-use') {
                throw new Error("This email is already registered. Please use a different email or login.");
            } else if (error.code === 'auth/weak-password') {
                throw new Error("Password is too weak. Please choose a stronger password.");
            } else if (error.code === 'auth/invalid-email') {
                throw new Error("Invalid email address. Please check your email.");
            } else if (error.response?.status === 409 && error.response?.data?.message?.includes("username")) {
                throw new Error("Username already taken. Please choose a different username.");
            } else {
                throw error;
            }
        } finally {
            setLoading(false);
        }
    };

    // ✅ UPDATED: Sign in with email and password with verification check
    const signIn = async (email, password) => {
        setLoading(true);
        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const firebaseUser = userCredential.user;

            // MongoDB থেকে user profile fetch করুন
            const userProfile = await fetchUserProfile(firebaseUser.uid);

            // ✅ Email verification check করুন
            if (!userProfile || !userProfile.isVerified) {
                // User কে logout করে দিন যদি verified না হয়
                await signOut(auth);
                setUser(null);
                setUserProfile(null);

                throw new Error("Please verify your email address before logging in. Check your inbox for verification link.");
            }

            // ✅ User status check করুন (active/inactive)
            if (userProfile.status !== "active") {
                await signOut(auth);
                setUser(null);
                setUserProfile(null);
                throw new Error("Your account is not active. Please contact support.");
            }

            setUser(firebaseUser);
            return firebaseUser;
        } catch (error) {
            console.error("Firebase sign in error:", error);

            // Custom error messages
            if (error.code === 'auth/user-not-found') {
                throw new Error("No account found with this email address.");
            } else if (error.code === 'auth/wrong-password') {
                throw new Error("Invalid password. Please try again.");
            } else if (error.code === 'auth/too-many-requests') {
                throw new Error("Too many failed attempts. Please try again later.");
            } else if (error.code === 'auth/invalid-email') {
                throw new Error("Invalid email address format.");
            } else if (error.code === 'auth/user-disabled') {
                throw new Error("This account has been disabled. Please contact support.");
            } else if (error.message.includes("verify your email")) {
                throw error; // Our custom error
            } else {
                throw new Error("Login failed. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    // Sign out
    const logOut = async () => {
        setLoading(true);
        try {
            await signOut(auth);
            setUser(null);
            setUserProfile(null);

            // Clear any stored data
            localStorage.removeItem("userEmail");
            localStorage.removeItem("signupEmail");
        } catch (error) {
            console.error("Firebase sign out error:", error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    // Update profile in Firebase
    const updateUserProfile = async (profileData) => {
        setLoading(true);
        try {
            await updateProfile(auth.currentUser, profileData);
            setUser({ ...auth.currentUser });
        } catch (error) {
            console.error("Firebase update profile error:", error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    // Update user profile in MongoDB
    const updateUserProfileInMongoDB = async (firebaseUid, updateData) => {
        setLoading(true);
        try {
            const response = await axios.put(`https://zilloway-server-with-ver.vercel.app/api/user-registration/update-info/${firebaseUid}`, updateData);
            await fetchUserProfile(firebaseUid); // Refresh profile data
            return response.data;
        } catch (error) {
            console.error("MongoDB update profile error:", error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    // MongoDB থেকে ইউজার প্রোফাইল ফেচ করার ফাংশন
    const fetchUserProfile = async (firebaseUid) => {
        setProfileLoading(true);
        try {
            const response = await axios.get(`https://zilloway-server-with-ver.vercel.app/api/get-login-user-profile/${firebaseUid}`);
            const userData = response.data.data;
            setUserProfile(userData);
            return userData;
        } catch (error) {
            console.error("Error fetching user profile:", error);
            if (error.response && error.response.status === 404) {
                setUserProfile(null);
                return null;
            }
            throw error;
        } finally {
            setProfileLoading(false);
        }
    };
    // Add this function to your context
    const signInWithCustomToken = async (customToken) => {
        setLoading(true);
        try {
            const userCredential = await signInWithCustomToken(auth, customToken);
            setUser(userCredential.user);

            // Fetch user profile
            await fetchUserProfile(userCredential.user.uid);

            return userCredential.user;
        } catch (error) {
            console.error("Custom token sign-in error:", error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    // Refresh user profile data
    const refreshUserProfile = async () => {
        if (user) {
            await fetchUserProfile(user.uid);
        }
    };

    // Check if user email is verified
    const checkEmailVerification = () => {
        return userProfile?.isVerified || false;
    };

    // Check if user is authenticated and verified
    const isAuthenticated = () => {
        return user !== null && userProfile?.isVerified === true;
    };

    // Get user role
    const getUserRole = () => {
        return userProfile?.role || "user";
    };

    // Check if user is admin
    const isAdmin = () => {
        return userProfile?.isAdmin === true || userProfile?.role === "admin";
    };

    // Check if user is premium
    const isPremium = () => {
        return userProfile?.isPremium === true;
    };

    // Update user premium status
    const updatePremiumStatus = async (firebaseUid, isPremium) => {
        setLoading(true);
        try {
            const response = await axios.put(`https://zilloway-server-with-ver.vercel.app/api/user-registration/update-premium/${firebaseUid}`, {
                isPremium: isPremium
            });
            await fetchUserProfile(firebaseUid);
            return response.data;
        } catch (error) {
            console.error("Error updating premium status:", error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    // Auth state listener
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            ("Auth state changed:", currentUser);
            setUser(currentUser);

            if (currentUser) {
                try {
                    await fetchUserProfile(currentUser.uid);
                } catch (error) {
                    console.error("Error fetching user profile on auth state change:", error);
                    setUserProfile(null);
                }
            } else {
                setUserProfile(null);
            }

            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // All context values
    const serveDATA = {
        // State
        user,
        userProfile,
        loading,
        profileLoading,

        // Authentication functions
        createUser,
        signIn,
        logOut,
        signInWithGoogle,

        // Profile functions
        updateUserProfile,
        updateUserProfileInMongoDB,
        fetchUserProfile,
        refreshUserProfile,

        // Verification functions
        sendVerificationEmail,
        verifyEmailToken,
        resendVerificationEmail,
        checkEmailVerification,

        // Utility functions
        forgotPassword,
        checkUsernameAvailability,
        validateReferralCode,
        getReferralStats,
        isAuthenticated,
        getUserRole,
        isAdmin,
        isPremium,
        updatePremiumStatus,
        signInWithCustomToken,

        // Status checks

    };

    return (
        <authContext.Provider value={serveDATA}>
            {children}
        </authContext.Provider>
    );
};

export default AuthContextProvider;