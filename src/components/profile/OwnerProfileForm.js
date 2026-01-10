// src/components/profile/OwnerProfileForm.js
import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { RadioGroup, RadioGroupItem } from '../ui/RadioGroup';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';

const OwnerProfileForm = ({ onComplete, user }) => {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: user?.email || '',
        phone: '',
        whatsapp: '',
        gender: 'male',
        address: '',
        bio: '',
        businessName: '',
        businessType: 'pg',
        location: {
            lat: 0,
            lng: 0
        },
        propertyType: 'independent',
        roomCount: '',
        roomTypes: [],
        amenities: []
    });

    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleLocationChange = (e) => {
        // In a real app, you'd get geolocation here
        setFormData(prev => ({
            ...prev,
            location: {
                lat: 19.1986,
                lng: 72.8476
            }
        }));
    };

    const handleRoomTypeChange = (value) => {
        setFormData(prev => ({
            ...prev,
            roomTypes: prev.roomTypes.includes(value)
                ? prev.roomTypes.filter(v => v !== value)
                : [...prev.roomTypes, value]
        }));
    };

    const handleAmenityChange = (value) => {
        setFormData(prev => ({
            ...prev,
            amenities: prev.amenities.includes(value)
                ? prev.amenities.filter(v => v !== value)
                : [...prev.amenities, value]
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            // In a real app, this would send data to your API
            console.log("Submitting owner profile data:", formData);

            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));

            // Mark profile as complete
            onComplete();
        } catch (err) {
            setError("Failed to save profile. Please try again.");
            console.error(err);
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
        <div className="min-h-screen bg-[#F8F5ED] p-6">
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

                    {/* Identity Step */}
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
                            <div className="w-full bg-[#E8E2DA] rounded-full h-2">
                                <div
                                    className="bg-[#5D8C68] h-2 rounded-full"
                                    style={{ width: `${step * 25}%` }}
                                ></div>
                            </div>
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
                                    <span className="font-medium">Identity</span>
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
                                            placeholder="Tell potential tenants or students a bit about yourself as a host... (e.g., 'I manage two properties near the university and ensure a safe, study-friendly environment for all my tenants.')"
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
                                    <Button variant="outline" type="button" onClick={handleLocationChange}>
                                        Save as Draft
                                    </Button>
                                    <Button
                                        type="button"
                                        onClick={nextStep}
                                        className="bg-[#5D8C68] hover:bg-[#4A6F57] text-white"
                                    >
                                        Next: Identity
                                    </Button>
                                </div>
                            </form>
                        )}

                        {step === 2 && (
                            <div className="space-y-6">
                                <div className="flex items-center mb-6">
                                    <div className="w-12 h-12 bg-[#E8E2DA] rounded-lg flex items-center justify-center mr-4">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#5D8C68" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                                            <line x1="7" y1="10" x2="17" y2="10" />
                                            <line x1="7" y1="14" x2="17" y2="14" />
                                            <line x1="10" y1="17" x2="10" y2="17" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-bold">Identity Verification</h2>
                                        <p className="text-gray-600">Verify your identity to build trust with potential tenants</p>
                                    </div>
                                </div>

                                <hr className="border-gray-200 mb-6" />

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <Label htmlFor="idType" className="text-gray-700 font-medium">ID Type</Label>
                                        <Select>
                                            <SelectTrigger className="mt-1 border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]">
                                                <SelectValue placeholder="Select ID type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="aadhaar">Aadhaar Card</SelectItem>
                                                <SelectItem value="pan">PAN Card</SelectItem>
                                                <SelectItem value="passport">Passport</SelectItem>
                                                <SelectItem value="driving">Driving License</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div>
                                        <Label htmlFor="idNumber" className="text-gray-700 font-medium">ID Number</Label>
                                        <Input
                                            id="idNumber"
                                            name="idNumber"
                                            type="text"
                                            placeholder="Enter your ID number"
                                            className="mt-1 border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <Label htmlFor="issueDate" className="text-gray-700 font-medium">Issue Date</Label>
                                        <Input
                                            id="issueDate"
                                            name="issueDate"
                                            type="date"
                                            className="mt-1 border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="expiryDate" className="text-gray-700 font-medium">Expiry Date</Label>
                                        <Input
                                            id="expiryDate"
                                            name="expiryDate"
                                            type="date"
                                            className="mt-1 border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-6">
                                    <div>
                                        <Label className="text-gray-700 font-medium">Upload Documents</Label>
                                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center mt-1">
                                            <div className="text-4xl mb-2">📁</div>
                                            <p className="text-gray-600 mb-2">Drag and drop your documents here</p>
                                            <Button variant="outline" className="mt-2">
                                                Browse Files
                                            </Button>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-6">
                                    <div>
                                        <Label htmlFor="verificationNotes" className="text-gray-700 font-medium">Additional Notes</Label>
                                        <Textarea
                                            id="verificationNotes"
                                            name="verificationNotes"
                                            placeholder="Add any additional information about your identity verification"
                                            className="mt-1 border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]"
                                            rows={4}
                                        />
                                    </div>
                                </div>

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
                                        <p className="text-gray-600">Set up your payment information for receiving rent payments</p>
                                    </div>
                                </div>

                                <hr className="border-gray-200 mb-6" />

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <Label htmlFor="bankName" className="text-gray-700 font-medium">Bank Name</Label>
                                        <Input
                                            id="bankName"
                                            name="bankName"
                                            type="text"
                                            placeholder="Enter your bank name"
                                            className="mt-1 border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="accountHolder" className="text-gray-700 font-medium">Account Holder Name</Label>
                                        <Input
                                            id="accountHolder"
                                            name="accountHolder"
                                            type="text"
                                            placeholder="Enter account holder name"
                                            className="mt-1 border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <Label htmlFor="accountNumber" className="text-gray-700 font-medium">Account Number</Label>
                                        <Input
                                            id="accountNumber"
                                            name="accountNumber"
                                            type="text"
                                            placeholder="Enter your account number"
                                            className="mt-1 border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="ifscCode" className="text-gray-700 font-medium">IFSC Code</Label>
                                        <Input
                                            id="ifscCode"
                                            name="ifscCode"
                                            type="text"
                                            placeholder="Enter IFSC code"
                                            className="mt-1 border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-6">
                                    <div>
                                        <Label htmlFor="upiId" className="text-gray-700 font-medium">UPI ID (Optional)</Label>
                                        <Input
                                            id="upiId"
                                            name="upiId"
                                            type="text"
                                            placeholder="Enter UPI ID (e.g., username@upi)"
                                            className="mt-1 border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-6">
                                    <div>
                                        <Label htmlFor="paymentMethod" className="text-gray-700 font-medium">Preferred Payment Method</Label>
                                        <Select>
                                            <SelectTrigger className="mt-1 border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]">
                                                <SelectValue placeholder="Select preferred payment method" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="bank-transfer">Bank Transfer</SelectItem>
                                                <SelectItem value="upi">UPI Payment</SelectItem>
                                                <SelectItem value="cheque">Cheque</SelectItem>
                                                <SelectItem value="cash">Cash</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-6">
                                    <div>
                                        <Label htmlFor="taxId" className="text-gray-700 font-medium">GST/Tax ID (Optional)</Label>
                                        <Input
                                            id="taxId"
                                            name="taxId"
                                            type="text"
                                            placeholder="Enter GST/Tax ID if applicable"
                                            className="mt-1 border-gray-300 focus:border-[#5D8C68] focus:ring-[#5D8C68]"
                                        />
                                    </div>
                                </div>

                                <div className="flex justify-end space-x-4 pt-6">
                                    <Button variant="outline" type="button" onClick={prevStep}>
                                        Back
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
                                        <p className="text-gray-600">Please review all the information before submitting your profile</p>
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
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                        <div>
                                            <span className="text-sm text-gray-500">ID Type:</span>
                                            <p className="font-medium">Aadhaar Card</p>
                                        </div>
                                        <div>
                                            <span className="text-sm text-gray-500">ID Number:</span>
                                            <p className="font-medium">XXXX XXXX XXXX</p>
                                        </div>
                                        <div>
                                            <span className="text-sm text-gray-500">Issue Date:</span>
                                            <p className="font-medium">2020-05-15</p>
                                        </div>
                                        <div>
                                            <span className="text-sm text-gray-500">Expiry Date:</span>
                                            <p className="font-medium">2030-05-15</p>
                                        </div>
                                    </div>
                                    <div>
                                        <span className="text-sm text-gray-500">Documents Uploaded:</span>
                                        <p className="font-medium mt-1">Front and back of Aadhaar card</p>
                                    </div>
                                </div>

                                <div className="bg-[#F8F5ED] rounded-lg p-6 mt-6">
                                    <h3 className="font-bold text-lg mb-4">Payment Details</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                        <div>
                                            <span className="text-sm text-gray-500">Bank Name:</span>
                                            <p className="font-medium">State Bank of India</p>
                                        </div>
                                        <div>
                                            <span className="text-sm text-gray-500">Account Holder:</span>
                                            <p className="font-medium">Alex Johnson</p>
                                        </div>
                                        <div>
                                            <span className="text-sm text-gray-500">Account Number:</span>
                                            <p className="font-medium">XXXX XXXX XXXX XXXX</p>
                                        </div>
                                        <div>
                                            <span className="text-sm text-gray-500">IFSC Code:</span>
                                            <p className="font-medium">SBIN0001234</p>
                                        </div>
                                        <div>
                                            <span className="text-sm text-gray-500">UPI ID:</span>
                                            <p className="font-medium">alexjohnson@ybl</p>
                                        </div>
                                        <div>
                                            <span className="text-sm text-gray-500">Payment Method:</span>
                                            <p className="font-medium">Bank Transfer</p>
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
                                        {loading ? 'Submitting...' : 'Complete Profile'}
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