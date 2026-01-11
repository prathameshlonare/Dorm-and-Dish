// src/components/profile/ProfileViewPage.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getProfile } from "../../api/listingService";
import { useAuth } from "../../context/AuthContext";
import { FaUser, FaCreditCard, FaHome, FaUtensils, FaEdit, FaBuilding, FaCheckCircle } from "react-icons/fa";
import Spinner from "../../components/common/Spinner";

const ProfileViewPage = () => {
    const navigate = useNavigate();
    const { user, updateProfileStatus } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const data = await getProfile();
                console.log("API Response Data:", data);

                // 🔹 FIX 1: Handle Null Data (404 from Lambda)
                // If data is null, don't redirect. Just show "No Profile".
                if (!data) {
                    setProfile(null);
                    setLoading(false);
                    return;
                }

                // 🔹 FIX 2: Only Redirect if it is specifically a "Draft"
                // If data exists but is incomplete (draft), THEN redirect.
                // Note: We also check for 'profileType' key which OwnerProfileForm sends.
                if (data.profileType === 'draft') {
                    toast.info("Please complete your profile first.");
                    navigate("/profile/edit", { replace: true });
                    return;
                }

                // ✅ FIXED: Update profile status in context if it's completed
                if (data.profileType === 'completed') {
                    updateProfileStatus(true);
                }

                // 🔹 FIX 3: If data exists and is 'completed', show it
                setProfile(data);

            } catch (error) {
                console.error("Failed to fetch profile", error);
                // If API fails completely (Network 500), stop loading so user sees something
                setProfile(null);
                
                // ✅ FIXED: Better error handling with specific messages
                if (error.message.includes('404') || error.message.includes('No profile found')) {
                    toast.error("No profile found. Please create your profile first.");
                    navigate("/profile/edit", { replace: true });
                } else if (error.message.includes('401')) {
                    toast.error("Please log in again to continue.");
                } else {
                    toast.error("Could not load profile. Please try again.");
                }
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [navigate]);

    // Loading state
    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50">
                <Spinner />
            </div>
        );
    }

    // If profile is null (and not loading), we assume we are redirecting.
    // Returning null prevents a flash of content.
    if (!profile) return null;

    // Safely access properties
    const personal = profile.personal || {};
    const identity = profile.identity || {};
    const payment = profile.payment || {}; // New Payment Data
    const room = profile.room || {};
    const mess = profile.mess || {};
    const ownerDetails = profile.ownerDetails || {};

    const isOwner = user?.groups?.includes('owner') || user?.role === 'owner';

    return (
        <div className="max-w-7xl mx-auto p-4 sm:p-6 bg-gray-50 min-h-screen">

            {/* Header */}
            <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                        <FaUser className="text-green-600 text-xl" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">My Profile</h1>
                        <p className="text-sm text-gray-500">Manage your personal and account details</p>
                    </div>
                </div>
                <button
                    onClick={() => navigate("/profile/edit")}
                    className="flex items-center gap-2 bg-green-600 text-white px-5 py-2.5 rounded-lg hover:bg-green-700 transition-colors shadow-sm font-medium"
                >
                    <FaEdit /> Edit Profile
                </button>
            </div>

            {/* 1. Personal Details (Common for Student & Owner) */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-green-800 border-b pb-2">
                    <FaUser className="text-green-600" /> Personal Details
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <p className="text-sm text-gray-500 mb-1">Full Name</p>
                        <p className="font-medium text-gray-800">{personal.firstName || 'N/A'} {personal.lastName || ''}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 mb-1">Email</p>
                        <p className="font-medium text-gray-800">{personal.email || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 mb-1">Phone No.</p>
                        <p className="font-medium text-gray-800">{personal.phone || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 mb-1">WhatsApp No.</p>
                        <p className="font-medium text-gray-800">{personal.whatsapp || 'N/A'}</p>
                    </div>
                    <div className="md:col-span-2">
                        <p className="text-sm text-gray-500 mb-1">Address</p>
                        <p className="font-medium text-gray-800">{personal.address || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 mb-1">Gender</p>
                        <p className="font-medium text-gray-800 capitalize">{personal.gender || 'N/A'}</p>
                    </div>
                </div>
            </div>

            {/* 2. Identity Verification (Only for Owner) */}
            {isOwner && (
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-blue-800 border-b pb-2">
                        <FaCheckCircle className="text-blue-600" /> Identity Verification
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm text-gray-500 mb-1">ID Type</p>
                            <p className="font-medium text-gray-800 capitalize">{identity.idProofType || 'N/A'}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 mb-1">ID Number</p>
                            <p className="font-medium text-gray-800">{identity.idNumber || 'N/A'}</p>
                        </div>
                        <div className="md:col-span-2">
                            <p className="text-sm text-gray-500 mb-1">Uploaded Documents</p>
                            <div className="text-green-600 font-medium flex items-center gap-2">
                                <FaCheckCircle /> {identity.uploadedFiles?.length || 0} Document(s) Verified
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 3. Payment Details (Only for Owner) */}
            {isOwner && (
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-indigo-800 border-b pb-2">
                        <FaCreditCard className="text-indigo-600" /> Payment Details
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm text-gray-500 mb-1">Account Holder Name</p>
                            <p className="font-medium text-gray-800">{payment.accountHolderName || 'N/A'}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 mb-1">Account Number</p>
                            <p className="font-medium text-gray-800">
                                {payment.accountNumber ? `•••• •••• ${payment.accountNumber.slice(-4)}` : 'N/A'}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 mb-1">IFSC Code</p>
                            <p className="font-medium text-gray-800">{payment.ifscCode || 'N/A'}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 mb-1">UPI ID</p>
                            <p className="font-medium text-gray-800">{payment.upiId || 'N/A'}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* 4. Owner Specific Section (Only if Owner) */}
            {isOwner && (
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-purple-800 border-b pb-2">
                        <FaBuilding className="text-purple-600" /> Business Information
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm text-gray-500 mb-1">Properties Managed</p>
                            <p className="font-medium text-gray-800">{ownerDetails.propertyCount || '0'}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 mb-1">Business Type</p>
                            <p className="font-medium text-gray-800 capitalize">{profile.business?.businessType || 'N/A'}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* 5. Student Preferences (Only if NOT Owner) */}
            {!isOwner && (
                <>
                    {/* Room Preferences */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
                        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-blue-800 border-b pb-2">
                            <FaHome className="text-blue-600" /> Room Preferences
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Preferred Room Type</p>
                                <p className="font-medium text-gray-800 capitalize">{room.roomType || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Budget Range</p>
                                <p className="font-medium text-gray-800">{room.budget || 'N/A'}</p>
                            </div>
                            <div className="col-span-2">
                                <p className="text-sm text-gray-500 mb-2">Amenities Required</p>
                                <div className="flex flex-wrap gap-2">
                                    {room.amenities?.length > 0 ? (
                                        room.amenities.map((item, index) => (
                                            <span key={index} className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium border border-blue-100">
                                                {item}
                                            </span>
                                        ))
                                    ) : (
                                        <span className="text-gray-400 italic">None selected</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Mess Preferences */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-orange-800 border-b pb-2">
                            <FaUtensils className="text-orange-600" /> Mess Preferences
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Monthly Budget</p>
                                <p className="font-medium text-gray-800">₹{mess.budget || 0}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Food Preference</p>
                                <p className="font-medium text-gray-800 capitalize">{mess.foodPref || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Service Type</p>
                                <p className="font-medium text-gray-800 capitalize">{mess.serviceType || 'N/A'}</p>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default ProfileViewPage;