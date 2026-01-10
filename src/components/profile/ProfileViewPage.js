// src/components/profile/ProfileViewPage.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getProfile } from "../../api/listingService";
import { useAuth } from "../../context/AuthContext";
import OwnerProfileForm from "./OwnerProfileForm";
import { FaUser, FaHome, FaUtensils, FaEdit, FaBuilding } from "react-icons/fa"; // FaBuilding add kela
import Spinner from "../../components/common/Spinner"; // Spinner cha vapr karu

const ProfileViewPage = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

useEffect(() => {
        const fetchProfile = async () => {
            try {
                const data = await getProfile();
                console.log("API Response Data:", data);

                // Check: Profile exist karte ka?
                if (data && data.profileExists) {
                    setProfile(data);
                } else {
                    // For owners, show the form even if profile doesn't exist
                    const userIsOwner = user?.groups?.includes('owner') || user?.role === 'owner';
                    if (userIsOwner) {
                        setProfile({
                            personal: {},
                            business: {},
                            room: {},
                            mess: {},
                            profileExists: false
                        });
                    } else {
                        toast.info("Please complete your profile first.");
                        navigate("/profile/edit");
                    }
                }
            } catch (error) {
                console.error(error);
                toast.error("Failed to load profile.");
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [navigate, user]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <Spinner />
            </div>
        );
    }

    if (!profile && !isOwner) return null;

    // Safely access properties
    const personal = profile.personal || {};
    const room = profile.room || {};
    const mess = profile.mess || {};
    const ownerDetails = profile.ownerDetails || {}; // Owner data sathi

// Check if user is Owner from auth context
    const isOwner = user?.groups?.includes('owner') || user?.role === 'owner';

return (
        <div className="max-w-4xl mx-auto p-4 sm:p-6 bg-gray-50 min-h-screen">
            {/* Show OwnerProfileForm for owners, otherwise show read-only profile view */}
            {isOwner ? (
                <OwnerProfileForm 
                    user={user} 
                    onComplete={() => navigate("/dashboard")} 
                />
            ) : (
                <>
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-bold text-gray-800">Your Profile</h1>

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
                        <p className="text-sm text-gray-500 mb-1">Phone</p>
                        <p className="font-medium text-gray-800">{personal.phone || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 mb-1">Alternate Phone</p>
                        <p className="font-medium text-gray-800">{personal.altPhone || 'N/A'}</p>
                    </div>

                    <div className="md:col-span-2">
                        <p className="text-sm text-gray-500 mb-1">Address</p>
                        <p className="font-medium text-gray-800">{personal.address || 'N/A'}</p>
                    </div>


                    {/* College fakt Student la asel */}
                    {!isOwner && (
                        <div>
                            <p className="text-sm text-gray-500 mb-1">College</p>
                            <p className="font-medium text-gray-800">{personal.college || 'N/A'}</p>
                        </div>
                    )}
                    
                    {!isOwner && (
                        <div>
                            <p className="text-sm text-gray-500 mb-1">College Address</p>
                            <p className="font-medium text-gray-800">{personal.collegeAddress || 'N/A'}</p>
                        </div>
                    )}
                    
                    {!isOwner && (
                        <div>
                            <p className="text-sm text-gray-500 mb-1">Gender</p>
                            <p className="font-medium text-gray-800 capitalize">{personal.gender || 'N/A'}</p>
                        </div>
                    )}
                </div>
            </div>

            {/* 2. Owner Specific Section (Only if Owner) */}
            {isOwner && (
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-blue-800 border-b pb-2">
                        <FaBuilding className="text-blue-600" /> Owner Information
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p className="text-sm text-gray-500 mb-1">Properties Managed</p>
                            <p className="font-medium text-gray-800">{ownerDetails.propertyCount || '0'}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* 3. Student Preferences (Only if NOT Owner) */}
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
                        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-purple-800 border-b pb-2">
                            <FaUtensils className="text-purple-600" /> Mess Preferences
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
            </>
            )}
        </div>
    );
};

export default ProfileViewPage;