import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";
import { getProfile, saveProfile } from "../../api/listingService";
import { FaUser, FaBell, FaSlidersH, FaLock } from "react-icons/fa";

import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { Switch } from "../ui/switch";
import { Card, CardContent, CardTitle } from "../ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

const ProfileSettingsPage = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [activeSection, setActiveSection] = useState("profile");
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
                        booking: true,
                        listings: false,
                        menu: true,
                    },
                }));
            } catch (error) {
                toast.error(error.message || "Failed to load profile");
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
            };

            await saveProfile(payload);
            toast.success("Profile updated successfully!");
        } catch (error) {
            toast.error(error.message || "Failed to save changes");
        }
    };

    const sidebarItems = [
        { id: "profile", label: "Profile Details", icon: FaUser },
        { id: "notifications", label: "Notifications", icon: FaBell },
        { id: "preferences", label: "Service Preferences", icon: FaSlidersH },
        { id: "security", label: "Security", icon: FaLock },
    ];

    return (
        <div className="min-h-screen bg-muted p-4 sm:p-6">
            <div className="max-w-5xl mx-auto">
                <div className="text-center mb-8">
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Account Settings</h1>
                    <p className="text-muted-foreground mt-2">Manage your personal information and preferences</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    <div className="lg:col-span-1">
                        <Card>
                            <CardContent className="pt-6">
                                <div className="text-center mb-4">
                                    <div className="w-16 h-16 rounded-full bg-orange-100 flex items-center justify-center mx-auto mb-2">
                                        <FaUser className="text-2xl text-orange-600" />
                                    </div>
                                    <h3 className="font-bold">{user.given_name} {user.family_name}</h3>
                                </div>
                                <div className="space-y-2">
                                    {sidebarItems.map((item) => (
                                        <Button
                                            key={item.id}
                                            variant={activeSection === item.id ? "secondary" : "ghost"}
                                            className="w-full justify-start"
                                            onClick={() => setActiveSection(item.id)}
                                        >
                                            <item.icon className="mr-2 h-4 w-4" />
                                            {item.label}
                                        </Button>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="lg:col-span-3">
                        <Card>
                            <CardContent className="pt-6">
                                {activeSection === "profile" && (
                                    <div className="mb-8">
                                        <CardTitle className="text-xl mb-4">Personal Information</CardTitle>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <Label htmlFor="fullName" className="mb-1">Full Name</Label>
                                                <Input
                                                    id="fullName"
                                                    value={profile.personal.firstName + " " + profile.personal.lastName}
                                                    onChange={(e) => {
                                                        const parts = e.target.value.split(" ");
                                                        handleChange("personal", "firstName", parts[0]);
                                                        handleChange("personal", "lastName", parts.slice(1).join(" "));
                                                    }}
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="email" className="mb-1">Email Address</Label>
                                                <Input
                                                    id="email"
                                                    value={profile.personal.email}
                                                    onChange={(e) => handleChange("personal", "email", e.target.value)}
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="phone" className="mb-1">Phone Number</Label>
                                                <Input
                                                    id="phone"
                                                    value={profile.personal.phone}
                                                    onChange={(e) => handleChange("personal", "phone", e.target.value)}
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="dob" className="mb-1">Date of Birth</Label>
                                                <Input
                                                    id="dob"
                                                    type="date"
                                                    value={profile.personal.dob}
                                                    onChange={(e) => handleChange("personal", "dob", e.target.value)}
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="college" className="mb-1">University / College</Label>
                                                <Input
                                                    id="college"
                                                    value={profile.personal.college}
                                                    onChange={(e) => handleChange("personal", "college", e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeSection === "preferences" && (
                                    <div className="mb-8">
                                        <CardTitle className="text-xl mb-4">Service Preferences</CardTitle>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <Label className="mb-1">Dietary Preference</Label>
                                                <Select
                                                    value={profile.preferences.dietary}
                                                    onValueChange={(val) => handleChange("preferences", "dietary", val)}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select dietary preference" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="vegetarian">Vegetarian</SelectItem>
                                                        <SelectItem value="non-veg">Non-Veg</SelectItem>
                                                        <SelectItem value="both">Both</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div>
                                                <Label className="mb-1">Preferred Room Type</Label>
                                                <Select
                                                    value={profile.preferences.roomType}
                                                    onValueChange={(val) => handleChange("preferences", "roomType", val)}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select room type" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="private">Private Room</SelectItem>
                                                        <SelectItem value="shared-2">Shared (2)</SelectItem>
                                                        <SelectItem value="shared-3+">Shared (3+)</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeSection === "notifications" && (
                                    <div className="mb-8">
                                        <CardTitle className="text-xl mb-4">Notification Preferences</CardTitle>
                                        <div className="space-y-6">
                                            <div className="flex justify-between items-center">
                                                <div>
                                                    <p className="font-medium">Booking Updates</p>
                                                    <p className="text-sm text-muted-foreground">Get notified when your booking status changes</p>
                                                </div>
                                                <Switch
                                                    checked={profile.notifications.booking}
                                                    onCheckedChange={(val) => handleChange("notifications", "booking", val)}
                                                />
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <div>
                                                    <p className="font-medium">New Listing Alerts</p>
                                                    <p className="text-sm text-muted-foreground">Notifications for new housing matching your preferences</p>
                                                </div>
                                                <Switch
                                                    checked={profile.notifications.listings}
                                                    onCheckedChange={(val) => handleChange("notifications", "listings", val)}
                                                />
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <div>
                                                    <p className="font-medium">Menu Updates</p>
                                                    <p className="text-sm text-muted-foreground">Weekly menu updates from your tiffin provider</p>
                                                </div>
                                                <Switch
                                                    checked={profile.notifications.menu}
                                                    onCheckedChange={(val) => handleChange("notifications", "menu", val)}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeSection === "security" && (
                                    <div className="mb-8">
                                        <CardTitle className="text-xl mb-4">Security</CardTitle>
                                        <div className="space-y-4">
                                            <div>
                                                <Label htmlFor="currentPassword" className="mb-1">Current Password</Label>
                                                <Input
                                                    id="currentPassword"
                                                    type="password"
                                                    value={profile.security.currentPassword}
                                                    onChange={(e) => handleChange("security", "currentPassword", e.target.value)}
                                                />
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div>
                                                    <Label htmlFor="newPassword" className="mb-1">New Password</Label>
                                                    <Input
                                                        id="newPassword"
                                                        type="password"
                                                        value={profile.security.newPassword}
                                                        onChange={(e) => handleChange("security", "newPassword", e.target.value)}
                                                    />
                                                </div>
                                                <div>
                                                    <Label htmlFor="confirmPassword" className="mb-1">Confirm New Password</Label>
                                                    <Input
                                                        id="confirmPassword"
                                                        type="password"
                                                        value={profile.security.confirmPassword}
                                                        onChange={(e) => handleChange("security", "confirmPassword", e.target.value)}
                                                    />
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <Button>Update Password</Button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="flex justify-end">
                                    <Button onClick={handleSave}>Save Changes</Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfileSettingsPage;
