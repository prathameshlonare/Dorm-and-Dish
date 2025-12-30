import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Toaster } from '../../components/ui/sonner';
import { useAuth } from "../../context/AuthContext";
import { getProfile, saveProfile } from "../../api/listingService"; 
import { FaUser, FaBell, FaSlidersH, FaLock, FaEdit } from "react-icons/fa";

const ProfileSettingsPage = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [profile, setProfile] = useState({
        personal: {
            firstName: "",
            lastName: "",
            email: "",
            phone: "",
            college: "",
            dob: "",
        },
        preferences: {
            dietary: "vegetarian",
            roomType: "private",
        },
        notifications: {
            booking: true,
            listings: false,
            menu: true,
        },
        security: {
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
        },
    });

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const data = await getProfile();
                setProfile(prev => ({
                    ...prev,
                    personal: {
                        firstName: data.personal.firstName || "",
                        lastName: data.personal.lastName || "",
                        email: data.personal.email || "",
                        phone: data.personal.phone || "",
                        college: data.personal.college || "",
                        dob: data.personal.dob || "",
                    },
                    preferences: {
                        dietary: data.mess.foodPref || "vegetarian",
                        roomType: data.room.roomType || "private",
                    },
                    notifications: {
                        booking: true, // default
                        listings: false,
                        menu: true,
                    },
                }));
            } catch (error) {
                Toaster.error(error.message || "Failed to load profile");
            }
        };
        fetchProfile();
    }, []);

    const handleChange = (section, field, value) => {
        setProfile(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [field]: value,
            },
        }));
    };

    const handleSave = async () => {
        try {
            const payload = {
                personal: {
                    firstName: profile.personal.firstName,
                    lastName: profile.personal.lastName,
                    email: profile.personal.email,
                    phone: profile.personal.phone,
                    college: profile.personal.college,
                    dob: profile.personal.dob,
                },
                mess: {
                    foodPref: profile.preferences.dietary,
                },
                room: {
                    roomType: profile.preferences.roomType,
                },
                // notifications & security not saved via this endpoint
            };

            await saveProfile(payload); // 👈 NEW: add this function in listingService.js
            Toaster.success("Profile updated successfully!");
        } catch (error) {
            Toaster.error(error.message || "Failed to save changes");
        }
    };

    return (
        <div className="min-h-screen bg-[#F5F2E8] p-4 sm:p-6">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Account Settings</h1>
                    <p className="text-gray-600 mt-2">Manage your personal information and preferences</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="bg-white p-4 rounded-xl shadow-md">
                            <div className="text-center mb-4">
                                <div className="w-16 h-16 rounded-full bg-orange-100 flex items-center justify-center mx-auto mb-2">
                                    <FaUser className="text-2xl text-orange-600" />
                                </div>
                                <h3 className="font-bold">{user.given_name} {user.family_name}</h3>
                                {/* <p className="text-sm text-gray-600">Student ID: #{user.sub.slice(0, 8)}</p> */}
                            </div>
                            <div className="space-y-2">
                                <button className="w-full text-left px-3 py-2 rounded-lg bg-green-50 text-green-800 font-medium">
                                    <FaUser className="inline mr-2" /> Profile Details
                                </button>
                                <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100">
                                    <FaBell className="inline mr-2" /> Notifications
                                </button>
                                <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100">
                                    <FaSlidersH className="inline mr-2" /> Service Preferences
                                </button>
                                <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100">
                                    <FaLock className="inline mr-2" /> Security
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="lg:col-span-3 bg-white p-6 rounded-xl shadow-md">
                        {/* Personal Information */}
                        <div className="mb-8">
                            <h2 className="text-xl font-semibold mb-4">Personal Information</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                    <input
                                        value={profile.personal.firstName + " " + profile.personal.lastName}
                                        onChange={(e) => {
                                            const parts = e.target.value.split(" ");
                                            handleChange("personal", "firstName", parts[0]);
                                            handleChange("personal", "lastName", parts.slice(1).join(" "));
                                        }}
                                        className="w-full p-3 border border-gray-300 rounded-lg"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                                    <input
                                        value={profile.personal.email}
                                        onChange={(e) => handleChange("personal", "email", e.target.value)}
                                        className="w-full p-3 border border-gray-300 rounded-lg"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                                    <input
                                        value={profile.personal.phone}
                                        onChange={(e) => handleChange("personal", "phone", e.target.value)}
                                        className="w-full p-3 border border-gray-300 rounded-lg"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                                    <input
                                        type="date"
                                        value={profile.personal.dob}
                                        onChange={(e) => handleChange("personal", "dob", e.target.value)}
                                        className="w-full p-3 border border-gray-300 rounded-lg"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">University / College</label>
                                    <input
                                        value={profile.personal.college}
                                        onChange={(e) => handleChange("personal", "college", e.target.value)}
                                        className="w-full p-3 border border-gray-300 rounded-lg"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Service Preferences */}
                        <div className="mb-8">
                            <h2 className="text-xl font-semibold mb-4">Service Preferences</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Dietary Preference</label>
                                    <select
                                        value={profile.preferences.dietary}
                                        onChange={(e) => handleChange("preferences", "dietary", e.target.value)}
                                        className="w-full p-3 border border-gray-300 rounded-lg"
                                    >
                                        <option value="vegetarian">Vegetarian</option>
                                        <option value="non-veg">Non-Veg</option>
                                        <option value="both">Both</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Room Type</label>
                                    <select
                                        value={profile.preferences.roomType}
                                        onChange={(e) => handleChange("preferences", "roomType", e.target.value)}
                                        className="w-full p-3 border border-gray-300 rounded-lg"
                                    >
                                        <option value="private">Private Room</option>
                                        <option value="shared-2">Shared (2)</option>
                                        <option value="shared-3+">Shared (3+)</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Notification Preferences */}
                        <div className="mb-8">
                            <h2 className="text-xl font-semibold mb-4">Notification Preferences</h2>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="font-medium">Booking Updates</p>
                                        <p className="text-sm text-gray-500">Get notified when your booking status changes</p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={profile.notifications.booking}
                                        onChange={(e) => handleChange("notifications", "booking", e.target.checked)}
                                        className="w-6 h-6"
                                    />
                                </div>
                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="font-medium">New Listing Alerts</p>
                                        <p className="text-sm text-gray-500">Notifications for new housing matching your preferences</p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={profile.notifications.listings}
                                        onChange={(e) => handleChange("notifications", "listings", e.target.checked)}
                                        className="w-6 h-6"
                                    />
                                </div>
                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="font-medium">Menu Updates</p>
                                        <p className="text-sm text-gray-500">Weekly menu updates from your tiffin provider</p>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={profile.notifications.menu}
                                        onChange={(e) => handleChange("notifications", "menu", e.target.checked)}
                                        className="w-6 h-6"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Security */}
                        <div className="mb-8">
                            <h2 className="text-xl font-semibold mb-4">Security</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                                    <input
                                        type="password"
                                        value={profile.security.currentPassword}
                                        onChange={(e) => handleChange("security", "currentPassword", e.target.value)}
                                        className="w-full p-3 border border-gray-300 rounded-lg"
                                    />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                                        <input
                                            type="password"
                                            value={profile.security.newPassword}
                                            onChange={(e) => handleChange("security", "newPassword", e.target.value)}
                                            className="w-full p-3 border border-gray-300 rounded-lg"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                                        <input
                                            type="password"
                                            value={profile.security.confirmPassword}
                                            onChange={(e) => handleChange("security", "confirmPassword", e.target.value)}
                                            className="w-full p-3 border border-gray-300 rounded-lg"
                                        />
                                    </div>
                                </div>
                                <div className="text-right">
                                    <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                                        Update Password
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Action Button */}
                        <div className="flex justify-end">
                            <button
                                onClick={handleSave}
                                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                            >
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfileSettingsPage;