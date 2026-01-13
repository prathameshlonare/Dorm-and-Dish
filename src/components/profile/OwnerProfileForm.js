// src/components/profile/OwnerProfileForm.js
import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { RadioGroup, RadioGroupItem } from '../ui/RadioGroup';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { useAuth } from "../../context/AuthContext";
import { saveProfile, updateProfile, getProfile, getUploadUrl } from "../../api/listingService";
import { toast } from "sonner";

const OwnerProfileForm = ({ onComplete, user }) => {
    const { updateProfileStatus } = useAuth();
    // Updated state initialization to include Payment Details fields
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: user?.email || '',
        phone: '',
        whatsapp: '',
        gender: 'male',
        address: '',
        bio: '',
        // Identity Fields
        idProofType: 'aadhar',
        idNumber: '',
        uploadedFiles: [],
        // Payment Details Fields
        accountHolderName: '',
        accountNumber: '',
        ifscCode: '',
        upiId: ''
    });

    // 🔹 ADDED: Flag to track if we are loading existing data (Editing vs Creating)
    const [hasExistingData, setHasExistingData] = useState(false);

    const [step, setStep] = useState(1);
const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [uploadingFiles, setUploadingFiles] = useState(false);

    // 🔹 ADDED: Access setUser to force update Auth Context
    const { setUser } = useAuth();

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
                savedProfile = await getProfile();
                
                // 🔹 LOGIC: If profile exists, we are in EDIT mode
                if (savedProfile && (savedProfile.profileExists || savedProfile.personal)) {
                    setHasExistingData(true);
                }
            } catch (error) {
                console.warn("No saved profile found, using Cognito data only");
            }

            // 3. Merge: Saved data overrides Cognito
            const mergedData = {
                firstName: savedProfile?.personal?.firstName || cognitoData.firstName || "",
                lastName: savedProfile?.personal?.lastName || cognitoData.lastName || "",
                email: savedProfile?.personal?.email || cognitoData.email || "",
                phone: savedProfile?.personal?.phone || cognitoData.phone || "",
                whatsapp: savedProfile?.personal?.whatsapp || "",
                gender: savedProfile?.personal?.gender || "male",
                address: savedProfile?.personal?.address || "",
                bio: savedProfile?.personal?.bio || "",
                // Identity Merge
                idProofType: savedProfile?.identity?.idProofType || "aadhar",
                idNumber: savedProfile?.identity?.idNumber || "",
                uploadedFiles: savedProfile?.identity?.uploadedFiles || [],
                // Payment Merge
                accountHolderName: savedProfile?.payment?.accountHolderName || "",
                accountNumber: savedProfile?.payment?.accountNumber || "",
                ifscCode: savedProfile?.payment?.ifscCode || "",
                upiId: savedProfile?.payment?.upiId || "",
            };

            setFormData(mergedData);
        };

        if (user) {
            loadProfileData();
        }
    }, [user, setUser]);

    // 🔹 Updated handleChange to sanitize phone/whatsapp inputs
    const handleChange = (e) => {
        const { name, value } = e.target;

        // Sanitize Phone and WhatsApp: Allow only numbers
        if (name === 'phone' || name === 'whatsapp') {
            const numericValue = value.replace(/\D/g, ''); // Remove non-digits
            setFormData(prev => ({ ...prev, [name]: numericValue }));
            return;
        }

        setFormData(prev => ({ ...prev, [name]: value }));
    };

// File Upload Handler - Upload to S3 and store URLs
    const handleFileUpload = async (e) => {
        const files = Array.from(e.target.files);
        const uploadedFileUrls = [];
        
        if (files.length === 0) return;
        
        // Filter out PDFs for now since Lambda doesn't support them
        const validFiles = files.filter(file => file.type.startsWith('image/'));
        const pdfFiles = files.filter(file => file.type === 'application/pdf');
        
        if (pdfFiles.length > 0) {
            toast.error("PDF uploads are temporarily disabled. Please use JPG or PNG images for ID proof.");
            return;
        }
        
        if (validFiles.length === 0) {
            toast.error("Please select valid image files (JPG, PNG)");
            return;
        }
        
        setUploadingFiles(true);
        
        try {
            // Upload each file to S3
            for (const file of validFiles) {
                try {
                    const uploadResponse = await getUploadUrl(file.type, 'profile');
                    
                    if (uploadResponse && uploadResponse.uploadUrl) {
                        // Upload file to S3 using pre-signed URL
                        await fetch(uploadResponse.uploadUrl, {
                            method: 'PUT',
                            headers: {
                                'Content-Type': file.type,
                            },
                            body: file,
                        });
                        
                        // Store the file URL from response
                        uploadedFileUrls.push({
                            name: file.name,
                            type: file.type,
                            size: file.size,
                            url: uploadResponse.fileUrl || uploadResponse.url || uploadResponse.imageUrl
                        });
                    }
                } catch (uploadError) {
                    console.error("Error uploading individual file:", uploadError);
                    toast.error(`Failed to upload ${file.name}`);
                }
            }
            
            if (uploadedFileUrls.length > 0) {
                setFormData(prev => ({
                    ...prev,
                    uploadedFiles: [...prev.uploadedFiles, ...uploadedFileUrls]
                }));
                toast.success(`${uploadedFileUrls.length} file(s) uploaded successfully!`);
            }
        } catch (error) {
            console.error("File upload error:", error);
            toast.error("Failed to upload files. Please try again.");
        } finally {
            setUploadingFiles(false);
        }
    };

    // Remove File Handler
    const removeFile = (index) => {
        setFormData(prev => ({
            ...prev,
            uploadedFiles: prev.uploadedFiles.filter((_, i) => i !== index)
        }));
    };

    // -------------------
    // VALIDATION LOGIC
    // -------------------
    const validateCurrentStep = () => {
        if (step === 1) {
            if (!formData.firstName.trim() || !formData.lastName.trim() || 
                !formData.phone.trim() || !formData.whatsapp.trim() || 
                !formData.address.trim() || !formData.bio.trim()) {
                toast.error("Please complete all fields in Personal Details.");
                return false;
            }
            // Added Length Validation for Phone Numbers (10 digits)
            if (formData.phone.length !== 10) {
                toast.error("Phone number must be exactly 10 digits.");
                return false;
            }
            if (formData.whatsapp.length !== 10) {
                toast.error("WhatsApp number must be exactly 10 digits.");
                return false;
            }
        } else if (step === 2) {
            if (!formData.idNumber.trim() || 
                !formData.uploadedFiles || formData.uploadedFiles.length === 0) {
                toast.error("Please complete Identity Verification (ID Number and Document Upload).");
                return false;
            }
        } else if (step === 3) {
            if (!formData.accountHolderName.trim() || 
                !formData.accountNumber.trim() || 
                !formData.ifscCode.trim() || 
                !formData.upiId.trim()) {
                toast.error("Please fill in all Payment Details.");
                return false;
            }
        }
        return true;
    };

    // -------------------
    // DYNAMIC SUBMIT HANDLER
    // -------------------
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
                    whatsapp: formData.whatsapp,
                    gender: formData.gender,
                    address: formData.address,
                    bio: formData.bio,
                },
