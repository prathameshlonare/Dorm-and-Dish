// src/components/profile/StudentProfileForm.js
import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { RadioGroup, RadioGroupItem } from '../ui/RadioGroup';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Progress } from '../ui/progress';
import { useAuth } from "../../context/AuthContext";
import { saveProfile, updateProfile, getProfile } from "../../api/listingService";
import { toast } from "sonner";

const StudentProfileForm = ({ onComplete, user }) => {
    const { updateProfileStatus } = useAuth();
    
    const [hasExistingData, setHasExistingData] = useState(false);
    
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: user?.email || '',
        phone: '',
        alternativePhone: '',
        collegeName: '',
        collegeAddress: '',
        permanentAddress: '',
        gender: 'male',
        academicYear: '',
        course: '',
        emergencyContactName: '',
        emergencyContactPhone: '',
        currentLocation: {
            lat: 0,
            lng: 0
        },
        room: {},
        mess: {}
    });
    
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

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
                if (savedProfile && (savedProfile.profileExists || savedProfile.personal)) {
                    setHasExistingData(true);
                }
            } catch (error) {
                console.warn("No saved profile found");
            }

            const mergedData = {
                firstName: savedProfile?.personal?.firstName || cognitoData.firstName || "",
                lastName: savedProfile?.personal?.lastName || cognitoData.lastName || "",
                email: savedProfile?.personal?.email || cognitoData.email || "",
                phone: savedProfile?.personal?.phone || cognitoData.phone || "",
                alternativePhone: savedProfile?.personal?.alternativePhone || "",
                collegeName: savedProfile?.personal?.collegeName || "",
                collegeAddress: savedProfile?.personal?.collegeAddress || "",
                permanentAddress: savedProfile?.personal?.permanentAddress || "",
                gender: savedProfile?.personal?.gender || "male",
                academicYear: savedProfile?.personal?.academicYear || "",
                course: savedProfile?.personal?.course || "",
                emergencyContactName: savedProfile?.personal?.emergencyContactName || "",
                emergencyContactPhone: savedProfile?.personal?.emergencyContactPhone || "",
                room: savedProfile?.room || {},
                mess: savedProfile?.mess || {},
            };

            setFormData(mergedData);
        };

        if (user) {
            loadProfileData();
        }
    }, [user]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleLocationChange = () => {
        setFormData(prev => ({
            ...prev,
            currentLocation: {
                lat: 19.1986,
                lng: 72.8476
            }
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        
        try {
            const payload = {
                profileType: "completed",
                personal: {
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    email: formData.email,
                    phone: formData.phone,
                    alternativePhone: formData.alternativePhone,
                    collegeName: formData.collegeName,
                    collegeAddress: formData.collegeAddress,
                    permanentAddress: formData.permanentAddress,
                    gender: formData.gender,
                    academicYear: formData.academicYear,
                    course: formData.course,
                    emergencyContactName: formData.emergencyContactName,
                    emergencyContactPhone: formData.emergencyContactPhone,
                },
                room: formData.room,
                mess: formData.mess,
            };

            console.log("=== STUDENT PROFILE SUBMISSION ===");
            console.log("Payload being sent to AWS:", JSON.stringify(payload, null, 2));

            const response = hasExistingData ? 
                await updateProfile(payload) : 
                await saveProfile(payload);

            console.log("=== AWS RESPONSE ===");
            console.log("Response from AWS:", response);

            if (!response) {
                throw new Error('Profile was not saved correctly. Please try again.');
            }

            console.log("Setting sessionStorage...");
            sessionStorage.setItem('profileCompleted', 'true');
            console.log("Calling updateProfileStatus(true)...");
            updateProfileStatus(true);
            
            toast.success("Profile completed successfully!");
            setTimeout(() => onComplete && onComplete(), 1500);
        } catch (err) {
            console.error("=== PROFILE SAVE ERROR ===");
            console.error("Error:", err);
            setError(err.message || "Failed to save profile. Please try again.");
            toast.error(err.message || "Failed to save profile");
        } finally {
            setLoading(false);
        }
    };

    const nextStep = () => {
        setStep(prev => prev + 1);
    };

    const prevStep = () => {
        setStep(prev => prev - 1);
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Left Side - Progress & Info */}
            <div className="md:col-span-1">
                <div className="bg-[#F8F9FA] rounded-xl p-6">
                    <div className="flex items-center mb-6">
                        <div className="w-16 h-16 rounded-full bg-[#5D8C68]/10 flex items-center justify-center">
                            <span className="text-2xl text-[#5D8C68]">A</span>
                        </div>
                        <div className="ml-4">
                            <h3 className="font-bold">{formData.firstName || 'New'} {formData.lastName || 'User'}</h3>
                            <p className="text-sm text-gray-500">Student</p>
                        </div>
                    </div>

                    <div className="mb-6">
                        <h4 className="font-medium mb-2">Profile Completion</h4>
                        <Progress value={step * 25} className="h-2 mb-2" />
                        <p className="text-sm text-gray-500">{step * 25}% complete</p>
                    </div>

                    <div className="space-y-3">
                        <div className={`flex items-center p-3 rounded-lg ${step === 1 ? 'bg-[#5D8C68]/10 text-[#5D8C68]' : 'text-gray-600'}`}>
                            <div className="w-2 h-2 rounded-full bg-current mr-2"></div>
                            <span>Personal Details</span>
                        </div>
                        <div className={`flex items-center p-3 rounded-lg ${step === 2 ? 'bg-[#5D8C68]/10 text-[#5D8C68]' : 'text-gray-600'}`}>
                            <div className="w-2 h-2 rounded-full bg-current mr-2"></div>
                            <span>Housing Preferences</span>
                        </div>
                        <div className={`flex items-center p-3 rounded-lg ${step === 3 ? 'bg-[#5D8C68]/10 text-[#5D8C68]' : 'text-gray-600'}`}>
                            <div className="w-2 h-2 rounded-full bg-current mr-2"></div>
                            <span>Tiffin Requirements</span>
                        </div>
                        <div className="flex items-center p-3 rounded-lg text-gray-400">
                            <div className="w-2 h-2 rounded-full bg-current mr-2"></div>
                            <span>Review</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side - Form Content */}
            <div className="md:col-span-2">
                {step === 1 && (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="firstName">First Name</Label>
                                <Input
                                    id="firstName"
                                    name="firstName"
                                    value={formData.firstName}
                                    onChange={handleChange}
                                    required
                                    className="mt-1"
                                />
                            </div>
                            <div>
                                <Label htmlFor="lastName">Last Name</Label>
                                <Input
                                    id="lastName"
                                    name="lastName"
                                    value={formData.lastName}
                                    onChange={handleChange}
                                    required
                                    className="mt-1"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="email">Email Address</Label>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    className="mt-1"
                                    disabled
                                />
                                <p className="text-xs text-gray-500 mt-1">Contact support to change email</p>
                            </div>
                            <div>
                                <Label htmlFor="phone">Phone Number</Label>
                                <Input
                                    id="phone"
                                    name="phone"
                                    type="tel"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    required
                                    className="mt-1"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="alternativePhone">Alternative No.</Label>
                                <Input
                                    id="alternativePhone"
                                    name="alternativePhone"
                                    type="tel"
                                    value={formData.alternativePhone}
                                    onChange={handleChange}
                                    className="mt-1"
                                />
                            </div>
                            <div>
                                <Label htmlFor="collegeName">College Name</Label>
                                <Input
                                    id="collegeName"
                                    name="collegeName"
                                    value={formData.collegeName}
                                    onChange={handleChange}
                                    required
                                    className="mt-1"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <Label htmlFor="permanentAddress">Personal Address</Label>
                                <Textarea
                                    id="permanentAddress"
                                    name="permanentAddress"
                                    value={formData.permanentAddress}
                                    onChange={handleChange}
                                    placeholder="Enter your full permanent address"
                                    required
                                    className="mt-1"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <Label htmlFor="collegeAddress">College Address</Label>
                                <Textarea
                                    id="collegeAddress"
                                    name="collegeAddress"
                                    value={formData.collegeAddress}
                                    onChange={handleChange}
                                    placeholder="Enter college campus address"
                                    required
                                    className="mt-1"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <Label>Gender</Label>
                                <RadioGroup 
                                    value={formData.gender} 
                                    onValueChange={(value) => setFormData({...formData, gender: value})}
                                    className="flex flex-col mt-2"
                                >
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="male" id="male" />
                                        <Label htmlFor="male">Male</Label>
                                    </div>
                                    <div className="flex items-center space-x-2 mt-2">
                                        <RadioGroupItem value="female" id="female" />
                                        <Label htmlFor="female">Female</Label>
                                    </div>
                                    <div className="flex items-center space-x-2 mt-2">
                                        <RadioGroupItem value="other" id="other" />
                                        <Label htmlFor="other">Other</Label>
                                    </div>
                                </RadioGroup>
                            </div>
                            <div>
                                <Label htmlFor="academicYear">Academic Year</Label>
                                <Select 
                                    value={formData.academicYear} 
                                    onValueChange={(value) => setFormData({...formData, academicYear: value})}
                                >
                                    <SelectTrigger className="w-full mt-1">
                                        <SelectValue placeholder="Select year" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="1">1st Year</SelectItem>
                                        <SelectItem value="2">2nd Year</SelectItem>
                                        <SelectItem value="3">3rd Year</SelectItem>
                                        <SelectItem value="4">4th Year</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label htmlFor="course">Course</Label>
                                <Input
                                    id="course"
                                    name="course"
                                    value={formData.course}
                                    onChange={handleChange}
                                    className="mt-1"
                                />
                            </div>
                        </div>

                        {error && <p className="text-red-500 text-sm">{error}</p>}

                        <div className="flex justify-between mt-8">
                            <Button variant="outline" type="button" onClick={handleLocationChange}>
                                Detect Current Location
                            </Button>
                            <Button 
                                type="button" 
                                onClick={nextStep}
                                className="bg-[#5D8C68] hover:bg-[#4A6F57] text-white"
                            >
                                Next: Housing Preferences
                            </Button>
                        </div>
                    </form>
                )}

                {step === 2 && (
                    <div className="space-y-6">
                        <h2 className="text-xl font-bold mb-4">Housing Preferences</h2>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label>Room Type Preference</Label>
                                <Select 
                                    value={formData.room?.roomType || ""}
                                    onValueChange={(value) => setFormData({...formData, room: {...formData.room, roomType: value}})}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="Select room type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="single">Single Room</SelectItem>
                                        <SelectItem value="double">Double Sharing</SelectItem>
                                        <SelectItem value="triple">Triple Sharing</SelectItem>
                                        <SelectItem value="any">Any Type</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label>Gender Preference</Label>
                                <Select 
                                    value={formData.room?.gender || ""}
                                    onValueChange={(value) => setFormData({...formData, room: {...formData.room, gender: value}})}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="Select gender preference" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="boys">Boys Only</SelectItem>
                                        <SelectItem value="girls">Girls Only</SelectItem>
                                        <SelectItem value="any">Any</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label>Maximum Rent (per month)</Label>
                                <Input 
                                    type="number" 
                                    className="mt-1"
                                    value={formData.room?.maxRent || ""}
                                    onChange={(e) => setFormData({...formData, room: {...formData.room, maxRent: e.target.value}})}
                                />
                            </div>
                            <div>
                                <Label>Preferred Area</Label>
                                <Input 
                                    className="mt-1" 
                                    value={formData.room?.preferredArea || ""}
                                    onChange={(e) => setFormData({...formData, room: {...formData.room, preferredArea: e.target.value}})}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <Label>Special Requirements</Label>
                                <Textarea 
                                    placeholder="E.g., AC, Attached Bathroom, Non-Veg Food Allowed"
                                    className="mt-1"
                                    value={formData.room?.specialRequirements || ""}
                                    onChange={(e) => setFormData({...formData, room: {...formData.room, specialRequirements: e.target.value}})}
                                />
                            </div>
                        </div>

                        <div className="flex justify-between mt-8">
                            <Button variant="outline" type="button" onClick={prevStep}>
                                Back
                            </Button>
                            <Button 
                                type="button" 
                                onClick={nextStep}
                                className="bg-[#5D8C68] hover:bg-[#4A6F57] text-white"
                            >
                                Next: Tiffin Requirements
                            </Button>
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-6">
                        <h2 className="text-xl font-bold mb-4">Tiffin Requirements</h2>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label>Food Type</Label>
                                <Select
                                    value={formData.mess?.foodType || ""}
                                    onValueChange={(value) => setFormData({...formData, mess: {...formData.mess, foodType: value}})}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="Select food type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="veg">Vegetarian</SelectItem>
                                        <SelectItem value="non-veg">Non-Vegetarian</SelectItem>
                                        <SelectItem value="both">Both</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label>Meal Frequency</Label>
                                <Select
                                    value={formData.mess?.mealFrequency || ""}
                                    onValueChange={(value) => setFormData({...formData, mess: {...formData.mess, mealFrequency: value}})}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="Select frequency" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="once">Once Daily</SelectItem>
                                        <SelectItem value="twice">Twice Daily</SelectItem>
                                        <SelectItem value="any">Any</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <Label>Special Dietary Requirements</Label>
                                <Textarea 
                                    placeholder="E.g., No Onion/Garlic, Low Salt, Diabetic Food"
                                    className="mt-1"
                                    value={formData.mess?.dietaryRequirements || ""}
                                    onChange={(e) => setFormData({...formData, mess: {...formData.mess, dietaryRequirements: e.target.value}})}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label>Preferred Tiffin Service</Label>
                                <Input 
                                    className="mt-1" 
                                    placeholder="E.g., Local Tiffin Service, Home-Style Cooking"
                                    value={formData.mess?.preferredService || ""}
                                    onChange={(e) => setFormData({...formData, mess: {...formData.mess, preferredService: e.target.value}})}
                                />
                            </div>
                            <div>
                                <Label>Maximum Budget (per month)</Label>
                                <Input 
                                    type="number" 
                                    className="mt-1"
                                    value={formData.mess?.maxBudget || ""}
                                    onChange={(e) => setFormData({...formData, mess: {...formData.mess, maxBudget: e.target.value}})}
                                />
                            </div>
                        </div>

                        <div className="flex justify-between mt-8">
                            <Button variant="outline" type="button" onClick={prevStep}>
                                Back
                            </Button>
                            <Button 
                                type="submit" 
                                onClick={handleSubmit}
                                disabled={loading}
                                className="bg-[#5D8C68] hover:bg-[#4A6F57] text-white"
                            >
                                {loading ? 'Saving...' : 'Complete Profile'}
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentProfileForm;