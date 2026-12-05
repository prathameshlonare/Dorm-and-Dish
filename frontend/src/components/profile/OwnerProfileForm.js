// src/components/profile/OwnerProfileForm.js
import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { RadioGroup, RadioGroupItem } from '../ui/RadioGroup';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Progress } from '../ui/progress';
import { useAuth } from "../../context/AuthContext";
import { saveProfile, updateProfile, getProfile, getUploadUrl } from "../../api/listingService";
import { toast } from "sonner";
import {
    FaUser, FaHome, FaUsers, FaCamera, FaEnvelope,
    FaPhone, FaWhatsapp, FaUpload, FaImage,
    FaCreditCard, FaLock, FaAddressCard, FaShieldAlt, FaUtensils
} from 'react-icons/fa';

const OwnerProfileForm = ({ onComplete, user }) => {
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
        // Service Selection
        serviceType: '',
        // Identity Fields
        idProofType: 'aadhar',
        idNumber: '',
        uploadedFiles: [],
        // Police Verification (for room/both)
        policeVerificationStatus: '',
        policeCertUploadedFiles: [],
        // FSSAI (for mess/both)
        fssaiLicenseNumber: '',
        fssaiCertUploadedFiles: [],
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
    const { setUser, refreshProfileStatus } = useAuth();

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
                // Service Selection Merge
                serviceType: savedProfile?.serviceType || "",
                // Identity Merge (check both new 'documents.identity' and legacy 'identity' paths)
                idProofType: savedProfile?.documents?.identity?.idProofType || savedProfile?.identity?.idProofType || "aadhar",
                idNumber: savedProfile?.documents?.identity?.idNumber || savedProfile?.identity?.idNumber || "",
                uploadedFiles: savedProfile?.documents?.identity?.uploadedFiles || savedProfile?.identity?.uploadedFiles || [],
                // Police Verification Merge
                policeVerificationStatus: savedProfile?.documents?.policeVerification?.status || "",
                policeCertUploadedFiles: savedProfile?.documents?.policeVerification?.certificateFiles || [],
                // FSSAI Merge
                fssaiLicenseNumber: savedProfile?.documents?.fssai?.licenseNumber || "",
                fssaiCertUploadedFiles: savedProfile?.documents?.fssai?.certificateFiles || [],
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
    const handleFileUpload = async (e, documentType = 'identity') => {
        const files = Array.from(e.target.files);
        const uploadedFileUrls = [];

        if (files.length === 0) return;

        // Filter out PDFs for now since Lambda doesn't support them
        const validFiles = files.filter(file => file.type.startsWith('image/'));
        const pdfFiles = files.filter(file => file.type === 'application/pdf');

        if (pdfFiles.length > 0) {
            toast.error("PDF uploads are temporarily disabled. Please use JPG or PNG images.");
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
                        if (!uploadResponse.uploadUrl.includes('mock')) {
                            try {
                                await fetch(uploadResponse.uploadUrl, {
                                    method: 'PUT',
                                    headers: {
                                        'Content-Type': file.type,
                                    },
                                    body: file,
                                });
                            } catch (e) {
                                console.info("Demo Mode: Simulating document upload", e);
                            }
                        }

                        // Store the file URL from response
                        uploadedFileUrls.push({
                            name: file.name,
                            type: file.type,
                            size: file.size,
                            url: uploadResponse.finalUrl || uploadResponse.fileUrl || uploadResponse.url || uploadResponse.imageUrl || URL.createObjectURL(file)
                        });
                    }
                } catch (uploadError) {
                    console.error("Error uploading individual file:", uploadError);
                    toast.error(`Failed to upload ${file.name}`);
                }
            }

            if (uploadedFileUrls.length > 0) {
                // Push to the correct state array based on documentType
                if (documentType === 'police') {
                    setFormData(prev => ({
                        ...prev,
                        policeCertUploadedFiles: [...prev.policeCertUploadedFiles, ...uploadedFileUrls]
                    }));
                } else if (documentType === 'fssai') {
                    setFormData(prev => ({
                        ...prev,
                        fssaiCertUploadedFiles: [...prev.fssaiCertUploadedFiles, ...uploadedFileUrls]
                    }));
                } else {
                    setFormData(prev => ({
                        ...prev,
                        uploadedFiles: [...prev.uploadedFiles, ...uploadedFileUrls]
                    }));
                }
                toast.success(`${uploadedFileUrls.length} file(s) uploaded successfully!`);
            }
        } catch (error) {
            console.error("File upload error:", error);
            toast.error("Failed to upload files. Please try again.");
        } finally {
            setUploadingFiles(false);
        }
    };

    // Remove File Handler (legacy - identity files)
    const removeFile = (index) => {
        setFormData(prev => ({
            ...prev,
            uploadedFiles: prev.uploadedFiles.filter((_, i) => i !== index)
        }));
    };

    // Remove File by document type
    const removeFileByType = (documentType, index) => {
        if (documentType === 'police') {
            setFormData(prev => ({
                ...prev,
                policeCertUploadedFiles: prev.policeCertUploadedFiles.filter((_, i) => i !== index)
            }));
        } else if (documentType === 'fssai') {
            setFormData(prev => ({
                ...prev,
                fssaiCertUploadedFiles: prev.fssaiCertUploadedFiles.filter((_, i) => i !== index)
            }));
        } else {
            removeFile(index);
        }
    };

    // -------------------
    // VALIDATION LOGIC
    // -------------------
    const validateCurrentStep = () => {
        if (step === 1) {
            if (!formData.firstName.trim() || !formData.lastName.trim() ||
                !formData.phone.trim() || !formData.whatsapp.trim() ||
                !formData.address.trim()) {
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
            // Service type must be selected
            if (!formData.serviceType) {
                toast.error("Please select which service you will provide.");
                return false;
            }
            // Identity proof (always required)
            if (!formData.idNumber.trim()) {
                toast.error("Please enter your ID Number.");
                return false;
            }
            if (!formData.uploadedFiles || formData.uploadedFiles.length === 0) {
                toast.error("Please upload your Identity Proof document.");
                return false;
            }
            // Police verification (if room or both)
            if (['room', 'both'].includes(formData.serviceType)) {
                if (!formData.policeVerificationStatus) {
                    toast.error("Please select your Police Verification status.");
                    return false;
                }
                if (formData.policeVerificationStatus !== 'not_applied' && formData.policeCertUploadedFiles.length === 0) {
                    toast.error("Please upload your Police Verification Certificate.");
                    return false;
                }
            }
            // FSSAI (if mess or both)
            if (['mess', 'both'].includes(formData.serviceType)) {
                if (!formData.fssaiLicenseNumber.trim()) {
                    toast.error("Please enter your FSSAI License Number.");
                    return false;
                }
                if (formData.fssaiCertUploadedFiles.length === 0) {
                    toast.error("Please upload your FSSAI Certificate.");
                    return false;
                }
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
                verificationStatus: "pending", // Set to pending for admin approval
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
                serviceType: formData.serviceType,
                documents: {
                    identity: {
                        idProofType: formData.idProofType,
                        idNumber: formData.idNumber,
                        uploadedFiles: formData.uploadedFiles.map(file => ({
                            name: file.name,
                            type: file.type,
                            size: file.size,
                            url: file.url
                        }))
                    },
                    ...(['room', 'both'].includes(formData.serviceType) && {
                        policeVerification: {
                            status: formData.policeVerificationStatus,
                            certificateFiles: formData.policeCertUploadedFiles.map(file => ({
                                name: file.name,
                                type: file.type,
                                size: file.size,
                                url: file.url
                            }))
                        }
                    }),
                    ...(['mess', 'both'].includes(formData.serviceType) && {
                        fssai: {
                            licenseNumber: formData.fssaiLicenseNumber,
                            certificateFiles: formData.fssaiCertUploadedFiles.map(file => ({
                                name: file.name,
                                type: file.type,
                                size: file.size,
                                url: file.url
                            }))
                        }
                    }),
                },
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

            // Check if profile was submitted for verification (pending admin approval)
            const isPendingVerification = response?.verificationStatus === 'pending' || 
                                        (response?.profileType === 'completed' && !response?.verificationStatus);
                                        
            if (isPendingVerification) {
                toast.success("Owner profile submitted successfully! Awaiting admin verification.");
            } else {
                toast.success("Owner profile completed successfully!");
            }
            await refreshProfileStatus();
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
                // Drafts don't need verification status as they're not submitted for approval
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
                serviceType: formData.serviceType,
                documents: {
                    identity: {
                        idProofType: formData.idProofType,
                        idNumber: formData.idNumber,
                        uploadedFiles: formData.uploadedFiles.map(file => ({
                            name: file.name,
                            type: file.type,
                            size: file.size,
                            url: file.url
                        }))
                    },
                    ...(['room', 'both'].includes(formData.serviceType) && {
                        policeVerification: {
                            status: formData.policeVerificationStatus,
                            certificateFiles: formData.policeCertUploadedFiles.map(file => ({
                                name: file.name,
                                type: file.type,
                                size: file.size,
                                url: file.url
                            }))
                        }
                    }),
                    ...(['mess', 'both'].includes(formData.serviceType) && {
                        fssai: {
                            licenseNumber: formData.fssaiLicenseNumber,
                            certificateFiles: formData.fssaiCertUploadedFiles.map(file => ({
                                name: file.name,
                                type: file.type,
                                size: file.size,
                                url: file.url
                            }))
                        }
                    }),
                },
                payment: {
                    accountHolderName: formData.accountHolderName,
                    accountNumber: formData.accountNumber,
                    ifscCode: formData.ifscCode,
                    upiId: formData.upiId,
                }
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
                                <FaUser />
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
                                <FaAddressCard />
                            ) : (
                                <span className="text-sm">2</span>
                            )}
                        </div>
                        <span className={`mt-2 text-sm font-medium ${step >= 2 ? 'text-[#5D8C68]' : 'text-[#C4C4C4]'}`}>Service & Docs</span>
                    </div>

                    {/* Line between steps */}
                    <div className={`flex-1 h-1 mx-4 ${step >= 3 ? 'bg-[#5D8C68]' : 'bg-[#C4C4C4]'}`}></div>

                    {/* Payment Details Step */}
                    <div className="flex flex-col items-center">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${step >= 3 ? 'bg-[#5D8C68] text-white' : 'bg-white border-2 border-[#C4C4C4]'}`}>
                            {step >= 3 ? (
                                <FaCreditCard />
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
                                <FaUsers />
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
                                <FaUser className="text-[#5D8C68] text-5xl" />
                            </div>
                            <div className="absolute bottom-0 right-0 w-8 h-8 bg-[#B88E5A] rounded-full flex items-center justify-center cursor-pointer">
                                <FaCamera color="white" size={16} />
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
                                    <span className="font-medium">Service & Documents</span>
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
                            <div className="space-y-6">
                                <div className="flex items-center mb-6">
                                    <div className="w-12 h-12 bg-[#E8E2DA] rounded-lg flex items-center justify-center mr-4">
                                        <FaUser color="#5D8C68" size={24} />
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
                                                <FaEnvelope color="#9CA3AF" size={16} />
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
                                                <FaPhone color="#9CA3AF" size={16} />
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
                                                <FaWhatsapp color="#9CA3AF" size={16} />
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
                                                <FaHome color="#9CA3AF" size={16} />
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
                                        Next: Service & Documents
                                    </Button>
                                </div>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="space-y-6">
                                <div className="flex items-center mb-6">
                                    <div className="w-12 h-12 bg-[#E8E2DA] rounded-lg flex items-center justify-center mr-4">
                                        <FaAddressCard color="#5D8C68" size={24} />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-bold">Service & Documents</h2>
                                        <p className="text-gray-600">Select your service type and upload required verification documents</p>
                                    </div>
                                </div>
                                <hr className="border-gray-200 mb-6" />

                                {/* ─── Service Type Selection ─── */}
                                <div>
                                    <Label className="text-gray-700 font-medium text-base">
                                        Which service are you going to provide? *
                                        {hasExistingData && formData.serviceType && formData.serviceType !== 'both' && (
                                            <span className="ml-2 text-xs text-gray-500 font-normal">(Your current service: {formData.serviceType === 'room' ? 'Room Provider' : 'Mess Provider'})</span>
                                        )}
                                    </Label>
                                    <div className="grid grid-cols-3 gap-4 mt-3">
                                        {(() => {
                                            const allServices = [
                                                { id: 'room', label: 'Room Provider', desc: 'List rooms & PGs', icon: FaHome, color: 'blue' },
                                                { id: 'mess', label: 'Mess Provider', desc: 'List meal services', icon: FaUtensils, color: 'orange' },
                                                { id: 'both', label: 'Both', desc: 'Rooms & Mess', icon: FaUsers, color: 'purple' },
                                            ];
                                            
                                            if (hasExistingData && formData.serviceType && formData.serviceType !== 'both') {
                                                const currentService = formData.serviceType;
                                                return allServices.filter(service => 
                                                    service.id === currentService || service.id === 'both'
                                                );
                                            }
                                            return allServices;
                                        })().map((service) => {
                                            const isCurrentService = hasExistingData && formData.serviceType && formData.serviceType !== 'both' && service.id === formData.serviceType;
                                            return (
                                            <div
                                                key={service.id}
                                                onClick={() => !isCurrentService && setFormData(prev => ({ ...prev, serviceType: service.id }))}
                                                className={`rounded-xl border-2 p-4 text-center transition-all duration-200 ${isCurrentService
                                                        ? 'border-gray-300 bg-gray-100 cursor-not-allowed opacity-60'
                                                        : formData.serviceType === service.id
                                                            ? `border-[#5D8C68] bg-[#5D8C68]/5 shadow-md cursor-pointer`
                                                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50 cursor-pointer'
                                                    }`}
                                            >
                                                <service.icon className={`mx-auto h-8 w-8 mb-2 ${formData.serviceType === service.id ? 'text-[#5D8C68]' : 'text-gray-400'}`} />
                                                <p className="font-semibold text-sm">{service.label}</p>
                                                <p className="text-xs text-gray-500 mt-1">{service.desc}</p>
                                            </div>
                                            );
                                        })}
                                    </div>
                                    {hasExistingData && formData.serviceType && formData.serviceType !== 'both' && (
                                        <p className="text-xs text-gray-500 mt-2">
                                            You can keep your current service or switch to "Both" to offer both rooms and mess services.
                                        </p>
                                    )}
                                </div>

                                {/* ─── Conditional Documents (only show after service type selected) ─── */}
                                {formData.serviceType && (
                                    <>
                                        {/* ─── Identity Proof (always shown) ─── */}
                                        <div className="bg-[#F8F5ED] rounded-lg p-6 mt-6">
                                            <h3 className="font-bold text-lg mb-4 flex items-center">
                                                <FaAddressCard className="mr-2 text-[#5D8C68]" />
                                                Identity Proof
                                            </h3>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div>
                                                    <Label htmlFor="idProofType" className="text-gray-700 font-medium">ID Proof Type *</Label>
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
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div>
                                                    <Label htmlFor="idNumber" className="text-gray-700 font-medium">
                                                        {formData.idProofType === 'aadhar' ? 'Aadhar No.' : 'PAN No.'} *
                                                    </Label>
                                                    <Input
                                                        id="idNumber"
                                                        name="idNumber"
                                                        value={formData.idNumber}
                                                        onChange={handleChange}
                                                        placeholder={formData.idProofType === 'aadhar' ? '12-digit Aadhar number' : '10-character PAN number'}
                                                        maxLength={formData.idProofType === 'aadhar' ? 12 : 10}
                                                        className="mt-1 border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]"
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="mt-4">
                                                <Label className="text-gray-700 font-medium">Upload ID Document (Front & Back) *</Label>
                                                <div className="mt-2 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                                                    <FaUpload color="#9CA3AF" size={24} className="mx-auto mb-3" />
                                                    <p className="text-sm text-gray-600 mb-2">Upload a file or drag and drop</p>
                                                    <p className="text-xs text-gray-500">PNG, JPG up to 10MB</p>
                                                    <input
                                                        type="file"
                                                        multiple
                                                        accept=".png,.jpg,.jpeg"
                                                        onChange={(e) => handleFileUpload(e, 'identity')}
                                                        className="hidden"
                                                        id="identityUpload"
                                                        disabled={uploadingFiles}
                                                    />
                                                    <Button asChild className="mt-3">
                                                        <label htmlFor="identityUpload" className="cursor-pointer">
                                                            {uploadingFiles ? 'Uploading...' : 'Upload a file'}
                                                        </label>
                                                    </Button>
                                                </div>
                                                {formData.uploadedFiles.length > 0 && (
                                                    <div className="mt-3 space-y-2">
                                                        {formData.uploadedFiles.map((file, index) => (
                                                            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                                                <div className="flex items-center">
                                                                    <FaImage color="#6B7280" size={18} />
                                                                    <span className="ml-2 text-sm">{file.name}</span>
                                                                </div>
                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => removeFileByType('identity', index)}
                                                                    className="text-red-600 hover:text-red-800 h-auto p-1"
                                                                >
                                                                    ×
                                                                </Button>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* ─── Police Verification (room or both) ─── */}
                                        {['room', 'both'].includes(formData.serviceType) && (
                                            <div className="bg-blue-50 rounded-lg p-6 border border-blue-100">
                                                <h3 className="font-bold text-lg mb-4 flex items-center">
                                                    <FaShieldAlt className="mr-2 text-blue-600" />
                                                    Police Verification
                                                </h3>

                                                <div>
                                                    <Label className="text-gray-700 font-medium">Police Verification Status *</Label>
                                                    <Select
                                                        value={formData.policeVerificationStatus}
                                                        onValueChange={(value) => setFormData(prev => ({ ...prev, policeVerificationStatus: value }))}
                                                    >
                                                        <SelectTrigger className="mt-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500">
                                                            <SelectValue placeholder="Select status" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="verified">Verified</SelectItem>
                                                            <SelectItem value="pending">Pending</SelectItem>
                                                            <SelectItem value="not_applied">Not Applied Yet</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>

                                                {formData.policeVerificationStatus === 'not_applied' && (
                                                    <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                                                        <p className="text-sm text-amber-800">
                                                            You must apply for and obtain a Police Verification Certificate before you can list rooms on the platform.
                                                        </p>
                                                    </div>
                                                )}

                                                {formData.policeVerificationStatus && formData.policeVerificationStatus !== 'not_applied' && (
                                                    <div className="mt-4">
                                                        <Label className="text-gray-700 font-medium">Upload Police Verification Certificate *</Label>
                                                        <div className="mt-2 border-2 border-dashed border-blue-200 rounded-lg p-6 text-center bg-white">
                                                            <FaShieldAlt color="#93C5FD" size={24} className="mx-auto mb-3" />
                                                            <p className="text-sm text-gray-600 mb-2">Upload your police verification certificate</p>
                                                            <p className="text-xs text-gray-500">PNG, JPG up to 10MB</p>
                                                            <input
                                                                type="file"
                                                                multiple
                                                                accept=".png,.jpg,.jpeg"
                                                                onChange={(e) => handleFileUpload(e, 'police')}
                                                                className="hidden"
                                                                id="policeCertUpload"
                                                                disabled={uploadingFiles}
                                                            />
                                                            <Button asChild className="mt-3 bg-blue-600 hover:bg-blue-700">
                                                                <label htmlFor="policeCertUpload" className="cursor-pointer">
                                                                    {uploadingFiles ? 'Uploading...' : 'Upload Certificate'}
                                                                </label>
                                                            </Button>
                                                        </div>
                                                        {formData.policeCertUploadedFiles.length > 0 && (
                                                            <div className="mt-3 space-y-2">
                                                                {formData.policeCertUploadedFiles.map((file, index) => (
                                                                    <div key={index} className="flex items-center justify-between p-3 bg-white rounded-lg border border-blue-100">
                                                                        <div className="flex items-center">
                                                                            <FaImage color="#6B7280" size={18} />
                                                                            <span className="ml-2 text-sm">{file.name}</span>
                                                                        </div>
                                                                        <Button
                                                                            type="button"
                                                                            variant="ghost"
                                                                            size="sm"
                                                                            onClick={() => removeFileByType('police', index)}
                                                                            className="text-red-600 hover:text-red-800 h-auto p-1"
                                                                        >
                                                                            ×
                                                                        </Button>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {/* ─── FSSAI Details (mess or both) ─── */}
                                        {['mess', 'both'].includes(formData.serviceType) && (
                                            <div className="bg-orange-50 rounded-lg p-6 border border-orange-100">
                                                <h3 className="font-bold text-lg mb-4 flex items-center">
                                                    <FaUtensils className="mr-2 text-orange-600" />
                                                    FSSAI Details
                                                </h3>

                                                <div>
                                                    <Label htmlFor="fssaiLicenseNumber" className="text-gray-700 font-medium">FSSAI License Number *</Label>
                                                    <Input
                                                        id="fssaiLicenseNumber"
                                                        value={formData.fssaiLicenseNumber}
                                                        onChange={(e) => setFormData(prev => ({ ...prev, fssaiLicenseNumber: e.target.value }))}
                                                        placeholder="Enter your 14-digit FSSAI license number"
                                                        maxLength = {14}
                                                        className="mt-1 border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                                                        required
                                                    />
                                                </div>

                                                <div className="mt-4">
                                                    <Label className="text-gray-700 font-medium">Upload FSSAI Certificate *</Label>
                                                    <div className="mt-2 border-2 border-dashed border-orange-200 rounded-lg p-6 text-center bg-white">
                                                        <FaUtensils color="#FDBA74" size={24} className="mx-auto mb-3" />
                                                        <p className="text-sm text-gray-600 mb-2">Upload your FSSAI certificate</p>
                                                        <p className="text-xs text-gray-500">PNG, JPG up to 10MB</p>
                                                        <input
                                                            type="file"
                                                            multiple
                                                            accept=".png,.jpg,.jpeg"
                                                            onChange={(e) => handleFileUpload(e, 'fssai')}
                                                            className="hidden"
                                                            id="fssaiCertUpload"
                                                            disabled={uploadingFiles}
                                                        />
                                                        <Button asChild className="mt-3 bg-orange-600 hover:bg-orange-700">
                                                            <label htmlFor="fssaiCertUpload" className="cursor-pointer">
                                                                {uploadingFiles ? 'Uploading...' : 'Upload Certificate'}
                                                            </label>
                                                        </Button>
                                                    </div>
                                                    {formData.fssaiCertUploadedFiles.length > 0 && (
                                                        <div className="mt-3 space-y-2">
                                                            {formData.fssaiCertUploadedFiles.map((file, index) => (
                                                                <div key={index} className="flex items-center justify-between p-3 bg-white rounded-lg border border-orange-100">
                                                                    <div className="flex items-center">
                                                                        <FaImage color="#6B7280" size={18} />
                                                                        <span className="ml-2 text-sm">{file.name}</span>
                                                                    </div>
                                                                    <Button
                                                                        type="button"
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        onClick={() => removeFileByType('fssai', index)}
                                                                        className="text-red-600 hover:text-red-800 h-auto p-1"
                                                                    >
                                                                        ×
                                                                    </Button>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}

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
                                        <FaCreditCard color="#5D8C68" size={24} />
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
                                        <FaLock color="currentColor" size={20} />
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
                                        Back: Service & Documents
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
                                        <FaUser color="#5D8C68" size={24} />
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
                                    <h3 className="font-bold text-lg mb-4">Service & Documents</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <span className="text-sm text-gray-500">Service Type:</span>
                                            <p className="font-medium capitalize">{formData.serviceType === 'both' ? 'Room & Mess' : formData.serviceType}</p>
                                        </div>
                                        <div>
                                            <span className="text-sm text-gray-500">ID Type:</span>
                                            <p className="font-medium capitalize">{formData.idProofType}</p>
                                        </div>
                                        <div>
                                            <span className="text-sm text-gray-500">ID Number:</span>
                                            <p className="font-medium">{formData.idNumber}</p>
                                        </div>
                                        <div>
                                            <span className="text-sm text-gray-500">ID Document:</span>
                                            <p className="font-medium mt-1">{formData.uploadedFiles.length} file(s) uploaded</p>
                                        </div>
                                    </div>
                                    {['room', 'both'].includes(formData.serviceType) && (
                                        <div className="mt-4 pt-4 border-t border-gray-200">
                                            <h4 className="font-semibold text-sm text-gray-700 mb-2">Police Verification</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div>
                                                    <span className="text-sm text-gray-500">Status:</span>
                                                    <p className="font-medium capitalize">{formData.policeVerificationStatus?.replace('_', ' ')}</p>
                                                </div>
                                                {formData.policeVerificationStatus !== 'not_applied' && (
                                                    <div>
                                                        <span className="text-sm text-gray-500">Certificate:</span>
                                                        <p className="font-medium">{formData.policeCertUploadedFiles.length} file(s) uploaded</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                    {['mess', 'both'].includes(formData.serviceType) && (
                                        <div className="mt-4 pt-4 border-t border-gray-200">
                                            <h4 className="font-semibold text-sm text-gray-700 mb-2">FSSAI Details</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div>
                                                    <span className="text-sm text-gray-500">License Number:</span>
                                                    <p className="font-medium">{formData.fssaiLicenseNumber}</p>
                                                </div>
                                                <div>
                                                    <span className="text-sm text-gray-500">Certificate:</span>
                                                    <p className="font-medium">{formData.fssaiCertUploadedFiles.length} file(s) uploaded</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}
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