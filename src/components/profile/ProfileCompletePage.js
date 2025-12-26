import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { Progress } from "../ui/progress";
import { StepProgress } from "../ui/StepProgress";
const ProfileCompletePage = () => {
    const navigate = useNavigate();
    const { user } = useAuth(); // ✅ Get user data from AuthContext
    const [currentStep, setCurrentStep] = useState(0);
    const [formData, setFormData] = useState({
        personal: {
            firstName: "",
            lastName: "",
            email: "",
            phone: "",
            college: "",
            address: "",
            gender: "male",
            altPhone: "",
        },
        room: {
            roomType: "",
            budget: "",
            amenities: [],
        },
        mess: {
            budget: 350,
            foodPref: "vegetarian",
            serviceType: "tiffin",
        },
    });

    const steps = [
        { id: "personal", title: "Personal Details" },
        { id: "room", title: "Room Questions" },
        { id: "mess", title: "Mess Questions" },
        { id: "review", title: "Review" },
    ];

    // -------------------
    // DYNAMIC PRE-FILL FROM AUTH
    // -------------------
    useEffect(() => {
        if (user) {
            setFormData((prev) => ({
                ...prev,
                personal: {
                    ...prev.personal,
                    firstName: user.given_name || "",
                    lastName: user.family_name || "",
                    email: user.email || "",
                    phone: user.phone || user["custom:phone"] || "",
                },
            }));
        }
    }, [user]);

    // -------------------
    // HANDLE STEP NAVIGATION
    // -------------------
    const handleNext = () => {
        if (currentStep === 0 && !validatePersonal()) return;
        if (currentStep === 1 && !validateRoom()) return;
        if (currentStep === 2 && !validateMess()) return;

        setCurrentStep((prev) => prev + 1);
    };

    const handleBack = () => {
        if (currentStep > 0) setCurrentStep((prev) => prev - 1);
    };

    // -------------------
    // VALIDATION
    // -------------------
    const validatePersonal = () => {
        const { firstName, lastName, email, phone, college } = formData.personal;
        if (!firstName || !lastName || !email || !phone || !college) {
            toast.error("Please fill all required fields");
            return false;
        }
        return true;
    };

    const validateRoom = () => {
        if (!formData.room.roomType || !formData.room.budget) {
            toast.error("Please select room type and budget");
            return false;
        }
        return true;
    };

    const validateMess = () => {
        if (!formData.mess.foodPref || !formData.mess.serviceType) {
            toast.error("Please select food preference and service type");
            return false;
        }
        return true;
    };

    // -------------------
    // FORM HANDLERS
    // -------------------
    const handlePersonalChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            personal: { ...prev.personal, [name]: value },
        }));
    };

    const handleRoomChange = (e) => {
        const { name, value, type, checked } = e.target;
        if (type === "checkbox") {
            setFormData((prev) => ({
                ...prev,
                room: {
                    ...prev.room,
                    amenities: checked
                        ? [...prev.room.amenities, value]
                        : prev.room.amenities.filter((item) => item !== value),
                },
            }));
        } else {
            setFormData((prev) => ({
                ...prev,
                room: { ...prev.room, [name]: value },
            }));
        }
    };

    const handleMessChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            mess: { ...prev.mess, [name]: value },
        }));
    };

    const handleBudgetChange = (e) => {
        setFormData((prev) => ({
            ...prev,
            mess: { ...prev.mess, budget: Number(e.target.value) },
        }));
    };

    // -------------------
    // SUBMIT HANDLER
    // -------------------
    const handleSubmit = async () => {
        try {
            const response = await fetch("/api/profile/complete", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData.personal,
                    ...formData.room,
                    ...formData.mess,
                }),
            });

            if (response.ok) {
                toast.success("Profile completed successfully!");
                setTimeout(() => navigate("/homepage"), 1500);
            } else {
                throw new Error("Failed to update profile");
            }
        } catch (error) {
            toast.error("Network error. Please try again.");
        }
    };

    // -------------------
    // RENDER STEP CONTENT
    // -------------------
    const renderStepContent = () => {
        switch (currentStep) {
            case 0: // Personal Details
                return (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    First Name *
                                </label>
                                <input
                                    type="text"
                                    name="firstName"
                                    value={formData.personal.firstName}
                                    onChange={handlePersonalChange}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
                                    disabled
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Last Name *
                                </label>
                                <input
                                    type="text"
                                    name="lastName"
                                    value={formData.personal.lastName}
                                    onChange={handlePersonalChange}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
                                    disabled
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Email Address *
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.personal.email}
                                    onChange={handlePersonalChange}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none bg-gray-50"
                                    disabled // ✅ Disabled as per design
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    Contact support to change email
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Phone No. *
                                </label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.personal.phone}
                                    onChange={handlePersonalChange}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Alternative No.
                                </label>
                                <input
                                    type="tel"
                                    name="altPhone"
                                    value={formData.personal.altPhone}
                                    onChange={handlePersonalChange}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Personal Address *
                            </label>
                            <input
                                name="address"
                                value={formData.personal.address}
                                onChange={handlePersonalChange}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
                                rows="2"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                College Name *
                            </label>
                            <input
                                type="text"
                                name="college"
                                value={formData.personal.college}
                                onChange={handlePersonalChange}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
                                rows="2"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                College Address *
                            </label>
                            <input
                                name="collegeAddress"
                                value={formData.personal.collegeAddress}
                                onChange={handlePersonalChange}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none"
                                rows="2"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Gender
                            </label>
                            <div className="flex gap-4 mt-2">
                                {["male", "female", "other"].map((gender) => (
                                    <label key={gender} className="flex items-center">
                                        <input
                                            type="radio"
                                            name="gender"
                                            value={gender}
                                            checked={formData.personal.gender === gender}
                                            onChange={handlePersonalChange}
                                            className="mr-2 accent-green-600"
                                        />
                                        {gender.charAt(0).toUpperCase() + gender.slice(1)}
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>
                );

            case 1: // Room Questions
                return (
                    <div className="space-y-6">
                        <div>
                            <h3 className="text-lg font-medium mb-3">1. What type of room are you looking for?</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {["private", "shared-2", "shared-3+"].map((type) => (
                                    <div
                                        key={type}
                                        className={`border rounded-xl p-4 cursor-pointer transition ${formData.room.roomType === type
                                            ? "border-green-600 bg-green-50"
                                            : "border-gray-300"
                                            }`}
                                        onClick={() =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                room: { ...prev.room, roomType: type },
                                            }))
                                        }
                                    >
                                        <div className="flex justify-center mb-2">
                                            {type === "private" && (
                                                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                                                </svg>
                                            )}
                                            {type === "shared-2" && (
                                                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a2 2 0 10-4 0v5a2 2 0 004 0V7z"></path>
                                                </svg>
                                            )}
                                            {type === "shared-3+" && (
                                                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H5a2 2 0 01-2-2v-4h14v4a2 2 0 01-2 2z"></path>
                                                </svg>
                                            )}
                                        </div>
                                        <p className="text-center font-medium">
                                            {type === "private" && "Private Room"}
                                            {type === "shared-2" && "Shared (2)"}
                                            {type === "shared-3+" && "Shared (3+)"}
                                        </p>
                                        <p className="text-center text-sm text-gray-500 mt-1">
                                            {type === "private" && "Single Occupancy"}
                                            {type === "shared-2" && "Double Occupancy"}
                                            {type === "shared-3+" && "Dormitory Style"}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h3 className="text-lg font-medium mb-3">2. What is your preferred budget range (monthly)?</h3>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                {["₹300", "₹300 - ₹500", "₹500 - ₹800", "₹800+"].map((range) => (
                                    <button
                                        key={range}
                                        type="button"
                                        className={`border rounded-lg p-3 transition ${formData.room.budget === range
                                            ? "border-green-600 bg-green-50 text-green-700"
                                            : "border-gray-300"
                                            }`}
                                        onClick={() =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                room: { ...prev.room, budget: range },
                                            }))
                                        }
                                    >
                                        {range}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h3 className="text-lg font-medium mb-3">3. Do you have any specific amenities requirements?</h3>
                            <div className="grid grid-cols-2 gap-3">
                                {[
                                    { id: "wifi", label: "Wi-Fi Internet" },
                                    { id: "ac", label: "Air Conditioning" },
                                    { id: "bathroom", label: "Attached Bathroom" },
                                    { id: "study", label: "Study Table" },
                                    { id: "laundry", label: "Laundry Facilities" },
                                    { id: "gym", label: "Gym Access" },
                                ].map((amenity) => (
                                    <label key={amenity.id} className="flex items-center">
                                        <input
                                            type="checkbox"
                                            name="amenities"
                                            value={amenity.id}
                                            checked={formData.room.amenities.includes(amenity.id)}
                                            onChange={handleRoomChange}
                                            className="mr-2"
                                        />
                                        {amenity.label}
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>
                );

            case 2: // Mess Questions
                return (
                    <div className="space-y-6">
                        <div>
                            <h3 className="text-lg font-medium mb-3">1. Monthly Mess Budget:</h3>
                            <div className="bg-gray-50 p-4 rounded-xl">
                                <div className="flex justify-between text-sm mb-2">
                                    <span>$100</span>
                                    <span className="font-bold text-green-600">${formData.mess.budget}</span>
                                    <span>$600+</span>
                                </div>
                                <input
                                    type="range"
                                    min="100"
                                    max="600"
                                    value={formData.mess.budget}
                                    onChange={handleBudgetChange}
                                    className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer"
                                />
                                <p className="text-xs text-gray-500 mt-2 text-center">
                                    Slide to adjust your preferred monthly spending on food
                                </p>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-lg font-medium mb-3">2. Food Preference:</h3>
                            <div className="grid grid-cols-3 gap-4">
                                {[
                                    { id: "vegetarian", label: "Vegetarian", desc: "Pure Veg Meals" },
                                    { id: "non-veg", label: "Non-Veg", desc: "Includes Meat" },
                                    { id: "both", label: "Both", desc: "Flexible Options" },
                                ].map((pref) => (
                                    <div
                                        key={pref.id}
                                        className={`border rounded-xl p-4 cursor-pointer transition ${formData.mess.foodPref === pref.id
                                            ? "border-green-600 bg-green-50"
                                            : "border-gray-300"
                                            }`}
                                        onClick={() =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                mess: { ...prev.mess, foodPref: pref.id },
                                            }))
                                        }
                                    >
                                        <div className="flex justify-center mb-2">
                                            {pref.id === "vegetarian" && (
                                                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                                                </svg>
                                            )}
                                            {pref.id === "non-veg" && (
                                                <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M17.188 16.223l.777 2.897M19.136 12.035l-2.898-.777"></path>
                                                </svg>
                                            )}
                                            {pref.id === "both" && (
                                                <svg className="w-8 h-8 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                                                </svg>
                                            )}
                                        </div>
                                        <p className="text-center font-medium">{pref.label}</p>
                                        <p className="text-center text-sm text-gray-500 mt-1">{pref.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h3 className="text-lg font-medium mb-3">3. Service Type:</h3>
                            <div className="grid grid-cols-3 gap-4">
                                {[
                                    { id: "tiffin", label: "Tiffin Delivery", desc: "Delivered to Room" },
                                    { id: "dine-in", label: "Dine-in", desc: "Eat at Mess" },
                                    { id: "any", label: "Any", desc: "No Preference" },
                                ].map((service) => (
                                    <div
                                        key={service.id}
                                        className={`border rounded-xl p-4 cursor-pointer transition ${formData.mess.serviceType === service.id
                                            ? "border-green-600 bg-green-50"
                                            : "border-gray-300"
                                            }`}
                                        onClick={() =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                mess: { ...prev.mess, serviceType: service.id },
                                            }))
                                        }
                                    >
                                        <div className="flex justify-center mb-2">
                                            {service.id === "tiffin" && (
                                                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path>
                                                </svg>
                                            )}
                                            {service.id === "dine-in" && (
                                                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                                                </svg>
                                            )}
                                            {service.id === "any" && (
                                                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"></path>
                                                </svg>
                                            )}
                                        </div>
                                        <p className="text-center font-medium">{service.label}</p>
                                        <p className="text-center text-sm text-gray-500 mt-1">{service.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                );

            case 3: // Review
                return (
                    <div className="space-y-6">
                        <div className="bg-gray-50 p-4 rounded-xl">
                            <h3 className="text-lg font-medium mb-3">Personal Details</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-gray-500">Full Name</p>
                                    <p className="font-medium">
                                        {formData.personal.firstName} {formData.personal.lastName}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Email Address</p>
                                    <p className="font-medium">{formData.personal.email}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Phone Number</p>
                                    <p className="font-medium">{formData.personal.phone}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">College</p>
                                    <p className="font-medium">{formData.personal.college}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-xl">
                            <h3 className="text-lg font-medium mb-3">Room Preferences</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-gray-500">Room Type</p>
                                    <p className="font-medium">
                                        {formData.room.roomType === "private" && "Private Room"}
                                        {formData.room.roomType === "shared-2" && "Shared (2)"}
                                        {formData.room.roomType === "shared-3+" && "Shared (3+)"}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Budget</p>
                                    <p className="font-medium">{formData.room.budget}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Amenities</p>
                                    <p className="font-medium">
                                        {formData.room.amenities.length > 0
                                            ? formData.room.amenities.join(", ")
                                            : "None"}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-xl">
                            <h3 className="text-lg font-medium mb-3">Mess Preferences</h3>
                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <p className="text-sm text-gray-500">Budget</p>
                                    <p className="font-medium">${formData.mess.budget} / month</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Food Preference</p>
                                    <p className="font-medium capitalize">{formData.mess.foodPref}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Service Type</p>
                                    <p className="font-medium capitalize">{formData.mess.serviceType}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                );

            default:
                return null;
        }
    };

    // -------------------
    // RENDER
    // -------------------
    return (
        <div className="min-h-screen bg-[#F5F2E8] p-4 sm:p-6">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Complete Your Profile</h1>
                    <p className="text-gray-600 mt-2">
                        {currentStep === 0
                            ? "Help us personalize your experience. Let's start with the basics."
                            : currentStep === 1
                                ? "Let's find your ideal room match."
                                : currentStep === 2
                                    ? "Customize your daily meal requirements."
                                    : "Review your details before submitting your profile."}
                    </p>
                </div>

                {/* Progress Section */}
                {/* Shadcn Progress Bar (completion meter) */}
                    <div className="w-full px-2">
                        <Progress
                            value={Math.round((currentStep / (steps.length - 1)) * 100)}
                            className="h-2"
                        />
                        <p className="text-xs text-gray-500 mt-1 text-right">
                            {Math.round((currentStep / (steps.length - 1)) * 100)}% Complete
                        </p>
                    </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* Left Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="bg-white p-4 rounded-xl shadow-md">
                            <div className="text-center mb-4">
                                <div className="w-24 h-24 rounded-full bg-orange-100 flex items-center justify-center mx-auto mb-2">
                                    <span className="text-2xl">👤</span>
                                </div>
                                <h3 className="font-bold">
                                    {formData.personal.firstName} {formData.personal.lastName}
                                </h3>
                                <p className="text-sm text-gray-600">Student</p>
                            </div>

                            <div className="mb-4">
                                <h4 className="text-sm font-medium mb-1">COMPLETION STATUS</h4>
                                <div className="w-full bg-gray-200 rounded-full h-2.5">
                                    <div
                                        className="bg-green-600 h-2.5 rounded-full"
                                        style={{ width: `${(currentStep / 3) * 100}%` }}
                                    ></div>
                                </div>
                                <p className="text-xs text-gray-500 mt-1">{Math.round((currentStep / 3) * 100)}%</p>
                            </div>

                            {steps.map((step, index) => (
                                <div key={step.id} className="flex items-center mb-2">
                                    <span
                                        className={`w-4 h-4 rounded-full mr-2 ${index < currentStep
                                            ? "bg-green-600"
                                            : index === currentStep
                                                ? "bg-green-500"
                                                : "bg-gray-300"
                                            }`}
                                    ></span>
                                    <span className={index <= currentStep ? "font-medium" : ""}>{step.title}</span>
                                    {index < currentStep && (
                                        <span className="ml-1 text-xs text-green-600">Completed</span>
                                    )}
                                    {index === currentStep && (
                                        <span className="ml-1 text-xs text-green-600">In Progress</span>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="lg:col-span-3 bg-white p-6 rounded-xl shadow-md">
                        {renderStepContent()}

                        {/* Navigation Buttons */}
                        <div className="flex justify-between mt-8">
                            {/* Left side: Save as Draft (always visible) + Back (if applicable) */}
                            <div className="flex gap-3">
                                {currentStep > 0 && (
                                    <button
                                        type="button"
                                        onClick={handleBack}
                                        className="px-4 py-2 text-sm text-green-600 hover:bg-gray-100 rounded-lg border border-green-600"
                                    >
                                        ← Back
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => { }}
                                    className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 rounded-lg border border-gray-300"
                                >
                                    Save as Draft
                                </button>
                            </div>

                            {/* Right side: Next or Submit */}
                            {currentStep < 3 ? (
                                <button
                                    type="button"
                                    onClick={handleNext}
                                    className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700"
                                >
                                    Next: {steps[currentStep + 1].title} →
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={handleSubmit}
                                    className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700"
                                >
                                    ✓ Submit Profile
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfileCompletePage;