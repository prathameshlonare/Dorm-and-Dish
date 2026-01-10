import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";
import { StepProgress } from "../ui/StepProgress";
import { saveProfile, getProfile } from "../../api/listingService";
import OwnerProfileForm from "../../components/profile/OwnerProfileForm";
// 🔹 NEW: Import React Icons
import {
    FaUser, FaHome, FaUtensils, FaCheck, FaPhone, FaUniversity,
    FaMapMarkerAlt, FaVenusMars, FaBed, FaRupeeSign, FaWifi,
    FaSnowflake, FaBath, FaBook, FaTshirt, FaCar, FaLeaf, FaDrumstickBite, FaTruck, FaUsers, FaUtensilSpoon, FaRandom
} from "react-icons/fa";

const ProfileCompletePage = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const isOwner = user?.groups?.includes('owner');
    const [currentStep, setCurrentStep] = useState(0);
    const [loading, setLoading] = useState(false);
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
            collegeAddress: "",
        },
        business: {
            businessName: "",
            businessType: "pg",
            propertyType: "independent",
            roomCount: "",
            roomTypes: [],
            amenities: []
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

    const steps = isOwner ? [
        { id: "personal", title: "Personal Details" },
        { id: "business", title: "Business Details" },
        { id: "review", title: "Review" },
    ] : [
        { id: "personal", title: "Personal Details" },
        { id: "room", title: "Room Questions" },
        { id: "mess", title: "Mess Questions" },
        { id: "review", title: "Review" },
    ];

    // -------------------
    // DYNAMIC PRE-FILL FROM AUTH
    // -------------------
    useEffect(() => {
        const loadProfileData = async () => {
            // 1. Cognito data (always available)
            const cognitoData = {
                firstName: user?.given_name || "",
                lastName: user?.family_name || "",
                email: user?.email || "",
                phone: user?.phone || user?.["custom:phone"] || "",
            };

            // 2. Try to load saved profile (from backend)
            let savedProfile = null;
            try {
                savedProfile = await getProfile(); // Returns { personal, business, room, mess }
            } catch (error) {
                console.warn("No saved profile found, using Cognito data only");
            }

            // 3. Merge: Saved data overrides Cognito
            const mergedPersonal = {
                ...cognitoData,
                ...savedProfile?.personal,
                // Ensure critical fields never blank
                firstName: savedProfile?.personal?.firstName || cognitoData.firstName,
                lastName: savedProfile?.personal?.lastName || cognitoData.lastName,
                email: savedProfile?.personal?.email || cognitoData.email,
                phone: savedProfile?.personal?.phone || cognitoData.phone,
            };

            if (isOwner) {
                // Load owner data structure
                setFormData({
                    personal: mergedPersonal,
                    business: savedProfile?.business || {
                        businessName: "",
                        businessType: "pg",
                        propertyType: "independent",
                        roomCount: "",
                        roomTypes: [],
                        amenities: []
                    },
                    room: savedProfile?.room || {
                        roomType: "",
                        budget: "",
                        amenities: [],
                    },
                    mess: savedProfile?.mess || {
                        budget: 3500,
                        foodPref: "vegetarian",
                        serviceType: "tiffin",
                    },
                });
            } else {
                // Load student data structure
                setFormData({
                    personal: mergedPersonal,
                    room: savedProfile?.room || {
                        roomType: "",
                        budget: "",
                        amenities: [],
                    },
                    mess: savedProfile?.mess || {
                        budget: 3500,
                        foodPref: "vegetarian",
                        serviceType: "tiffin",
                    },
                });
            }
        };
        if (user) {
            loadProfileData();
        }
    }, [user]);

    // -------------------
    // HANDLE STEP NAVIGATION
    // -------------------
    const handleNext = () => {
        if (currentStep === 0 && !validatePersonal()) return;
        if (isOwner) {
            if (currentStep === 1 && !validateBusiness()) return;
        } else {
            if (currentStep === 1 && !validateRoom()) return;
            if (currentStep === 2 && !validateMess()) return;
        }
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

    const validateBusiness = () => {
        if (!formData.business.businessName.trim()) {
            toast.error("Business name is required");
            return false;
        }
        if (!formData.business.roomCount.trim()) {
            toast.error("Room count is required");
            return false;
        }
        if (formData.business.roomTypes.length === 0) {
            toast.error("Please select at least one room type");
            return false;
        }
        if (formData.business.amenities.length === 0) {
            toast.error("Please select at least one amenity");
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

    const handleBusinessChange = (e) => {
        const { name, value } = e.target;
        if (name === 'amenities') {
            const { value: amenityValue, checked } = e.target;
            setFormData((prev) => ({
                ...prev,
                business: {
                    ...prev.business,
                    amenities: checked
                        ? [...prev.business.amenities, amenityValue]
                        : prev.business.amenities.filter((item) => item !== amenityValue),
                },
            }));
        } else if (name === 'roomTypes') {
            const { value: roomType, checked } = e.target;
            setFormData((prev) => ({
                ...prev,
                business: {
                    ...prev.business,
                    roomTypes: checked
                        ? [...prev.business.roomTypes, roomType]
                        : prev.business.roomTypes.filter((item) => item !== roomType),
                },
            }));
        } else {
            setFormData((prev) => ({
                ...prev,
                business: { ...prev.business, [name]: value },
            }));
        }
    };

    const handleBudgetChange = (e) => {
        setFormData((prev) => ({
            ...prev,
            mess: { ...prev.mess, budget: Number(e.target.value) },
        }));
    };

    // -------------------
    // NEW: SUBMIT HANDLER (using listingService)
    // -------------------
    const handleSubmit = async () => {
        try {
            setLoading(true);
            const payload = {
                profileType: "completed",
                personal: formData.personal,
                business: isOwner ? formData.business : undefined,
                room: formData.room,
                mess: formData.mess,
            };
            await saveProfile(payload);
            toast.success("Profile completed successfully!");
            setTimeout(() => navigate("/profile/view"), 1500);
        } catch (error) {
            toast.error(error.message || "Failed to submit profile");
        } finally {
            setLoading(false);
        }
    };

    // -------------------
    // NEW: SAVE AS DRAFT HANDLER
    // -------------------
    const handleSaveDraft = async () => {
        try {
            setLoading(true);
            const payload = {
                profileType: "draft",
                personal: formData.personal,
                business: isOwner ? formData.business : undefined,
                room: formData.room,
                mess: formData.mess,
            };
            await saveProfile(payload);
            toast.success("Profile saved as draft!");
        } catch (error) {
            toast.error(error.message || "Failed to save draft");
        } finally {
            setLoading(false);
        }
    };

    // -------------------
    // RENDER STEP CONTENT (UNCHANGED — only icons added where needed)
    // -------------------
    const renderStepContent = () => {
        switch (currentStep) {
            case 0: // Personal Details
                return (
                    <div className="space-y-6">
                        {/* Personal Details Section - styled like Room Preferences */}
                        <div className="bg-green-50 p-6 rounded-2xl border border-green-100 shadow-sm">
                            <h3 className="text-xl font-semibold mb-4 text-green-800 flex items-center">
                                <span className="bg-green-100 p-2 rounded-lg mr-3">
                                    <FaUser className="h-5 w-5 text-green-600" />
                                </span>
                                Personal Details
                            </h3>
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
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none bg-gray-50"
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
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none bg-gray-50"
                                        disabled
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-1 gap-4 mt-4">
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
                                        disabled
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        Contact support to change email
                                    </p>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Phone No. *
                                    </label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.personal.phone}
                                        onChange={handlePersonalChange}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none bg-gray-50"
                                        disabled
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
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none bg-white"
                                    />
                                </div>
                            </div>
                            <div className="mt-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Personal Address *
                                </label>
                                <input
                                    name="address"
                                    value={formData.personal.address}
                                    onChange={handlePersonalChange}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none bg-gray-50"
                                    rows="2"
                                    disabled
                                />
                            </div>
                            <div className="mt-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    College Name *
                                </label>
                                <input
                                    type="text"
                                    name="college"
                                    value={formData.personal.college}
                                    onChange={handlePersonalChange}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none bg-white"
                                    rows="2"
                                />
                            </div>
                            <div className="mt-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    College Address *
                                </label>
                                <input
                                    name="collegeAddress"
                                    value={formData.personal.collegeAddress}
                                    onChange={handlePersonalChange}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none bg-white"
                                    rows="2"
                                />
                            </div>
                            <div className="mt-4">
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
                                                disabled
                                            />
                                            {gender.charAt(0).toUpperCase() + gender.slice(1)}
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 1: // Business Details (for owners)
                return (
                    <div className="space-y-6">
                        {/* Business Information */}
                        <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 shadow-sm">
                            <h3 className="text-xl font-semibold mb-4 text-blue-800 flex items-center">
                                <span className="bg-blue-100 p-2 rounded-lg mr-3">
                                    <FaHome className="h-5 w-5 text-blue-600" />
                                </span>
                                Business Information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Business Name *
                                    </label>
                                    <input
                                        type="text"
                                        name="businessName"
                                        value={formData.business.businessName}
                                        onChange={handleBusinessChange}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-gray-50"
                                        placeholder="Enter your business name"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Business Type *
                                    </label>
                                    <select
                                        name="businessType"
                                        value={formData.business.businessType}
                                        onChange={handleBusinessChange}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-gray-50"
                                    >
                                        <option value="pg">Paying Guest (PG)</option>
                                        <option value="hostel">Hostel</option>
                                        <option value="independent">Independent Property</option>
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Property Type *
                                    </label>
                                    <select
                                        name="propertyType"
                                        value={formData.business.propertyType}
                                        onChange={handleBusinessChange}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-gray-50"
                                    >
                                        <option value="independent">Independent House/Apartment</option>
                                        <option value="building">Entire Building</option>
                                        <option value="complex">Commercial Complex</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Number of Rooms *
                                    </label>
                                    <input
                                        type="number"
                                        name="roomCount"
                                        value={formData.business.roomCount}
                                        onChange={handleBusinessChange}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-gray-50"
                                        placeholder="Total number of rooms available"
                                        min="1"
                                    />
                                </div>
                            </div>

                            {/* Room Types Offered */}
                            <div className="bg-white p-6 rounded-xl border border-blue-100 shadow-sm mt-6">
                                <h3 className="text-lg font-medium mb-4 text-blue-800">
                                    Room Types You Offer *
                                </h3>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                    {["1RK", "1BHK", "2BHK", "3BHK", "Single Room", "Double Sharing"].map((type) => (
                                        <label key={type} className="flex items-center space-x-2 p-3 border rounded-lg cursor-pointer hover:bg-blue-50 border-gray-200">
                                            <input
                                                type="checkbox"
                                                name="roomTypes"
                                                value={type}
                                                checked={formData.business.roomTypes.includes(type)}
                                                onChange={handleBusinessChange}
                                                className="w-4 h-4 text-blue-600"
                                            />
                                            <span className="text-sm font-medium">{type}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 2: // Mess Questions
                return (
                    <div className="space-y-6">
                        {/* Section 1: Monthly Mess Budget - Using Blue */}
                        <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 shadow-sm">
                            <h3 className="text-lg font-medium mb-4 text-blue-800 flex items-center">
                                <span className="bg-blue-100 p-2 rounded-lg mr-3">
                                    <FaUtensils className="h-5 w-5 text-blue-600" />
                                </span>
                                1. Monthly Mess Budget:
                            </h3>
                            <div className="bg-white p-4 rounded-lg border border-blue-200">
                                {/* Amount Input + Controls */}
                                <div className="flex items-center justify-center gap-3 mb-4">
                                    <button
                                        type="button"
                                        onClick={() => handleBudgetChange({ target: { value: Math.max(1500, formData.mess.budget - 100) } })}
                                        className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center hover:bg-blue-200 transition"
                                    >
                                        −
                                    </button>
                                    <div className="relative">
                                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-500">₹</span>
                                        <input
                                            type="number"
                                            min="1500"
                                            max="6000"
                                            value={formData.mess.budget}
                                            onChange={(e) => handleBudgetChange({ target: { value: Number(e.target.value) } })}
                                            className="w-24 pl-6 pr-2 py-1.5 border border-gray-300 rounded-lg text-center focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleBudgetChange({ target: { value: Math.min(6000, formData.mess.budget + 100) } })}
                                        className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center hover:bg-blue-200 transition"
                                    >
                                        +
                                    </button>
                                </div>
                                {/* Slider */}
                                <div className="px-2">
                                    <div className="flex justify-between text-sm mb-2">
                                        <span>₹1500</span>
                                        <span className="font-bold text-blue-600">₹{formData.mess.budget}</span>
                                        <span>₹6000+</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="1500"
                                        max="6000"
                                        step="100"
                                        value={formData.mess.budget}
                                        // FIXED: Explicitly pass the event object
                                        onChange={(e) => handleBudgetChange(e)}
                                        className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:bg-blue-600 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full"
                                    />
                                    <p className="text-xs text-gray-500 mt-2 text-center">
                                        Slide or use buttons to adjust your monthly mess budget
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Section 2: Food Preference - Using Green */}
                        <div className="bg-green-50 p-6 rounded-xl border border-green-100 shadow-sm">
                            <h3 className="text-lg font-medium mb-4 text-green-800 flex items-center">
                                <span className="bg-green-100 p-2 rounded-lg mr-3">
                                    {formData.mess.foodPref === "vegetarian" ? <FaLeaf className="h-5 w-5 text-green-600" /> : formData.mess.foodPref === "non-veg" ? <FaDrumstickBite className="h-5 w-5 text-red-600" /> : <FaUtensils className="h-5 w-5 text-yellow-600" />}
                                </span>
                                2. Food Preference:
                            </h3>
                            <div className="grid grid-cols-3 gap-4">
                                {[
                                    { id: "vegetarian", label: "Vegetarian", desc: "Pure Veg Meals" },
                                    { id: "non-veg", label: "Non-Veg", desc: "Includes Meat" },
                                    { id: "both", label: "Both", desc: "Flexible Options" },
                                ].map((pref) => (
                                    <div
                                        key={pref.id}
                                        className={`border-2 rounded-xl p-4 cursor-pointer transition-all duration-200 bg-white ${formData.mess.foodPref === pref.id
                                            ? "border-green-500 bg-green-50 shadow-md"
                                            : "border-gray-200 hover:border-green-300"
                                            }`}
                                        onClick={() =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                mess: { ...prev.mess, foodPref: pref.id },
                                            }))
                                        }
                                    >
                                        <div className="flex justify-center mb-2">
                                            {pref.id === "vegetarian" && <FaLeaf className="w-8 h-8 text-green-600" />}
                                            {pref.id === "non-veg" && <FaDrumstickBite className="w-8 h-8 text-red-500" />}
                                            {pref.id === "both" && <FaUtensils className="w-8 h-8 text-yellow-500" />}
                                        </div>
                                        <p className="text-center font-medium text-gray-800">
                                            {pref.label}
                                        </p>
                                        <p className="text-center text-sm text-gray-500 mt-1">
                                            {pref.desc}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Section 3: Service Type - Using Purple */}
                        <div className="bg-purple-50 p-6 rounded-xl border border-purple-100 shadow-sm">
                            <h3 className="text-lg font-medium mb-4 text-purple-800 flex items-center">
                                <span className="bg-purple-100 p-2 rounded-lg mr-3">
                                    <FaTruck className="h-5 w-5 text-purple-600" />
                                </span>
                                3. Service Type:
                            </h3>
                            <div className="grid grid-cols-3 gap-4">
                                {[
                                    { id: "tiffin", label: "Tiffin Delivery", desc: "Delivered to Room" },
                                    { id: "dine-in", label: "Dine-in", desc: "Eat at Mess" },
                                    { id: "any", label: "Any", desc: "No Preference" },
                                ].map((service) => (
                                    <div
                                        key={service.id}
                                        className={`border-2 rounded-xl p-4 cursor-pointer transition-all duration-200 bg-white ${formData.mess.serviceType === service.id
                                            ? "border-purple-500 bg-purple-50 shadow-md font-semibold"
                                            : "border-gray-200 hover:border-purple-300"
                                            }`}
                                        onClick={() =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                mess: { ...prev.mess, serviceType: service.id },
                                            }))
                                        }
                                    >
                                        <div className="flex justify-center mb-2">
                                            {service.id === "tiffin" && <FaTruck className="w-8 h-8 text-purple-600" />}
                                            {service.id === "dine-in" && <FaUtensilSpoon className="w-8 h-8 text-purple-600" />}
                                            {service.id === "any" && <FaRandom className="w-8 h-8 text-purple-600" />}
                                        </div>
                                        <p className="text-center font-medium text-gray-800">
                                            {service.label}
                                        </p>
                                        <p className="text-center text-sm text-gray-500 mt-1">
                                            {service.desc}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                );
            case 3: // Review
                return (
                    <div className="space-y-6">
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-2xl border border-blue-100 shadow-sm">
                            <h3 className="text-xl font-semibold mb-4 text-blue-800 flex items-center">
                                <span className="bg-blue-100 p-2 rounded-lg mr-3">
                                    <FaUser className="h-5 w-5 text-blue-600" />
                                </span>
                                Personal Details
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-white p-3 rounded-lg border border-blue-100">
                                    <p className="text-sm text-gray-600">Full Name</p>
                                    <p className="font-medium text-gray-800">
                                        {formData.personal.firstName} {formData.personal.lastName}
                                    </p>
                                </div>
                                <div className="bg-white p-3 rounded-lg border border-blue-100">
                                    <p className="text-sm text-gray-600">Email Address</p>
                                    <p className="font-medium text-gray-800">{formData.personal.email}</p>
                                </div>
                                <div className="bg-white p-3 rounded-lg border border-blue-100">
                                    <p className="text-sm text-gray-600">Phone Number</p>
                                    <p className="font-medium text-gray-800">{formData.personal.phone}</p>
                                </div>
                                <div className="bg-white p-3 rounded-lg border border-blue-100">
                                    <p className="text-sm text-gray-600">College</p>
                                    <p className="font-medium text-gray-800">{formData.personal.college}</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-2xl border border-green-100 shadow-sm">
                            <h3 className="text-xl font-semibold mb-4 text-green-800 flex items-center">
                                <span className="bg-green-100 p-2 rounded-lg mr-3">
                                    <FaHome className="h-5 w-5 text-green-600" />
                                </span>
                                Room Preferences
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-white p-3 rounded-lg border border-green-100">
                                    <p className="text-sm text-gray-600">Room Type</p>
                                    <p className="font-medium text-gray-800">
                                        {formData.room.roomType === "private" && "Private Room"}
                                        {formData.room.roomType === "shared-2" && "Shared (2)"}
                                        {formData.room.roomType === "shared-3+" && "Shared (3+)"}
                                    </p>
                                </div>
                                <div className="bg-white p-3 rounded-lg border border-green-100">
                                    <p className="text-sm text-gray-600">Budget</p>
                                    <p className="font-medium text-gray-800">{formData.room.budget}</p>
                                </div>
                                <div className="bg-white p-3 rounded-lg border border-green-100 col-span-2">
                                    <p className="text-sm text-gray-600">Amenities</p>
                                    <p className="font-medium text-gray-800">
                                        {formData.room.amenities.length > 0
                                            ? formData.room.amenities.join(", ")
                                            : "None"}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-2xl border border-purple-100 shadow-sm">
                            <h3 className="text-xl font-semibold mb-4 text-purple-800 flex items-center">
                                <span className="bg-purple-100 p-2 rounded-lg mr-3">
                                    <FaUtensils className="h-5 w-5 text-purple-600" />
                                </span>
                                Mess Preferences
                            </h3>
                            <div className="grid grid-cols-3 gap-4">
                                <div className="bg-white p-3 rounded-lg border border-purple-100">
                                    <p className="text-sm text-gray-600">Budget</p>
                                    <p className="font-medium text-gray-800">₹{formData.mess.budget} / month</p>
                                </div>
                                <div className="bg-white p-3 rounded-lg border border-purple-100">
                                    <p className="text-sm text-gray-600">Food Preference</p>
                                    <p className="font-medium text-gray-800 capitalize">{formData.mess.foodPref}</p>
                                </div>
                                <div className="bg-white p-3 rounded-lg border border-purple-100">
                                    <p className="text-sm text-gray-600">Service Type</p>
                                    <p className="font-medium text-gray-800 capitalize">{formData.mess.serviceType}</p>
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
    if (loading) {
        return (
            <div className="min-h-screen bg-[#F5F2E8] p-4 sm:p-6 flex justify-center items-center">
                <div className="max-w-6xl w-full bg-white p-8 rounded-xl shadow-lg border border-green-100">
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-[#1a2e25] mb-2">Owner Profile Setup</h1>
                        <p className="text-gray-500">
                            Welcome! Please confirm your details to start listing properties.
                        </p>
                    </div>
                    {/* Owner Form Component */}
                    <OwnerProfileForm
                        user={user}
                        onComplete={() => navigate("/profile/view")}
                    />
                </div>
            </div>
        );
    }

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
                <div className="w-full px-2 mb-8">
                    <StepProgress steps={steps.length} currentStep={currentStep} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* Left Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="bg-white p-4 rounded-xl shadow-md">
                            <div className="text-center mb-4">
                                <div className="w-24 h-24 rounded-full bg-orange-100 flex items-center justify-center mx-auto mb-2">
                                    <FaUser className="text-2xl text-orange-600" />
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
                                        style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }} // Corrected percentage calculation
                                    ></div>
                                </div>
                                <p className="text-xs text-gray-500 mt-1">{Math.round((currentStep / (steps.length - 1)) * 100)}%</p>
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
                                    {index < currentStep && <span className="ml-1 text-xs text-green-600">Completed</span>}
                                    {index === currentStep && <span className="ml-1 text-xs text-green-600">In Progress</span>}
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
                                    onClick={handleSaveDraft} // 🔹 NEW: calls saveProfileDraft
                                    className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 rounded-lg border border-gray-300"
                                >
                                    Save as Draft
                                </button>
                            </div>

                            {/* Right side: Next or Submit */}
                            {currentStep < steps.length - 1 ? ( // Use steps.length - 1 for dynamic length
                                <button
                                    type="button"
                                    onClick={handleNext}
                                    className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700"
                                >
                                    Next: {steps[currentStep + 1]?.title} → {/* Added optional chaining */}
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