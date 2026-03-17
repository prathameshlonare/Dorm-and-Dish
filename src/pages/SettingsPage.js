import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateProfile } from '../api/listingService'; // For profile update
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Switch } from "../components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui/tabs";
import { Separator } from "../components/ui/separator";
import { User, Bell, Settings, Lock } from 'lucide-react';

const SettingsPage = () => {
    const { user } = useAuth();
    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        phone: "",
        dob: "",
        university: "",
        dietaryPreference: "vegetarian",
        preferredRoomType: "single",
        bookingUpdates: true,
        newListingAlerts: false,
        menuUpdates: true,
        newPassword: "",
        confirmPassword: ""
    });

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                fullName: `${user.given_name} ${user.family_name}`.trim(),
                email: user.email || "",
                phone: user.phone || user["custom:phone"] || "",
                dob: user.birthdate || "",
                university: user["custom:college"] || "",
                dietaryPreference: user["custom:dietaryPref"] || "vegetarian",
                preferredRoomType: user["custom:roomType"] || "single"
            }));
            setLoading(false);
        }
    }, [user]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleToggleChange = (name) => {
        setFormData(prev => ({ ...prev, [name]: !prev[name] }));
    };

    const handleSaveChanges = async () => {
        try {
            // Update Cognito attributes
            await updateProfile({
                given_name: formData.fullName.split(' ')[0],
                family_name: formData.fullName.split(' ').slice(1).join(' '),
                email: formData.email,
                phone_number: formData.phone,
                birthdate: formData.dob,
                "custom:college": formData.university,
                "custom:dietaryPref": formData.dietaryPreference,
                "custom:roomType": formData.preferredRoomType
            });
            toast.success("Settings saved successfully!");
        } catch (error) {
            toast.error(error.message || "Failed to save settings");
        }
    };

    const handleChangePassword = async () => {
        if (formData.newPassword !== formData.confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }
        try {
            // Call Cognito password change API
            // For MVP, redirect to hosted UI
            window.location.href = "/change-password"; // Or use Amplify Auth.changePassword
            toast.success("Password updated!");
        } catch (error) {
            toast.error(error.message || "Failed to change password");
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-50 py-6 px-4 sm:py-8 sm:px-6">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">Account Settings</h1>
                    <Button onClick={handleSaveChanges} className="bg-green-600 hover:bg-green-700">
                        Save Changes
                    </Button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* Left Sidebar */}
                    <div className="lg:col-span-1 bg-white p-4 rounded-xl shadow-sm">
                        <div className="flex items-center mb-4">
                            <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center mr-3">
                                <User className="text-2xl text-orange-600" />
                            </div>
                            <div>
                                <h3 className="font-bold">{user?.given_name} {user?.family_name}</h3>
                                <p className="text-sm text-gray-600">Student ID: #{user?.sub?.substring(0, 8)}</p>
                            </div>
                        </div>
                        <nav className="space-y-2">
                            <button className="flex items-center w-full p-2 text-sm font-medium text-green-600 bg-green-50 rounded-lg">
                                <User className="mr-2 h-4 w-4" /> Profile Details
                            </button>
                            <button className="flex items-center w-full p-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded-lg">
                                <Bell className="mr-2 h-4 w-4" /> Notifications
                            </button>
                            <button className="flex items-center w-full p-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded-lg">
                                <Settings className="mr-2 h-4 w-4" /> Service Preferences
                            </button>
                            <button className="flex items-center w-full p-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded-lg">
                                <Lock className="mr-2 h-4 w-4" /> Security
                            </button>
                        </nav>
                    </div>

                    {/* Main Content */}
                    <div className="lg:col-span-3 space-y-6">
                        {/* Personal Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Personal Information</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <Label>Full Name</Label>
                                        <Input
                                            name="fullName"
                                            value={formData.fullName}
                                            onChange={handleInputChange}
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label>Email Address</Label>
                                        <Input
                                            name="email"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label>Phone Number</Label>
                                        <Input
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleInputChange}
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label>Date of Birth</Label>
                                        <Input
                                            type="date"
                                            name="dob"
                                            value={formData.dob}
                                            onChange={handleInputChange}
                                            className="mt-1"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <Label>University / College</Label>
                                        <Input
                                            name="university"
                                            value={formData.university}
                                            onChange={handleInputChange}
                                            className="mt-1"
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Service Preferences */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Service Preferences</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <Label>Dietary Preference</Label>
                                        <Select
                                            name="dietaryPreference"
                                            value={formData.dietaryPreference}
                                            onValueChange={(value) => setFormData(prev => ({ ...prev, dietaryPreference: value }))}
                                        >
                                            <SelectTrigger className="mt-1">
                                                <SelectValue placeholder="Select preference" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="vegetarian">Vegetarian</SelectItem>
                                                <SelectItem value="non-vegetarian">Non-Vegetarian</SelectItem>
                                                <SelectItem value="both">Both</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div>
                                        <Label>Preferred Room Type</Label>
                                        <Select
                                            name="preferredRoomType"
                                            value={formData.preferredRoomType}
                                            onValueChange={(value) => setFormData(prev => ({ ...prev, preferredRoomType: value }))}
                                        >
                                            <SelectTrigger className="mt-1">
                                                <SelectValue placeholder="Select room type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="single">Single Room</SelectItem>
                                                <SelectItem value="double">Double Room</SelectItem>
                                                <SelectItem value="shared">Shared Room</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Notification Preferences */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Notification Preferences</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label>Booking Updates</Label>
                                            <p className="text-sm text-gray-500">Get notified when your booking status changes</p>
                                        </div>
                                        <Switch
                                            checked={formData.bookingUpdates}
                                            onCheckedChange={() => handleToggleChange('bookingUpdates')}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label>New Listing Alerts</Label>
                                            <p className="text-sm text-gray-500">Notifications for new housing matching your preferences</p>
                                        </div>
                                        <Switch
                                            checked={formData.newListingAlerts}
                                            onCheckedChange={() => handleToggleChange('newListingAlerts')}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label>Menu Updates</Label>
                                            <p className="text-sm text-gray-500">Weekly menu updates from your tiffin provider</p>
                                        </div>
                                        <Switch
                                            checked={formData.menuUpdates}
                                            onCheckedChange={() => handleToggleChange('menuUpdates')}
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Security */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Security</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <Label>New Password</Label>
                                            <Input
                                                type="password"
                                                name="newPassword"
                                                value={formData.newPassword}
                                                onChange={handleInputChange}
                                                className="mt-1"
                                            />
                                        </div>
                                        <div>
                                            <Label>Confirm New Password</Label>
                                            <Input
                                                type="password"
                                                name="confirmPassword"
                                                value={formData.confirmPassword}
                                                onChange={handleInputChange}
                                                className="mt-1"
                                            />
                                        </div>
                                    </div>
                                    <Button
                                        onClick={handleChangePassword}
                                        className="mt-4 bg-blue-600 hover:bg-blue-700"
                                    >
                                        Update Password
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;