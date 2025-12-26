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
        businessName: '',
        businessType: 'pg',
        address: '',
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Left Side - Progress & Info */}
            <div className="md:col-span-1">
                <div className="bg-[#F8F9FA] rounded-xl p-6">
                    <div className="flex items-center mb-6">
                        <div className="w-16 h-16 rounded-full bg-[#5D8C68]/10 flex items-center justify-center">
                            <span className="text-2xl text-[#5D8C68]">O</span>
                        </div>
                        <div className="ml-4">
                            <h3 className="font-bold">{formData.firstName || 'New'} {formData.lastName || 'Owner'}</h3>
                            <p className="text-sm text-gray-500">Property Owner</p>
                        </div>
                    </div>

                    <div className="mb-6">
                        <h4 className="font-medium mb-2">Profile Completion</h4>
                        <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                            <div 
                                className="bg-[#5D8C68] h-2 rounded-full"
                                style={{ width: `${step * 33.3}%` }}
                            ></div>
                        </div>
                        <p className="text-sm text-gray-500">{step * 33.3}% complete</p>
                    </div>

                    <div className="space-y-3">
                        <div className={`flex items-center p-3 rounded-lg ${step === 1 ? 'bg-[#5D8C68]/10 text-[#5D8C68]' : 'text-gray-600'}`}>
                            <div className="w-2 h-2 rounded-full bg-current mr-2"></div>
                            <span>Business Details</span>
                        </div>
                        <div className={`flex items-center p-3 rounded-lg ${step === 2 ? 'bg-[#5D8C68]/10 text-[#5D8C68]' : 'text-gray-600'}`}>
                            <div className="w-2 h-2 rounded-full bg-current mr-2"></div>
                            <span>Property Details</span>
                        </div>
                        <div className={`flex items-center p-3 rounded-lg ${step === 3 ? 'bg-[#5D8C68]/10 text-[#5D8C68]' : 'text-gray-600'}`}>
                            <div className="w-2 h-2 rounded-full bg-current mr-2"></div>
                            <span>Listing Setup</span>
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
                                <Label htmlFor="businessName">Business Name</Label>
                                <Input
                                    id="businessName"
                                    name="businessName"
                                    value={formData.businessName}
                                    onChange={handleChange}
                                    required
                                    className="mt-1"
                                />
                            </div>
                            <div>
                                <Label htmlFor="businessType">Business Type</Label>
                                <Select 
                                    value={formData.businessType}
                                    onValueChange={(value) => setFormData({...formData, businessType: value})}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="Select business type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="pg">PG/Hostel</SelectItem>
                                        <SelectItem value="mess">Tiffin Service</SelectItem>
                                        <SelectItem value="both">Both</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <Label>Business Address</Label>
                                <Textarea
                                    value={formData.address}
                                    onChange={handleChange}
                                    placeholder="Enter your business address"
                                    required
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
                                Next: Property Details
                            </Button>
                        </div>
                    </form>
                )}

                {step === 2 && (
                    <div className="space-y-6">
                        <h2 className="text-xl font-bold mb-4">Property Details</h2>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label>Property Type</Label>
                                <Select>
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="Select property type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="independent">Independent House</SelectItem>
                                        <SelectItem value="apartment">Apartment</SelectItem>
                                        <SelectItem value="building">Building</SelectItem>
                                        <SelectItem value="shared">Shared House</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label>Number of Rooms</Label>
                                <Input type="number" className="mt-1" />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <Label>Room Types Available</Label>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {['single', 'double', 'triple', 'shared'].map((type) => (
                                        <Badge
                                            key={type}
                                            variant={formData.roomTypes.includes(type) ? "default" : "outline"}
                                            className="cursor-pointer"
                                            onClick={() => handleRoomTypeChange(type)}
                                        >
                                            {type.charAt(0).toUpperCase() + type.slice(1)}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <Label>Key Amenities</Label>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {['ac', 'wifi', 'attached-bathroom', 'kitchen', 'laundry', 'security'].map((amenity) => (
                                        <Badge
                                            key={amenity}
                                            variant={formData.amenities.includes(amenity) ? "default" : "outline"}
                                            className="cursor-pointer"
                                            onClick={() => handleAmenityChange(amenity)}
                                        >
                                            {amenity.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label>Maximum Occupancy</Label>
                                <Input type="number" className="mt-1" />
                            </div>
                            <div>
                                <Label>Preferred Student Gender</Label>
                                <Select>
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="Select gender" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="boys">Boys Only</SelectItem>
                                        <SelectItem value="girls">Girls Only</SelectItem>
                                        <SelectItem value="any">Any</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <Label>Special Features</Label>
                                <Textarea 
                                    placeholder="E.g., 24/7 Security, Common Area, Parking"
                                    className="mt-1"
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
                                Next: Listing Setup
                            </Button>
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-6">
                        <h2 className="text-xl font-bold mb-4">Listing Setup</h2>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label>Listing Type</Label>
                                <Select>
                                    <SelectTrigger className="mt-1">
                                        <SelectValue placeholder="Select listing type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="room">Room Listing</SelectItem>
                                        <SelectItem value="mess">Tiffin Listing</SelectItem>
                                        <SelectItem value="both">Both</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label>Listing Title</Label>
                                <Input className="mt-1" placeholder="E.g., 'Spacious Double Room in Kothrud'" />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label>Price (per month)</Label>
                                <Input type="number" className="mt-1" />
                            </div>
                            <div>
                                <Label>Security Deposit</Label>
                                <Input type="number" className="mt-1" />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <Label>Listing Description</Label>
                                <Textarea 
                                    placeholder="Describe your property and what makes it special"
                                    className="mt-1"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <Label>Photos</Label>
                                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                                    <div className="text-4xl mb-2">📸</div>
                                    <p className="text-gray-600 mb-2">Drag and drop your photos here</p>
                                    <Button variant="outline" className="mt-2">
                                        Browse Files
                                    </Button>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-between mt-8">
                            <Button variant="outline" type="button" onClick={prevStep}>
                                Back
                            </Button>
                            <Button 
                                type="button" 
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

export default OwnerProfileForm;