identity: {
                    idProofType: formData.idProofType,
                    idNumber: formData.idNumber,
                    uploadedFiles: formData.uploadedFiles.map(file => ({
                        name: file.name,
                        type: file.type,
                        size: file.size,
                        url: file.url // Use the S3 URL from upload, not create new one
                    }))
                },
                // Payment Section in Payload
                payment: {
                    accountHolderName: formData.accountHolderName,
                    accountNumber: formData.accountNumber,
                    ifscCode: formData.ifscCode,
                    upiId: formData.upiId,
                }
            };

            // 🔹 CRITICAL FIX: Use updateProfile if editing, saveProfile if new
            const response = hasExistingData ? 
                await updateProfile(payload) : 
                await saveProfile(payload);
            
            
            // ✅ FIXED: Verify response to ensure profile was saved correctly
            // Since backend saves successfully, just check if response exists
            if (!response) {
                console.error("Owner profile validation failed - no response:", { response });
                throw new Error('Profile was not saved correctly. Please try again.');
            }
            
            
            // 🔹 FIX: Update Session Storage
            sessionStorage.setItem('profileCompleted', 'true');

            // ✅ FIXED: Use updateProfileStatus function from context
            updateProfileStatus(true);

            toast.success("Owner profile completed successfully!");
            setTimeout(() => onComplete && onComplete(), 1500);
        } catch (err) {
            setError(err.message || "Failed to save profile. Please try again.");
            toast.error(err.message || "Failed to save profile");
        } finally {
            setLoading(false);
        }
    };

    const handleSaveDraft = async () => {
        try {
            setLoading(true);
            const payload = {
                profileType: "draft",
                personal: {
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    email: formData.email,
                    phone: formData.phone,
                    whatsapp: formData.whatsapp,
                    gender: formData.gender,
                    address: formData.address,
                    bio: formData.bio,
                },
identity: {
                    idProofType: formData.idProofType,
                    idNumber: formData.idNumber,
                    uploadedFiles: formData.uploadedFiles.map(file => ({
                        name: file.name,
                        type: file.type,
                        size: file.size,
                        url: file.url // S3 URL from upload
                    }))
                },
                payment: {
                    accountHolderName: formData.accountHolderName,
                    accountNumber: formData.accountNumber,
                    ifscCode: formData.ifscCode,
                    upiId: formData.upiId,
                },
            };
            
            if (hasExistingData) {
                await updateProfile(payload);
            } else {
                await saveProfile(payload);
            }
            
            toast.success("Profile saved as draft!");
        } catch (error) {
            toast.error(error.message || "Failed to save draft");
        } finally {
            setLoading(false);
        }
    };

    const nextStep = () => {
        if (!validateCurrentStep()) {
            return;
        }
        setStep(prev => prev + 1);
    };

    const prevStep = () => {
        setStep(prev => prev - 1);
    };

    return (
        <div className="min-h-screen bg-[#F8F5ED] p-6 max-w-7xl mx-auto">
            {/* Progress Bar at Top */}
            <div className="flex justify-center mb-8">
                <div className="flex items-center w-full max-w-4xl">
                    {/* Personal Step */}
                    <div className="flex flex-col items-center">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-[#5D8C68] text-white' : 'bg-white border-2 border-[#C4C4C4]'}`}>
                            {step >= 1 ? (
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M20 21v-2a4 4 0 0 0-5.656-5.656L12 11.656l-2.343-2.343A4 4 0 0 0 4 15v2" />
                                    <circle cx="12" cy="7" r="4" />
                                </svg>
                            ) : (
                                <span className="text-sm">1</span>
                            )}
                        </div>
                        <span className={`mt-2 text-sm font-medium ${step >= 1 ? 'text-[#5D8C68]' : 'text-[#C4C4C4]'}`}>Personal</span>
                    </div>

                    {/* Line between steps */}
                    <div className={`flex-1 h-1 mx-4 ${step >= 2 ? 'bg-[#5D8C68]' : 'bg-[#C4C4C4]'}`}></div>

                    {/* Identity Verification Step */}
                    <div className="flex flex-col items-center">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-[#5D8C68] text-white' : 'bg-white border-2 border-[#C4C4C4]'}`}>
                            {step >= 2 ? (
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                                    <line x1="7" y1="10" x2="17" y2="10" />
                                    <line x1="7" y1="14" x2="17" y2="14" />
                                    <line x1="10" y1="17" x2="10" y2="17" />
                                </svg>
                            ) : (
                                <span className="text-sm">2</span>
                            )}
                        </div>
                        <span className={`mt-2 text-sm font-medium ${step >= 2 ? 'text-[#5D8C68]' : 'text-[#C4C4C4]'}`}>Identity</span>
                    </div>

                    {/* Line between steps */}
                    <div className={`flex-1 h-1 mx-4 ${step >= 3 ? 'bg-[#5D8C68]' : 'bg-[#C4C4C4]'}`}></div>

                    {/* Payment Details Step */}
                    <div className="flex flex-col items-center">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${step >= 3 ? 'bg-[#5D8C68] text-white' : 'bg-white border-2 border-[#C4C4C4]'}`}>
                            {step >= 3 ? (
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                                    <line x1="3" y1="9" x2="21" y2="9" />
                                    <line x1="3" y1="15" x2="21" y2="15" />
                                </svg>
                            ) : (
                                <span className="text-sm">3</span>
                            )}
                        </div>
                        <span className={`mt-2 text-sm font-medium ${step >= 3 ? 'text-[#5D8C68]' : 'text-[#C4C4C4]'}`}>Payment Details</span>
                    </div>

                    {/* Line between steps */}
                    <div className={`flex-1 h-1 mx-4 ${step >= 4 ? 'bg-[#5D8C68]' : 'bg-[#C4C4C4]'}`}></div>

                    {/* Review Step */}
                    <div className="flex flex-col items-center">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${step >= 4 ? 'bg-[#5D8C68] text-white' : 'bg-white border-2 border-[#C4C4C4]'}`}>
                            {step >= 4 ? (
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                    <polyline points="22 4 12 14.01 9 11.01" />
                                </svg>
                            ) : (
                                <span className="text-sm">4</span>
                            )}
                        </div>
                        <span className={`mt-2 text-sm font-medium ${step >= 4 ? 'text-[#5D8C68]' : 'text-[#C4C4C4]'}`}>Review</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Left Side - Profile Info & Status */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-xl shadow-lg p-6">
                        {/* Profile Picture */}
                        <div className="relative flex justify-center mb-6">
                            <div className="w-24 h-24 rounded-full bg-[#F5D7C4] flex items-center justify-center">
                                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#5D8C68" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M20 21v-2a4 4 0 0 0-5.656-5.656L12 11.656l-2.343-2.343A4 4 0 0 0 4 15v2" />
                                    <circle cx="12" cy="7" r="4" />
                                </svg>
                            </div>
                            <div className="absolute bottom-0 right-0 w-8 h-8 bg-[#B88E5A] rounded-full flex items-center justify-center cursor-pointer">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M23 19a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H3a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h2m16 0h-2m4 0h-4v-4h4v4z" />
                                </svg>
                            </div>
                        </div>

                        {/* User Name */}
                        <div className="text-center mb-4">
                            <h3 className="text-xl font-bold">{formData.firstName || 'Alex'} {formData.lastName || 'Johnson'}</h3>
                            <p className="text-gray-600">Property Owner</p>
                        </div>

                        {/* Completion Status */}
                        <div className="bg-[#F8F5ED] rounded-lg p-4 mb-6">
                            <h4 className="text-xs font-semibold text-gray-600 mb-2">COMPLETION STATUS</h4>
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-medium text-[#5D8C68]">{Math.round(step * 25)}%</span>
                                <span className="text-xs text-gray-500">Complete</span>
                            </div>
                            <Progress value={step * 25} className="h-2" />
                        </div>

                        {/* Step Navigation */}
                        <div className="space-y-3">
                            <div className={`flex items-center p-3 rounded-lg ${step === 1 ? 'bg-[#5D8C68]/10 text-[#5D8C68]' : 'text-gray-600'}`}>
                                <div className="w-2 h-2 rounded-full bg-current mr-2"></div>
                                <div>
                                    <span className="font-medium">Personal</span>
                                    <div className={`text-xs ${step === 1 ? 'text-[#5D8C68]' : 'text-gray-500'}`}>
                                        {step === 1 ? 'In Progress' : step > 1 ? 'Completed' : 'Next Step'}
                                    </div>
                                </div>
                            </div>
                            <div className={`flex items-center p-3 rounded-lg ${step === 2 ? 'bg-[#5D8C68]/10 text-[#5D8C68]' : 'text-gray-600'}`}>
                                <div className="w-2 h-2 rounded-full bg-current mr-2"></div>
                                <div>
                                    <span className="font-medium">Identity Verification</span>
                                    <div className={`text-xs ${step === 2 ? 'text-[#5D8C68]' : 'text-gray-500'}`}>
                                        {step === 2 ? 'In Progress' : step > 2 ? 'Completed' : 'Next Step'}
                                    </div>
                                </div>
                            </div>
                            <div className={`flex items-center p-3 rounded-lg ${step === 3 ? 'bg-[#5D8C68]/10 text-[#5D8C68]' : 'text-gray-600'}`}>
                                <div className="w-2 h-2 rounded-full bg-current mr-2"></div>
                                <div>
                                    <span className="font-medium">Payment Details</span>
                                    <div className={`text-xs ${step === 3 ? 'text-[#5D8C68]' : 'text-gray-500'}`}>
                                        {step === 3 ? 'In Progress' : step > 3 ? 'Completed' : 'Next Step'}
                                    </div>
                                </div>
                            </div>
                            <div className={`flex items-center p-3 rounded-lg ${step === 4 ? 'bg-[#5D8C68]/10 text-[#5D8C68]' : 'text-gray-600'}`}>
                                <div className="w-2 h-2 rounded-full bg-current mr-2"></div>
                                <div>
                                    <span className="font-medium">Review</span>
                                    <div className={`text-xs ${step === 4 ? 'text-[#5D8C68]' : 'text-gray-500'}`}>
                                        {step === 4 ? 'In Progress' : 'Pending'}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side - Form Content */}
                <div className="lg:col-span-3">
                    <div className="bg-white rounded-xl shadow-lg p-8 max-w-20xl mx-auto">
                        {step === 1 && (
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="flex items-center mb-6">
                                    <div className="w-12 h-12 bg-[#E8E2DA] rounded-lg flex items-center justify-center mr-4">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#5D8C68" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M20 21v-2a4 4 0 0 0-5.656-5.656L12 11.656l-2.343-2.343A4 4 0 0 0 4 15v2" />
                                            <circle cx="12" cy="7" r="4" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-bold">Personal Details</h2>
                                        <p className="text-gray-600">Basic information for your owner account</p>
                                    </div>
                                </div>

                                <hr className="border-gray-200 mb-6" />

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <Label htmlFor="firstName" className="text-gray-700 font-medium">First Name</Label>
                                        <Input
                                            id="firstName"
                                            name="firstName"
                                            value={formData.firstName}
                                            onChange={handleChange}
                                            required
                                            className="mt-1 border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="lastName" className="text-gray-700 font-medium">Last Name</Label>
                                        <Input
                                            id="lastName"
                                            name="lastName"
                                            value={formData.lastName}
                                            onChange={handleChange}
                                            required
                                            className="mt-1 border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <Label htmlFor="email" className="text-gray-700 font-medium">Email Address</Label>
                                        <div className="relative mt-1">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M4 4h16v16H4z" />
                                                    <path d="M4 8l8 4 8-4" />
                                                </svg>
                                            </div>
                                            <Input
                                                id="email"
                                                name="email"
                                                type="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                required
                                                className="pl-10 border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]"
                                                disabled
                                            />
                                        </div>
                                        <p className="text-xs text-gray-500 mt-1">Account email cannot be changed.</p>
                                    </div>
                                    <div>
                                        <Label htmlFor="phone" className="text-gray-700 font-medium">Phone No.</Label>
                                        <div className="relative mt-1">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M22 16.92v3a2 2 0 0 0 2-2v-7.13a2 2 0 0 0-2-2H12M22 16.92v3a2 2 0 0 0 2-2v-7.13a2 2 0 0 0-2-2H12M12 12H2v7.13a2 2 0 0 0 2 2h8v-3a2 2 0 0 0-2-2H4" />
                                                </svg>
                                            </div>
                                            <Input
                                                id="phone"
                                                name="phone"
                                                type="tel"
                                                value={formData.phone}
                                                onChange={handleChange}
                                                placeholder="10 digit number"
                                                maxLength={10}
                                                required
                                                className="pl-10 border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <Label htmlFor="whatsapp" className="text-gray-700 font-medium">WhatsApp No.</Label>
                                        <div className="relative mt-1">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                                                </svg>
                                            </div>
                                            <Input
                                                id="whatsapp"
                                                name="whatsapp"
                                                type="tel"
                                                value={formData.whatsapp}
                                                onChange={handleChange}
                                                placeholder="10 digit number"
                                                maxLength={10}
                                                required
                                                className="pl-10 border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <Label className="text-gray-700 font-medium">Gender</Label>
                                        <RadioGroup
                                            value={formData.gender}
                                            onValueChange={(value) => setFormData({ ...formData, gender: value })}
                                            className="flex items-center space-x-6 mt-1"
                                        >
                                            <div className="flex items-center">
                                                <RadioGroupItem value="male" id="male" className="border-2 border-[#5D8C68] data-[state=checked]:bg-[#5D8C68] data-[state=checked]:text-white" />
                                                <Label htmlFor="male" className="ml-2 text-gray-700">Male</Label>
                                            </div>
                                            <div className="flex items-center">
                                                <RadioGroupItem value="female" id="female" className="border-2 border-[#5D8C68] data-[state=checked]:bg-[#5D8C68] data-[state=checked]:text-white" />
                                                <Label htmlFor="female" className="ml-2 text-gray-700">Female</Label>
                                            </div>
                                            <div className="flex items-center">
                                                <RadioGroupItem value="other" id="other" className="border-2 border-[#5D8C68] data-[state=checked]:bg-[#5D8C68] data-[state=checked]:text-white" />
                                                <Label htmlFor="other" className="ml-2 text-gray-700">Other</Label>
                                            </div>
                                        </RadioGroup>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-6">
                                    <div>
                                        <Label htmlFor="address" className="text-gray-700 font-medium">Personal Address</Label>
                                        <div className="relative mt-1">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 001 1h3m-6 0a1 1 0 001-1v-4a1 1 0 00-1-1h-2a1 1 0 00-1 1v4a1 1 0 001 1z" />
                                                </svg>
                                            </div>
                                            <Textarea
                                                id="address"
                                                name="address"
                                                value={formData.address}
                                                onChange={handleChange}
                                                placeholder="Enter your full residential address..."
                                                required
                                                className="pl-10 border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-6">
                                    <div>
                                        <Label htmlFor="bio" className="text-gray-700 font-medium">Bio / About Me</Label>
                                        <Textarea
                                            id="bio"
                                            name="bio"
                                            value={formData.bio}
                                            onChange={handleChange}
                                            placeholder="Tell potential tenants or students a bit about yourself as a host... (e.g., 'I manage two properties near university and ensure a safe, study-friendly environment for all my tenants.')"
                                            className="border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]"
                                            rows={6}
                                            required
                                        />
                                        <div className="text-right text-xs text-gray-500 mt-1">
                                            {formData.bio.length}/300 characters
                                        </div>
                                    </div>
                                </div>

                                {error && <p className="text-red-500 text-sm">{error}</p>}

                                <div className="flex justify-end space-x-4 pt-6">
                                    <Button variant="outline" type="button" onClick={handleSaveDraft}>
                                        Save as Draft
                                    </Button>
                                    <Button
                                        type="button"
                                        onClick={nextStep}
                                        className="bg-[#5D8C68] hover:bg-[#4A6F57] text-white"
                                    >
                                        Next: Identity Verification
                                    </Button>
                                </div>
                            </form>
                        )}

                        {step === 2 && (
                            <div className="space-y-6">
                                <div className="flex items-center mb-6">
                                    <div className="w-12 h-12 bg-[#E8E2DA] rounded-lg flex items-center justify-center mr-4">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#5D8C68" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M20 21v-2a4 4 0 0 0-5.656-5.656L12 11.656l-2.343-2.343A4 4 0 0 0 4 15v2" />
                                            <circle cx="12" cy="7" r="4" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-bold">Identity Verification</h2>
                                        <p className="text-gray-600">Upload official documents to verify your identity</p>
                                    </div>
                                </div>
                                <hr className="border-gray-200 mb-6" />

                                {/* ID Proof Type */}
                                <div className="grid grid-cols-1 gap-6">
                                    <div>
                                        <Label htmlFor="idProofType" className="text-gray-700 font-medium">ID Proof Type</Label>
                                        <Select
                                            value={formData.idProofType}
                                            onValueChange={(value) => setFormData(prev => ({ ...prev, idProofType: value }))}
                                        >
                                            <SelectTrigger className="mt-1 border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]">
                                                <SelectValue placeholder="Select ID type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="aadhar">Aadhar Card</SelectItem>
                                                <SelectItem value="pan">PAN Card</SelectItem>
                                                <SelectItem value="passport">Passport</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {/* ID Number */}
                                    <div>
                                        <Label htmlFor="idNumber" className="text-gray-700 font-medium">
                                            {formData.idProofType === 'aadhar' ? 'Aadhar No.' : formData.idProofType === 'pan' ? 'PAN No.' : 'Passport No.'}
                                        </Label>
                                        <Input
                                            id="idNumber"
                                            name="idNumber"
                                            value={formData.idNumber}
                                            onChange={handleChange}
                                            placeholder={`Enter your ${formData.idProofType === 'aadhar' ? '12-digit Aadhar number' : formData.idProofType === 'pan' ? '10-character PAN number' : 'Passport number'}`}
                                            className="mt-1 border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]"
                                            required
                                        />
                                    </div>

                                    {/* Document Upload */}
                                    <div>
                                        <Label className="text-gray-700 font-medium">Document Upload (Front & Back)</Label>
                                        <div className="mt-2 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-4">
                                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                                <polyline points="17 8 12 3 7 8" />
                                                <line x1="12" y1="3" x2="12" y2="15" />
                                            </svg>
<p className="text-sm text-gray-600 mb-2">Upload a file or drag and drop</p>
                                            <p className="text-xs text-gray-500">PNG, JPG up to 10MB</p>
<input
                                                type="file"
                                                multiple
                                                accept=".png,.jpg,.jpeg"
                                                onChange={handleFileUpload}
                                                className="hidden"
                                                id="documentUpload"
                                                required
                                                disabled={uploadingFiles}
                                            />
<label htmlFor="documentUpload" className="inline-block mt-4 px-4 py-2 bg-green-600 text-white rounded-lg cursor-pointer hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed">
                                                {uploadingFiles ? 'Uploading...' : 'Upload a file'}
                                            </label>
                                        </div>

                                        {/* Uploaded Files List */}
                                        {formData.uploadedFiles && formData.uploadedFiles.length > 0 && (
                                            <div className="mt-4 space-y-2">
                                                {formData.uploadedFiles.map((file, index) => (
                                                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                                        <div className="flex items-center">
                                                            {file.type.startsWith('image') ? (
                                                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                                                                    <circle cx="8.5" cy="8.5" r="1.5" />
                                                                    <polyline points="21 15 16 10 5 21" />
                                                                </svg>
                                                            ) : file.type === 'application/pdf' ? (
                                                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                                                                    <polyline points="14 2 14 8 20 8" />
                                                                    <line x1="16" y1="13" x2="8" y2="13" />
                                                                    <line x1="16" y1="17" x2="8" y2="17" />
                                                                    <line x1="10" y1="9" x2="8" y2="9" />
                                                                </svg>
                                                            ) : (
                                                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                                                                    <polyline points="14 2 14 8 20 8" />
                                                                </svg>
                                                            )}
                                                            <span className="ml-2 text-sm">{file.name}</span>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => removeFile(index)}
                                                            className="text-red-600 hover:text-red-800"
                                                        >
                                                            ×
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {error && <p className="text-red-500 text-sm">{error}</p>}

                                <div className="flex justify-end space-x-4 pt-6">
                                    <Button variant="outline" type="button" onClick={prevStep}>
                                        Back
                                    </Button>
                                    <Button
                                        type="button"
                                        onClick={nextStep}
                                        className="bg-[#5D8C68] hover:bg-[#4A6F57] text-white"
                                    >
                                        Next: Payment Details
                                    </Button>
                                </div>
                            </div>
                        )}

                        {/* PAYMENT DETAILS STEP */}
                        {step === 3 && (
                            <div className="space-y-6">
                                <div className="flex items-center mb-6">
                                    <div className="w-12 h-12 bg-[#E8E2DA] rounded-lg flex items-center justify-center mr-4">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#5D8C68" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                                            <line x1="3" y1="9" x2="21" y2="9" />
                                            <line x1="3" y1="15" x2="21" y2="15" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-bold">Payment Details</h2>
                                        <p className="text-gray-600">Setup your bank account to receive payments</p>
                                    </div>
                                </div>

                                <hr className="border-gray-200 mb-6" />

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <Label htmlFor="accountHolderName" className="text-gray-700 font-medium">Account Holder Name</Label>
                                        <Input
                                            id="accountHolderName"
                                            name="accountHolderName"
                                            value={formData.accountHolderName}
                                            onChange={handleChange}
                                            placeholder="Enter account holder name"
                                            className="mt-1 border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="accountNumber" className="text-gray-700 font-medium">Account Number</Label>
                                        <Input
                                            id="accountNumber"
                                            name="accountNumber"
                                            value={formData.accountNumber}
                                            onChange={handleChange}
                                            placeholder="Enter account number"
                                            className="mt-1 border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <Label htmlFor="ifscCode" className="text-gray-700 font-medium">IFSC Code</Label>
                                        <Input
                                            id="ifscCode"
                                            name="ifscCode"
                                            value={formData.ifscCode}
                                            onChange={(e) => {
                                                const val = e.target.value.toUpperCase();
                                                setFormData(prev => ({ ...prev, ifscCode: val }));
                                            }}
                                            placeholder="Enter IFSC code"
                                            className="mt-1 border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="upiId" className="text-gray-700 font-medium">UPI ID</Label>
                                        <Input
                                            id="upiId"
                                            name="upiId"
                                            value={formData.upiId}
                                            onChange={handleChange}
                                            placeholder="example@upi"
                                            className="mt-1 border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]"
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Payment Security Notice */}
                                <div className="flex items-start p-4 bg-green-50 border border-green-100 rounded-lg mt-6">
                                    <div className="flex-shrink-0 mr-3 text-[#5D8C68]">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                                            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                                        </svg>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-semibold text-[#5D8C68]">Secure Payment Information</h4>
                                        <p className="text-xs text-gray-600 mt-1">
                                            Your payment information is secure and encrypted. We use industry-standard security measures to protect your data.
                                        </p>
                                    </div>
                                </div>

                                {error && <p className="text-red-500 text-sm">{error}</p>}

                                <div className="flex justify-end space-x-4 pt-6">
                                    <Button variant="outline" type="button" onClick={prevStep}>
                                        Back: Identity
                                    </Button>
                                    <Button variant="outline" type="button" onClick={handleSaveDraft}>
                                        Save as Draft
                                    </Button>
                                    <Button
                                        type="button"
                                        onClick={nextStep}
                                        className="bg-[#5D8C68] hover:bg-[#4A6F57] text-white"
                                    >
                                        Next: Review
                                    </Button>
                                </div>
                            </div>
                        )}

                        {step === 4 && (
                            <div className="space-y-6">
                                <div className="flex items-center mb-6">
                                    <div className="w-12 h-12 bg-[#E8E2DA] rounded-lg flex items-center justify-center mr-4">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#5D8C68" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                            <polyline points="22 4 12 14.01 9 11.01" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-bold">Review Your Information</h2>
                                        <p className="text-gray-600">Please review all information before submitting your profile</p>
                                    </div>
                                </div>

                                <hr className="border-gray-200 mb-6" />

                                <div className="bg-[#F8F5ED] rounded-lg p-6">
                                    <h3 className="font-bold text-lg mb-4">Personal Information</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                        <div>
                                            <span className="text-sm text-gray-500">Full Name:</span>
                                            <p className="font-medium">{formData.firstName} {formData.lastName}</p>
                                        </div>
                                        <div>
                                            <span className="text-sm text-gray-500">Email:</span>
                                            <p className="font-medium">{formData.email}</p>
                                        </div>
                                        <div>
                                            <span className="text-sm text-gray-500">Phone:</span>
                                            <p className="font-medium">{formData.phone}</p>
                                        </div>
                                        <div>
                                            <span className="text-sm text-gray-500">WhatsApp:</span>
                                            <p className="font-medium">{formData.whatsapp}</p>
                                        </div>
                                        <div>
                                            <span className="text-sm text-gray-500">Gender:</span>
                                            <p className="font-medium">{formData.gender.charAt(0).toUpperCase() + formData.gender.slice(1)}</p>
                                        </div>
                                        <div>
                                            <span className="text-sm text-gray-500">Address:</span>
                                            <p className="font-medium">{formData.address}</p>
                                        </div>
                                    </div>
                                    <div>
                                        <span className="text-sm text-gray-500">About Me:</span>
                                        <p className="font-medium mt-1">{formData.bio || 'Not provided'}</p>
                                    </div>
                                </div>

                                <div className="bg-[#F8F5ED] rounded-lg p-6 mt-6">
                                    <h3 className="font-bold text-lg mb-4">Identity Verification</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <span className="text-sm text-gray-500">ID Type:</span>
                                            <p className="font-medium capitalize">{formData.idProofType}</p>
                                        </div>
                                        <div>
                                            <span className="text-sm text-gray-500">ID Number:</span>
                                            <p className="font-medium">{formData.idNumber}</p>
                                        </div>
                                        <div className="col-span-2">
                                            <span className="text-sm text-gray-500">Uploaded Files:</span>
                                            <p className="font-medium mt-1">{formData.uploadedFiles.length} file(s) uploaded</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-[#F8F5ED] rounded-lg p-6 mt-6">
                                    <h3 className="font-bold text-lg mb-4">Payment Details</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <span className="text-sm text-gray-500">Account Holder:</span>
                                            <p className="font-medium">{formData.accountHolderName}</p>
                                        </div>
                                        <div>
                                            <span className="text-sm text-gray-500">Account Number:</span>
                                            <p className="font-medium">{formData.accountNumber}</p>
                                        </div>
                                        <div>
                                            <span className="text-sm text-gray-500">IFSC Code:</span>
                                            <p className="font-medium">{formData.ifscCode}</p>
                                        </div>
                                        <div>
                                            <span className="text-sm text-gray-500">UPI ID:</span>
                                            <p className="font-medium">{formData.upiId || 'Not provided'}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-end space-x-4 pt-6">
                                    <Button variant="outline" type="button" onClick={prevStep}>
                                        Back
                                    </Button>
                                    <Button
                                        type="button"
                                        onClick={handleSubmit}
                                        disabled={loading}
                                        className="bg-[#5D8C68] hover:bg-[#4A6F57] text-white"
                                    >
                                        {loading ? 'Submitting...' : 'Submit Profile'}
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OwnerProfileForm;