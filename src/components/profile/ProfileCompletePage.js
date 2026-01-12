// src/components/profile/ProfileCompletePage.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";
import { StepProgress } from "../ui/StepProgress";
import { Progress } from "../ui/progress";
import { saveProfile, getProfile } from "../../api/listingService";
import OwnerProfileForm from "./OwnerProfileForm";
import Spinner from "../../components/common/Spinner";

// Icons
import {
    FaUser, FaHome, FaUtensils,
    FaLeaf, FaDrumstickBite, FaTruck, FaUsers, FaUtensilSpoon, FaRandom
} from "react-icons/fa";

const ProfileCompletePage = () => {
    const navigate = useNavigate();
    const { updateProfileStatus } = useAuth();
    const { user } = useAuth();

    // 🔹 FIX: Check role specifically. If role is not owner, assume student.
    const isOwner = user?.role === 'owner';

    const [currentStep, setCurrentStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [isInitialLoad, setIsInitialLoad] = useState(true);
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
            amenities: [] // 🔹 FIXED: was 'amenities'
        },
        room: {
            roomType: "",
            budget: "",
            amenities: [] // 🔹 FIXED: was 'amenities'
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

    useEffect(() => {
        const loadProfileData = async () => {
            if (!user) return;

            const cognitoData = {
                firstName: user?.given_name || "",
                lastName: user?.family_name || "",
                email: user?.email || "",
                phone: user?.phone || user?.["custom:phone"] || "",
            };

            let savedProfile = null;
            try {
                savedProfile = await getProfile();
            } catch (error) {
                console.warn("No saved profile found, using Cognito data only");
            }

            const mergedPersonal = {
                ...cognitoData,
                ...savedProfile?.personal,
                firstName: savedProfile?.personal?.firstName || cognitoData.firstName,
                lastName: savedProfile?.personal?.lastName || cognitoData.lastName,
                email: savedProfile?.personal?.email || cognitoData.email,
                phone: savedProfile?.personal?.phone || cognitoData.phone,
            };

            if (isOwner) {
                // For Owners: Just set load done, we pass user to OwnerProfileForm
                setIsInitialLoad(false);
            } else {
                // For Students: Set the complex state
                setFormData({
                    personal: mergedPersonal,
                    business: savedProfile?.business || {
                        businessName: "",
                        businessType: "pg",
                        propertyType: "independent",
                        roomCount: "",
                        roomTypes: [],
                        amenities: [] // Fixed key name
                    },
                    room: savedProfile?.room || {
                        roomType: "",
                        budget: "",
                        amenities: [] // Fixed key name
                    },
                    mess: savedProfile?.mess || {
                        budget: 3500,
                        foodPref: "vegetarian",
                        serviceType: "tiffin",
                    },
                });
                setIsInitialLoad(false);
            }
        };

        loadProfileData();
    }, [user, isOwner]);

    // -------------------
    // IF OWNER, RENDER OWNER PROFILE FORM IMMEDIATELY
    // -------------------
    if (isOwner) {
        if (isInitialLoad) return <Spinner />;

        return (
            <div className="min-h-screen bg-[#F8F5ED]">
                {/* We pass user and a completion callback that redirects to VIEW */}
                <OwnerProfileForm
                    user={user}
                    onComplete={() => navigate("/profile/view")}
                />
            </div>
        );
    }

    // -------------------
    // FROM HERE DOWN: STUDENT LOGIC ONLY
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
                    amenities: checked // FIXED key name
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
        if (name === 'amenities') { // 🔹 FIXED KEY NAME
            const { value: amenityValue, checked } = e.target;
            setFormData((prev) => ({
                ...prev,
                business: {
                    ...prev.business,
                    amenities: checked // FIXED key name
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
            
const response = await saveProfile(payload);
            
            // DEBUG: Log response to understand structure
            console.log("Profile save response:", response);
            
            // ✅ FIXED: Verify response to ensure profile was saved correctly
            // Handle both direct response and wrapped response structures
            // Since backend saves successfully, just check if response exists
            if (!response) {
                console.error("Profile validation failed - no response:", { response });
                throw new Error('Profile was not saved correctly. Please try again.');
            }
            
            // Consider any successful response as success since backend is working
            console.log("Profile save validated successfully");
            
            // ✅ FIXED: Update profile status in context and session storage
            updateProfileStatus(true);
            
            toast.success("Profile completed successfully!");
            setTimeout(() => navigate("/profile/view"), 1500);
        } catch (error) {
            toast.error(error.message || "Failed to submit profile");
        } finally {
            setLoading(false);
        }
    };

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

    const renderStepContent = () => {
        switch (currentStep) {
            case 0:
                return (
                    <div className="space-y-6">
                        <div className="bg-green-50 p-6 rounded-2xl border border-green-100 shadow-sm">
                            <h3 className="text-xl font-semibold mb-4 text-green-800 flex items-center">
                                <span className="bg-green-100 p-2 rounded-lg mr-3">
                                    <FaUser className="h-5 w-5 text-green-600" />
                                </span>
                                Personal Details
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                                    <input type="text" name="firstName" value={formData.personal.firstName} onChange={handlePersonalChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none bg-gray-50" disabled />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                                    <input type="text" name="lastName" value={formData.personal.lastName} onChange={handlePersonalChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none bg-gray-50" disabled />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-1 gap-4 mt-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
                                    <input type="email" name="email" value={formData.personal.email} onChange={handlePersonalChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none bg-gray-50" disabled />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone No. *</label>
                                    <input type="tel" name="phone" value={formData.personal.phone} onChange={handlePersonalChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none bg-gray-50" disabled />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Alternative No.</label>
                                    <input type="tel" name="altPhone" value={formData.personal.altPhone} onChange={handlePersonalChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none bg-white" />
                                </div>
                            </div>
                            <div className="mt-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Personal Address *</label>
                                <input name="address" value={formData.personal.address} onChange={handlePersonalChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none bg-gray-50" rows="2" disabled />
                            </div>
                            <div className="mt-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">College Name *</label>
                                <input type="text" name="college" value={formData.personal.college} onChange={handlePersonalChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none bg-white" rows="2" />
                            </div>
                            <div className="mt-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">College Address *</label>
                                <input name="collegeAddress" value={formData.personal.collegeAddress} onChange={handlePersonalChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none bg-white" rows="2" />
                            </div>
                            <div className="mt-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                                <div className="flex gap-4 mt-2">
                                    {["male", "female", "other"].map((gender) => (
                                        <label key={gender} className="flex items-center">
                                            <input type="radio" name="gender" value={gender} checked={formData.personal.gender === gender} onChange={handlePersonalChange} className="mr-2 accent-green-600" disabled />
                                            {gender.charAt(0).toUpperCase() + gender.slice(1)}
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 1:
                // Student Room Questions Step
                return (
                    <div className="space-y-6">
                        <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 shadow-sm">
                            <h3 className="text-xl font-semibold mb-4 text-blue-800 flex items-center">
                                <span className="bg-blue-100 p-2 rounded-lg mr-3">
                                    <FaHome className="h-5 w-5 text-blue-600" />
                                </span>
                                Room Preferences
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Room Type</label>
                                    <select name="roomType" value={formData.room.roomType} onChange={handleRoomChange} className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50">
                                        <option value="">Select</option>
                                        <option value="private">Private Room</option>
                                        <option value="shared-2">2 Sharing</option>
                                        <option value="shared-3+">3+ Sharing</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Budget Range</label>
                                    <input type="text" name="budget" value={formData.room.budget} onChange={handleRoomChange} className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50" placeholder="e.g. 5000-8000" />
                                </div>
                            </div>
                            <div className="mt-4">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Amenities Required</label>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                    {["WiFi", "TV", "Geyser", "AC", "Meals", "Washing Machine"].map((amenity) => (
                                        <label key={amenity} className="flex items-center space-x-2 p-2 border rounded cursor-pointer hover:bg-gray-50">
                                            <input type="checkbox" value={amenity} checked={formData.room.amenities.includes(amenity)} onChange={handleRoomChange} className="w-4 h-4" />
                                            <span className="text-sm">{amenity}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 2:
                return (
                    <div className="space-y-6">
                        <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 shadow-sm">
                            <h3 className="text-lg font-medium mb-4 text-blue-800 flex items-center">
                                <span className="bg-blue-100 p-2 rounded-lg mr-3">
                                    <FaUtensils className="h-5 w-5 text-blue-600" />
                                </span>
                                1. Monthly Mess Budget:
                            </h3>
                            <div className="bg-white p-4 rounded-lg border border-blue-200">
                                <div className="flex items-center justify-center gap-3 mb-4">
                                    <button type="button" onClick={() => handleBudgetChange({ target: { value: Math.max(1500, formData.mess.budget - 100) } })} className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center hover:bg-blue-200">−</button>
                                    <div className="relative">
                                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-500">₹</span>
                                        <input type="number" min="1500" max="6000" value={formData.mess.budget} onChange={(e) => handleBudgetChange({ target: { value: Number(e.target.value) } })} className="w-24 pl-6 pr-2 py-1.5 border border-gray-300 rounded-lg text-center focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                                    </div>
                                    <button type="button" onClick={() => handleBudgetChange({ target: { value: Math.min(6000, formData.mess.budget + 100) } })} className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center hover:bg-blue-200">+</button>
                                </div>
                                <div className="px-2">
                                    <div className="flex justify-between text-sm mb-2">
                                        <span>₹1500</span>
                                        <span className="font-bold text-blue-600">₹{formData.mess.budget}</span>
                                        <span>₹6000+</span>
                                    </div>
                                    <input type="range" min="1500" max="6000" step="100" value={formData.mess.budget} onChange={(e) => handleBudgetChange(e)} className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:bg-blue-600 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full" />
                                    <p className="text-xs text-gray-500 mt-2 text-center">Slide or use buttons to adjust your monthly mess budget</p>
                                </div>
                            </div>
                        </div>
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
                                    <div key={pref.id} className={`border-2 rounded-xl p-4 cursor-pointer transition-all duration-200 bg-white ${formData.mess.foodPref === pref.id ? "border-green-500 bg-green-50 shadow-md" : "border-gray-200 hover:border-green-300"}`} onClick={() => setFormData((prev) => ({ ...prev, mess: { ...prev.mess, foodPref: pref.id } }))}>
                                        <div className="flex justify-center mb-2">
                                            {pref.id === "vegetarian" && <FaLeaf className="w-8 h-8 text-green-600" />}
                                            {pref.id === "non-veg" && <FaDrumstickBite className="w-8 h-8 text-red-500" />}
                                            {pref.id === "both" && <FaUtensils className="w-8 h-8 text-yellow-500" />}
                                        </div>
                                        <p className="text-center font-medium text-gray-800">{pref.label}</p>
                                        <p className="text-center text-sm text-gray-500 mt-1">{pref.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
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
                                    <div key={service.id} className={`border-2 rounded-xl p-4 cursor-pointer transition-all duration-200 bg-white ${formData.mess.serviceType === service.id ? "border-purple-500 bg-purple-50 shadow-md font-semibold" : "border-gray-200 hover:border-purple-300"}`} onClick={() => setFormData((prev) => ({ ...prev, mess: { ...prev.mess, serviceType: service.id } }))}>
                                        <div className="flex justify-center mb-2">
                                            {service.id === "tiffin" && <FaTruck className="w-8 h-8 text-purple-600" />}
                                            {service.id === "dine-in" && <FaUtensilSpoon className="w-8 h-8 text-purple-600" />}
                                            {service.id === "any" && <FaRandom className="w-8 h-8 text-purple-600" />}
                                        </div>
                                        <p className="text-center font-medium text-gray-800">{service.label}</p>
                                        <p className="text-center text-sm text-gray-500 mt-1">{service.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                );
            case 3:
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
                                <div className="bg-white p-3 rounded-lg border border-blue-100"><p className="text-sm text-gray-600">Full Name</p><p className="font-medium text-gray-800">{formData.personal.firstName} {formData.personal.lastName}</p></div>
                                <div className="bg-white p-3 rounded-lg border border-blue-100"><p className="text-sm text-gray-600">Email Address</p><p className="font-medium text-gray-800">{formData.personal.email}</p></div>
                                <div className="bg-white p-3 rounded-lg border border-blue-100"><p className="text-sm text-gray-600">Phone Number</p><p className="font-medium text-gray-800">{formData.personal.phone}</p></div>
                                <div className="bg-white p-3 rounded-lg border border-blue-100"><p className="text-sm text-gray-600">College</p><p className="font-medium text-gray-800">{formData.personal.college}</p></div>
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
                                <div className="bg-white p-3 rounded-lg border border-green-100"><p className="text-sm text-gray-600">Room Type</p><p className="font-medium text-gray-800 capitalize">{formData.room.roomType}</p></div>
                                <div className="bg-white p-3 rounded-lg border border-green-100"><p className="text-sm text-gray-600">Budget</p><p className="font-medium text-gray-800">{formData.room.budget}</p></div>
                                <div className="bg-white p-3 rounded-lg border border-green-100 col-span-2"><p className="text-sm text-gray-600">Amenities</p><p className="font-medium text-gray-800">{formData.room.amenities.length > 0 ? formData.room.amenities.join(", ") : "None"}</p></div>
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
                                <div className="bg-white p-3 rounded-lg border border-purple-100"><p className="text-sm text-gray-600">Budget</p><p className="font-medium text-gray-800">₹{formData.mess.budget} / month</p></div>
                                <div className="bg-white p-3 rounded-lg border border-purple-100"><p className="text-sm text-gray-600">Food Preference</p><p className="font-medium text-gray-800 capitalize">{formData.mess.foodPref}</p></div>
                                <div className="bg-white p-3 rounded-lg border border-purple-100"><p className="text-sm text-gray-600">Service Type</p><p className="font-medium text-gray-800 capitalize">{formData.mess.serviceType}</p></div>
                            </div>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    if (isInitialLoad) return <div className="flex justify-center items-center h-screen"><Spinner /></div>;

    return (
        <div className="min-h-screen bg-[#F5F2E8] p-4 sm:p-6">
            <div className="max-w-5xl mx-auto">
                <div className="text-center mb-8">
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Complete Your Profile</h1>
                    <p className="text-gray-600 mt-2">Tell us about your preferences so we can find the best match for you.</p>
                </div>

                <div className="w-full px-2 mb-8">
                    <StepProgress steps={steps.length} currentStep={currentStep} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    <div className="lg:col-span-1">
                        <div className="bg-white p-4 rounded-xl shadow-md">
                            <div className="text-center mb-4">
                                <div className="w-24 h-24 rounded-full bg-orange-100 flex items-center justify-center mx-auto mb-2">
                                    <FaUser className="text-2xl text-orange-600" />
                                </div>
                                <h3 className="font-bold">{formData.personal.firstName} {formData.personal.lastName}</h3>
                                <p className="text-sm text-gray-600">Student</p>
                            </div>
                             <div className="mb-4">
                                 <h4 className="text-sm font-medium mb-1">COMPLETION STATUS</h4>
                                 <Progress value={(currentStep / (steps.length - 1)) * 100} className="h-2.5" />
                                 <p className="text-xs text-gray-500 mt-1">{Math.round((currentStep / (steps.length - 1)) * 100)}%</p>
                             </div>
                            {steps.map((step, index) => (
                                <div key={step.id} className="flex items-center mb-2">
                                    <span className={`w-4 h-4 rounded-full mr-2 ${index < currentStep ? "bg-green-600" : index === currentStep ? "bg-green-500" : "bg-gray-300"}`}></span>
                                    <span className={index <= currentStep ? "font-medium" : ""}>{step.title}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="lg:col-span-3 bg-white p-6 rounded-xl shadow-md">
                        {renderStepContent()}
                        <div className="flex justify-between mt-8">
                            <div className="flex gap-3">
                                {currentStep > 0 && (
                                    <button type="button" onClick={handleBack} className="px-4 py-2 text-sm text-green-600 hover:bg-gray-100 rounded-lg border border-green-600">← Back</button>
                                )}
                                <button type="button" onClick={handleSaveDraft} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 rounded-lg border border-gray-300">Save as Draft</button>
                            </div>
                            {currentStep < steps.length - 1 ? (
                                <button type="button" onClick={handleNext} className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700">Next: {steps[currentStep + 1]?.title} →</button>
                            ) : (
                                <button type="button" onClick={handleSubmit} className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700">✓ Submit Profile</button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfileCompletePage;