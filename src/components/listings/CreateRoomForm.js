<<<<<<< HEAD
import React, { useState, useRef, useCallback } from 'react';
import { createRoom, getUploadUrl } from '../../api/listingService';
import './CreateForm.css';
=======
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createRoom, getUploadUrl } from '../../api/listingService';
import { toast } from "sonner";
>>>>>>> temp-changes
import { useLoadScript, Autocomplete } from '@react-google-maps/api';
import { FaWifi, FaBolt, FaTint, FaShower, FaTshirt, FaCar, FaBed, FaLaptopHouse, FaShieldAlt, FaPlus, FaSnowflake, FaTimes, FaRupeeSign, FaBath, FaInfoCircle } from 'react-icons/fa';
import { FaKitchenSet } from 'react-icons/fa6';
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Textarea } from "../../components/ui/textarea";
import { cn } from "../../lib/utils";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "../../components/ui/dialog";

<<<<<<< HEAD
// Define libraries required for Google Maps (only 'places' for Autocomplete)
const libraries = ['places'];

const CreateRoomForm = () => {
    // --- State Variables ---
    const [title, setTitle] = useState('');
    const [rent, setRent] = useState('');
    const [facilities, setFacilities] = useState('');

    // State for Google Maps location data
    const [location, setLocation] = useState(null); // { lat: number, lng: number }
    const [address, setAddress] = useState(''); // Human-readable address string

    // State for file upload
    const [selectedFile, setSelectedFile] = useState(null);

    // State for form submission status and messages
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(''); // To display specific error messages

    // --- Refs ---
    // Ref for Google Maps Autocomplete instance
    const autocompleteRef = useRef(null);
    // Ref to reset the file input field programmatically
    const fileInputRef = useRef(null);
=======
const libraries = ['places'];

const FACILITY_OPTIONS = [
    { key: 'wifi', name: 'WiFi', icon: FaWifi },
    { key: 'electricity', name: '24/7 Electricity', icon: FaBolt },
    { key: 'mineral_water', name: 'Mineral Water', icon: FaTint },
    { key: 'hot_water', name: 'Hot/Cold Water', icon: FaShower },
    { key: 'laundry', name: 'Laundry', icon: FaTshirt },
    { key: 'ac', name: 'AC', icon: FaSnowflake },
    { key: 'parking', name: 'Parking', icon: FaCar },
    { key: 'bed', name: 'Bed', icon: FaBed },
    { key: 'study_table', name: 'Study Table', icon: FaLaptopHouse },
    { key: 'security', name: 'Security', icon: FaShieldAlt },
    { key: 'kitchen', name: 'Kitchen', icon: FaKitchenSet }
];

const CustomRadioToggle = ({ label, isActive, onClick, icon: Icon }) => (
    <div
        onClick={onClick}
        className={cn(
            "flex items-center gap-2 p-3 rounded-xl border-2 transition-all cursor-pointer shadow-md",
            isActive
                ? "border-amber-500 bg-gradient-to-r from-green-600 to-green-700 text-white scale-[1.03]"
                : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
        )}
    >
        <div className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center",
            isActive ? "bg-white" : "bg-gray-100"
        )}>
            <Icon size={18} className={isActive ? "text-green-600" : "text-gray-600"} />
        </div>
        <p className="font-bold text-lg">{label}</p>
    </div>
);

const CreateRoomForm = () => {
    const navigate = useNavigate();

    // Basic States
    const [title, setTitle] = useState('');
    const [rent, setRent] = useState('');
    const [description, setDescription] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [location, setLocation] = useState(null);
    const [address, setAddress] = useState("");
    const [selectedFacilities, setSelectedFacilities] = useState([]);
    const [coverPhoto, setCoverPhoto] = useState(null);
    const [otherPhotos, setOtherPhotos] = useState([]);
    const searchBoxRef = useRef(null);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);

    // Navin States
    const [roomType, setRoomType] = useState('single');
    const [gender, setGender] = useState('any');
    const [lightBillIncluded, setLightBillIncluded] = useState(true);
    const [bathroom, setBathroom] = useState('attached');

// Preview States
    const [coverPhotoPreview, setCoverPhotoPreview] = useState(null);
    const [otherPhotosPreviews, setOtherPhotosPreviews] = useState([]);

    // Cleanup object URLs to prevent memory leaks
    useEffect(() => {
        return () => {
            if (coverPhotoPreview) {
                URL.revokeObjectURL(coverPhotoPreview);
            }
            otherPhotosPreviews.forEach(url => URL.revokeObjectURL(url));
        };
    }, [coverPhotoPreview, otherPhotosPreviews]);
>>>>>>> temp-changes

    // --- Google Maps Script Loading ---
    const { isLoaded, loadError } = useLoadScript({
        googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY,
        libraries,
    });

<<<<<<< HEAD
    // --- Handlers ---

    // Callback function for Google Maps Autocomplete when a place is selected
    const handlePlaceSelect = useCallback(() => {
        if (autocompleteRef.current) {
            const place = autocompleteRef.current.getPlace();
            if (place && place.geometry && place.geometry.location) {
                // Set the formatted address and geographical coordinates
                setAddress(place.formatted_address || '');
                setLocation({
                    lat: place.geometry.location.lat(),
                    lng: place.geometry.location.lng(),
                });
                setError(''); // Clear any previous location error
            } else {
                setError('Could not retrieve details for the selected location.');
                setLocation(null);
                setAddress('');
            }
        }
    }, []); // No dependencies, so it's stable

    // Handle changes to the file input
    const handleFileChange = (e) => {
        const file = e.target.files?.[0]; // Added optional chaining
        if (file) {
            // Enhanced file validation
            const maxSizeInMB = 5; // 5MB limit
            const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
            
            if (!file.type.startsWith('image/')) {
                setSelectedFile(null);
                setError('Please select a valid image file (e.g., .jpg, .png, .webp).');
                return;
            }
            
            if (file.size > maxSizeInBytes) {
                setSelectedFile(null);
                setError(`File size must be less than ${maxSizeInMB}MB. Selected file is ${(file.size / 1024 / 1024).toFixed(2)}MB.`);
                return;
            }
            
            setSelectedFile(file);
            setError(''); // Clear any previous error
        } else {
            setSelectedFile(null);
            setError(''); // Clear error if no file is selected
=======
    const handleCoverPhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setCoverPhoto(file);
            setCoverPhotoPreview(URL.createObjectURL(file));
        }
    };

    const handleOtherPhotosChange = (e) => {
        const files = Array.from(e.target.files);

        // Check total photos after adding new ones
        if (otherPhotos.length + files.length > 6) {
            toast.error('You can only upload up to 6 additional photos');
            return;
        }

        setOtherPhotos(prev => [...prev, ...files]);
        const newPreviews = files.map(file => URL.createObjectURL(file));
        setOtherPhotosPreviews(prev => [...prev, ...newPreviews]);
    };

const removeOtherPhoto = (indexToRemove) => {
        // Revoke the URL of the removed photo to prevent memory leak
        const photoToRemove = otherPhotosPreviews[indexToRemove];
        if (photoToRemove) {
            URL.revokeObjectURL(photoToRemove);
        }
        
        setOtherPhotos(prev => prev.filter((_, index) => index !== indexToRemove));
        setOtherPhotosPreviews(prev => prev.filter((_, index) => index !== indexToRemove));
    };

    const handleFacilityToggle = (key) => {
        setSelectedFacilities(prev =>
            prev.includes(key) ? prev.filter(f => f !== key) : [...prev, key]
        );
    };

    const handlePlaceSelect = () => {
        const place = searchBoxRef.current.getPlace();
        if (place && place.geometry) {
            setAddress(place.formatted_address);
            setLocation({
                lat: place.geometry.location.lat(),
                lng: place.geometry.location.lng(),
            });
>>>>>>> temp-changes
        }
    };

    // --- Form Reset Logic ---
    const resetForm = () => {
        setTitle('');
        setRent('');
        setFacilities('');
        setAddress('');
        setLocation(null);
        setSelectedFile(null);
        setMessage('');
        setError('');

        // Reset the actual file input element
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    // --- Enhanced Validation ---
    const validateForm = () => {
        const errors = [];

        if (!title.trim()) errors.push('Title is required');
        if (!rent || isNaN(Number(rent)) || Number(rent) <= 0) {
            errors.push('Rent must be a positive number');
        }
        if (!facilities.trim()) errors.push('Facilities are required');
        if (!address.trim()) errors.push('Address is required');
        if (!location) errors.push('Please select a valid location from the suggestions');
        if (!selectedFile) errors.push('Please upload an image');

        // Additional validation for title length
        if (title.trim().length > 100) {
            errors.push('Title must be 100 characters or less');
        }

        // Validate facilities format
        const facilitiesList = facilities.split(',').map(f => f.trim()).filter(f => f !== '');
        if (facilitiesList.length === 0) {
            errors.push('Please provide at least one facility');
        }

        return errors;
    };

    // --- Form Submission Logic ---
    const handleSubmit = async (e) => {
<<<<<<< HEAD
        e.preventDefault(); // Prevent default browser form submission

        // --- Client-side Validation ---
        const validationErrors = validateForm();
        if (validationErrors.length > 0) {
            setError(validationErrors.join('. '));
            return;
        }

        setIsSubmitting(true);
        setMessage('Processing your listing...');
        setError(''); // Clear previous errors

        try {
            // Step 1: Request a secure upload URL from the backend
            setMessage('Step 1/3: Requesting secure upload link...');
            
            const uploadResponse = await getUploadUrl(selectedFile.type, 'rooms');
            
            if (!uploadResponse || !uploadResponse.uploadUrl || !uploadResponse.imageUrl) {
                throw new Error("Failed to get a valid upload URL from the server. Please try again.");
            }

            const { uploadUrl, imageUrl } = uploadResponse;

            // Step 2: Upload the image directly to AWS S3 using the received URL
            setMessage('Step 2/3: Uploading image...');
            
            const s3UploadResponse = await fetch(uploadUrl, {
                method: 'PUT', // Use PUT for direct S3 uploads
                body: selectedFile,
                headers: {
                    'Content-Type': selectedFile.type, // This header is crucial and must match the one used to generate the URL
                },
            });

            if (!s3UploadResponse.ok) {
                // Attempt to get more detailed error from S3 if available
                let errorBody = '';
                try {
                    errorBody = await s3UploadResponse.text();
                } catch (textError) {
                    console.warn('Could not read error response body:', textError);
                }
                
                console.error("S3 Upload Error:", errorBody);
                throw new Error(`Failed to upload image to S3. Status: ${s3UploadResponse.status}${errorBody ? `. Details: ${errorBody.substring(0, 200)}...` : ''}`);
            }

            // Step 3: Create the room listing in your database with the S3 image URL
            setMessage('Step 3/3: Saving listing details...');
            
            const facilitiesList = facilities.split(',').map(f => f.trim()).filter(f => f !== '');
            
            const roomData = {
                title: title.trim(),
                rent: Number(rent), // Ensure rent is stored as a number
                facilities: facilitiesList, // Already processed array
                location: { 
                    lat: location.lat, 
                    lng: location.lng // Fixed: was 'long', now 'lng' for consistency
                },
                address: address.trim(),
                imageUrl: imageUrl, // The public URL of the uploaded image
            };
            
            await createRoom(roomData); // API call to your backend

            // Success message and form reset
            setMessage('Room created successfully! It is now pending admin approval.');
            resetForm();

        } catch (err) {
            console.error("Error creating room:", err);
            
            // More specific error handling
            let errorMessage = 'An unknown error occurred.';
            
            if (err.message) {
                errorMessage = err.message;
            } else if (err.response?.data?.message) {
                errorMessage = err.response.data.message;
            } else if (err.response?.statusText) {
                errorMessage = `Server error: ${err.response.statusText}`;
            }
            
            setError(`Failed to create room: ${errorMessage}`);
            setMessage(''); // Clear general processing message
        } finally {
            setIsSubmitting(false); // Re-enable submit button
        }
    };

    // Handle manual address input (when user types instead of selecting from autocomplete)
    const handleAddressChange = (e) => {
        const newAddress = e.target.value;
        setAddress(newAddress);
        
        // If user is typing manually, clear the location coordinates
        // They need to select from autocomplete to get proper coordinates
        if (location && newAddress !== address) {
            setLocation(null);
        }
    };
=======
        e.preventDefault();
        if (!location || !coverPhoto) {
            toast.error('Please select a location and a cover photo.');
            return;
        }
        if (!title || !rent) {
            toast.error('Please fill in all required fields.');
            return;
        }

        setIsConfirmOpen(true);
    };

    const handleConfirmSubmit = async () => {
        setIsLoading(true);
        setIsConfirmOpen(false);

        try {
            // Upload cover photo
            toast.loading('Uploading cover photo...');
            const { uploadUrl: coverUploadUrl, imageUrl: finalCoverUrl } = await getUploadUrl(coverPhoto.type, 'rooms');
            await fetch(coverUploadUrl, {
                method: 'PUT',
                body: coverPhoto,
                headers: { 'Content-Type': coverPhoto.type }
            });

            // Upload other photos
            let finalOtherUrls = [];
            if (otherPhotos.length > 0) {
                toast.loading(`Uploading ${otherPhotos.length} additional photos...`);
                finalOtherUrls = await Promise.all(
                    otherPhotos.map(async (photo) => {
                        const { uploadUrl, imageUrl } = await getUploadUrl(photo.type, 'rooms');
                        await fetch(uploadUrl, {
                            method: 'PUT',
                            body: photo,
                            headers: { 'Content-Type': photo.type }
                        });
                        return imageUrl;
                    })
                );
            }

            // Prepare final data
            const roomData = {
                title,
                rent: Number(rent),
                description,
                address,
                facilities: selectedFacilities,
                location: { lat: location.lat, long: location.lng },
                cover_photo_url: finalCoverUrl,
                other_photos_urls: finalOtherUrls,
                // Navin fields
                gender,
                roomType,
                bathroom,
                lightBillIncluded
            };

            // Submit to backend
            toast.loading('Saving room details...');
            await createRoom(roomData);

toast.success('Your room listing has been submitted for approval!');
            navigate('/homepage');

        } catch (error) {
            toast.error(error.message || 'Failed to create room listing. Please try again.');
            console.error("Create Room Error:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const clearForm = () => {
        setTitle('');
        setRent('');
        setDescription('');
        setLocation(null);
        setAddress('');
        setSelectedFacilities([]);
        setCoverPhoto(null);
        setOtherPhotos([]);
        setCoverPhotoPreview(null);
        setOtherPhotosPreviews([]);
        setRoomType('single');
        setGender('any');
        setLightBillIncluded(true);
        setBathroom('attached');
    };

    if (loadError) return <div className="text-center py-12">Error loading maps</div>;
    if (!isLoaded) return <div className="text-center py-12">Loading Maps...</div>;
>>>>>>> temp-changes

    // --- Conditional Rendering for Google Maps Load State ---
    if (loadError) {
        return (
            <div className="create-form-card">
                <p className="form-error">
                    Error: Could not load Google Maps scripts. 
                    {process.env.NODE_ENV === 'development' && 
                        " Please check your REACT_APP_GOOGLE_MAPS_API_KEY environment variable."
                    }
                </p>
            </div>
        );
    }
    
    if (!isLoaded) {
        return (
            <div className="create-form-card">
                <p>Loading Maps Interface...</p>
            </div>
        );
    }

    // --- Render Form ---
    return (
<<<<<<< HEAD
        <div className="create-form-card">
            <h3>Create a New Room Listing</h3>
            <form onSubmit={handleSubmit} noValidate>
                <div className="form-group">
                    <label htmlFor="title">Title *</label>
                    <input
                        type="text"
                        id="title"
                        placeholder="e.g., 'Spacious room near university'"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                        maxLength={100}
                        aria-describedby="title-help"
                    />
                    <small id="title-help" className="form-text">
                        A concise and descriptive title for your room (max 100 characters).
                    </small>
                </div>

                <div className="form-group">
                    <label htmlFor="location-search">Location Address *</label>
                    {/* Autocomplete component for Google Places */}
                    <Autocomplete
                        onLoad={(autocomplete) => (autocompleteRef.current = autocomplete)}
                        onPlaceChanged={handlePlaceSelect}
                        options={{
                            types: ['address'], // Restrict to addresses only
                            componentRestrictions: { country: 'IN' }, // Adjust country as needed
                        }}
                    >
                        <input
                            type="text"
                            id="location-search"
                            placeholder="Search for the address"
                            value={address}
                            onChange={handleAddressChange}
                            required
                            aria-describedby="location-help"
                        />
                    </Autocomplete>
                    <small id="location-help" className="form-text">
                        Start typing an address, then select from the suggestions to get precise coordinates.
                    </small>
                    {location && (
                        <p className="form-success-info">
                            ✓ Selected Location: {address}
                        </p>
                    )}
                    {address && !location && (
                        <p className="form-warning-info">
                            Please select an address from the dropdown suggestions for accurate location mapping.
                        </p>
                    )}
                </div>

                <div className="form-group">
                    <label htmlFor="rent">Rent per month (₹) *</label>
                    <input
                        type="number"
                        id="rent"
                        placeholder="e.g., 8500"
                        value={rent}
                        onChange={(e) => setRent(e.target.value)}
                        required
                        min="1" // Rent should be at least 1
                        step="any" // Allows decimal values if needed
                        aria-describedby="rent-help"
                    />
                    <small id="rent-help" className="form-text">
                        The monthly rent amount in Indian Rupees. Please use numbers only.
                    </small>
                </div>

                <div className="form-group">
                    <label htmlFor="facilities">Facilities *</label>
                    <input
                        type="text"
                        id="facilities"
                        placeholder="Wi-Fi, AC, Hot Water, Parking, Furnished"
                        value={facilities}
                        onChange={(e) => setFacilities(e.target.value)}
                        required
                        aria-describedby="facilities-help"
                    />
                    <small id="facilities-help" className="form-text">
                        List amenities available, separated by commas. At least one facility is required.
                    </small>
                </div>

                <div className="form-group">
                    <label htmlFor="room-image">Listing Image *</label>
                    <input
                        type="file"
                        id="room-image"
                        accept="image/png, image/jpeg, image/jpg, image/webp" // Added jpg and more specific
                        onChange={handleFileChange}
                        ref={fileInputRef}
                        required
                        aria-describedby="image-help"
                    />
                    <small id="image-help" className="form-text">
                        Upload a clear photo of the room. Supported formats: PNG, JPEG, WebP. Max size: 5MB.
                    </small>
                    {selectedFile && (
                        <p className="form-success-info">
                            ✓ Image selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)}MB)
                        </p>
                    )}
                </div>

                {/* Display messages and errors */}
                {message && <p className="form-message success">{message}</p>}
                {error && <p className="form-message error">{error}</p>}

                <button type="submit" className="btn-primary" disabled={isSubmitting}>
                    {isSubmitting ? 'Saving...' : 'Create Room Listing'}
                </button>
            </form>
=======
        <div className="min-h-[calc(100vh-64px)] py-8 px-4 bg-[#d4c6a6]">
            {/* Header */}
            <div className="text-center mb-8">
                <h1 className="text-4xl md:text-5xl font-serif font-bold text-gray-800 mb-2">
                    Create Your Room Listing
                </h1>
                <p className="text-gray-600 max-w-2xl mx-auto">
                    Fill in the details below to create your room listing. All fields marked with * are required.
                </p>
            </div>

            {/* Main Form Container */}
            <div className="w-full max-w-full mx-auto px-4">
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden border-4 border-[#e9d29f]">
                    {/* Cover Photo Section */}
                    <div className="bg-gradient-to-r from-green-50 to-sky-50 py-6 px-4 md:px-6 border-b border-gray-200">
                        <div className="flex flex-col md:flex-row gap-6 items-center">
                            {/* Cover Photo */}
                            <div className="w-full flex flex-col items-center">
                                <div className="relative w-full h-72 md:h-96 bg-gray-100 rounded-2xl border-2 border-dashed border-gray-400 flex flex-col items-center justify-center overflow-hidden">
                                    {coverPhotoPreview ? (
                                        <>
                                            <img
                                                src={coverPhotoPreview}
                                                alt="Cover Preview"
                                                className="w-full h-full object-cover"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setCoverPhoto(null);
                                                    setCoverPhotoPreview(null);
                                                }}
                                                className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors"
                                            >
                                                <FaTimes size={14} />
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <input
                                                type="file"
                                                id="coverPhoto"
                                                className="sr-only"
                                                onChange={handleCoverPhotoChange}
                                                accept="image/*"
                                                max="6"
                                                required
                                            />
                                            <label
                                                htmlFor="coverPhoto"
                                                className="flex flex-col items-center justify-center w-full h-full cursor-pointer"
                                            >
                                                <FaPlus size={64} className="text-gray-400 mb-2" />
                                                <p className="text-gray-600 font-medium">Add Cover Photo</p>
                                                <p className="text-xs text-gray-500 mt-1">Recommended: 1200x800px</p>
                                            </label>
                                        </>
                                    )}
                                </div>
                                <p className="text-xs text-gray-500 mt-2 text-center">
                                    This will be the main photo for your listing. Make sure it's well-lit and shows your room clearly.
                                </p>
                            </div>

                            {/* Other Photos */}
                            {/* Other Photos - Full width */}
                            <div className="w-full">
                                <div className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-col">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="font-serif text-xl font-bold text-gray-800">Additional Photos</h3>
                                        <label
                                            htmlFor="otherPhotos"
                                            className="cursor-pointer transition-all bg-[#0a3d2e] text-white px-4 py-2 rounded-lg text-sm font-bold tracking-wide hover:brightness-110 hover:-translate-y-[1px] hover:border-b-[4px] active:border-b-[2px] active:brightness-90 active:translate-y-[1px] hover:shadow-xl hover:shadow-green-300/30 shadow-green-300/20 active:shadow-none border-b-[3px] border-[#33994c] flex items-center gap-1"
                                        >
                                            <FaPlus size={14} /> Add Photos
                                            <input
                                                type="file"
                                                id="otherPhotos"
                                                className="sr-only"
                                                multiple
                                                onChange={handleOtherPhotosChange}
                                                accept="image/*"
                                            />
                                        </label>
                                    </div>

                                    {otherPhotosPreviews.length > 0 ? (
                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 flex-1 min-h-[150px] overflow-y-auto pr-2">
                                            {otherPhotosPreviews.map((url, index) => (
                                                <div key={index} className="relative aspect-square rounded-lg overflow-hidden border border-gray-200">
                                                    <img
                                                        src={url}
                                                        alt={`Preview ${index}`}
                                                        className="w-full h-full object-cover"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => removeOtherPhoto(index)}
                                                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors"
                                                    >
                                                        <FaTimes size={12} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-500">
                                            <FaPlus size={32} className="mb-2 opacity-50" />
                                            <p>Add photos of your room, bathroom, common areas, and amenities</p>
                                        </div>
                                    )}

                                    <p className="text-xs text-gray-500 mt-3">
                                        You can add up to 6 additional photos. Show your room from different angles!
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Form Content - Two Column Layout */}
                    <div className="p-4 md:p-6">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Two Column Layout */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {/* Left Column - Room Details */}
                                <div className="space-y-4">
                                    {/* Room Configuration */}
                                    <div className="space-y-4">
                                        <h2 className="font-serif text-2xl font-bold text-gray-800 flex items-center gap-2">
                                            <span className="bg-green-100 text-green-800 rounded-full p-1">
                                                <FaBed size={20} />
                                            </span>
                                            Room Configuration
                                        </h2>

                                        {/* Room Type Selection */}
                                        <div className="space-y-1">
                                            <label className="font-serif text-lg font-bold text-gray-800 flex items-center gap-1">
                                                Room Type <span className="text-red-500">*</span>
                                            </label>
                                            <Select onValueChange={setRoomType} value={roomType} required>
                                                <SelectTrigger className="w-full border-2 focus:border-primary focus:ring-2 focus:ring-primary/20">
                                                    <SelectValue placeholder="Select room type" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="single">Single Occupancy</SelectItem>
                                                    <SelectItem value="double">Double Sharing</SelectItem>
                                                    <SelectItem value="triple">Triple Sharing</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        {/* Gender Selection */}
                                        <div className="space-y-1">
                                            <label className="font-serif text-lg font-bold text-gray-800 flex items-center gap-1">
                                                Gender Preference <span className="text-red-500">*</span>
                                            </label>
                                            <Select onValueChange={setGender} value={gender} required>
                                                <SelectTrigger className="w-full border-2 focus:border-primary focus:ring-2 focus:ring-primary/20">
                                                    <SelectValue placeholder="Select gender preference" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="any">Any Gender</SelectItem>
                                                    <SelectItem value="boys">Boys Only</SelectItem>
                                                    <SelectItem value="girls">Girls Only</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        {/* Bathroom Type */}
                                        <div className="space-y-3 pt-2">
                                            <label className="font-serif text-lg font-bold text-gray-800">
                                                Bathroom Type
                                            </label>
                                            <div className="flex flex-wrap gap-3">
                                                <CustomRadioToggle
                                                    label="Attached Bathroom"
                                                    isActive={bathroom === 'attached'}
                                                    onClick={() => setBathroom('attached')}
                                                    icon={FaShower}
                                                />
                                                <CustomRadioToggle
                                                    label="Shared Bathroom"
                                                    isActive={bathroom === 'shared'}
                                                    onClick={() => setBathroom('shared')}
                                                    icon={FaBath}
                                                />
                                            </div>
                                        </div>

                                        {/* Electricity Bill */}
                                        <div className="space-y-3 pt-2">
                                            <label className="font-serif text-lg font-bold text-gray-800">
                                                Electricity Bill
                                            </label>
                                            <div className="flex flex-wrap gap-3">
                                                <CustomRadioToggle
                                                    label="Included in Rent"
                                                    isActive={lightBillIncluded}
                                                    onClick={() => setLightBillIncluded(true)}
                                                    icon={FaBolt}
                                                />
                                                <CustomRadioToggle
                                                    label="Not Included"
                                                    isActive={!lightBillIncluded}
                                                    onClick={() => setLightBillIncluded(false)}
                                                    icon={FaBolt}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column - Basic Info & Facilities */}
                                <div className="space-y-4">
                                    {/* Basic Information */}
                                    <div className="space-y-4">
                                        <h2 className="font-serif text-2xl font-bold text-gray-800 flex items-center gap-2">
                                            <span className="bg-amber-100 text-amber-800 rounded-full p-1">
                                                <FaInfoCircle size={20} />
                                            </span>
                                            Basic Information
                                        </h2>

                                        <div className="space-y-4">
                                            <div className="space-y-1">
                                                <label className="font-serif text-lg font-bold text-gray-800 flex items-center gap-1">
                                                    Room Title <span className="text-red-500">*</span>
                                                </label>
                                                <Input
                                                    placeholder="e.g., Spacious AC Room near University"
                                                    value={title}
                                                    onChange={e => setTitle(e.target.value)}
                                                    required
                                                    className="border-2 focus:border-primary focus:ring-2 focus:ring-primary/20"
                                                />
                                            </div>

                                            <div className="space-y-1">
                                                <label className="font-serif text-lg font-bold text-gray-800 flex items-center gap-1">
                                                    Location Address <span className="text-red-500">*</span>
                                                </label>
                                                <Autocomplete
                                                    onLoad={(ref) => (searchBoxRef.current = ref)}
                                                    onPlaceChanged={handlePlaceSelect}
                                                >
                                                    <Input
                                                        placeholder="Search for your room address..."
                                                        value={address}
                                                        onChange={e => setAddress(e.target.value)}
                                                        required
                                                        className="border-2 focus:border-primary focus:ring-2 focus:ring-primary/20"
                                                    />
                                                </Autocomplete>
                                            </div>

                                            <div className="space-y-1">
                                                <label className="font-serif text-lg font-bold text-gray-800 flex items-center gap-1">
                                                    Description <span className="text-red-500">*</span>
                                                </label>
                                                <Textarea
                                                    placeholder="Describe your room, amenities, rules, nearby places, etc."
                                                    value={description}
                                                    onChange={e => setDescription(e.target.value)}
                                                    className="min-h-[120px] border-2 focus:border-primary focus:ring-2 focus:ring-primary/20"
                                                    required
                                                />
                                                <p className="text-xs text-gray-500">
                                                    Include details like room size, furniture, nearby landmarks, and any special rules.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Pricing Section */}
                                    <div className="space-y-4 pt-6 border-t border-gray-200">
                                        <h2 className="font-serif text-2xl font-bold text-gray-800 flex items-center gap-2">
                                            <span className="bg-rose-100 text-rose-800 rounded-full p-1">
                                                <FaRupeeSign size={20} />
                                            </span>
                                            Pricing Details
                                        </h2>

                                        <div className="space-y-1">
                                            <label className="font-serif text-lg font-bold text-gray-800 flex items-center gap-2">
                                                <span>💰</span> Monthly Rent (₹)
                                            </label>
                                            <div className="relative">
                                                <Input
                                                    type="number"
                                                    value={rent}
                                                    onChange={(e) => setRent(e.target.value)}
                                                    placeholder="8500"
                                                    className="pl-12 text-2xl font-bold text-gray-800 border-2 border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20"
                                                    required
                                                />
                                                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-bold text-lg">₹</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Facilities Section */}
                                    <div className="space-y-4 pt-6 border-t border-gray-200">
                                        <h2 className="font-serif text-2xl font-bold text-gray-800 flex items-center gap-2">
                                            <span className="bg-green-100 text-green-800 rounded-full p-1">
                                                <FaPlus size={20} />
                                            </span>
                                            Available Facilities
                                        </h2>

                                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                                            {FACILITY_OPTIONS.map(opt => {
                                                const Icon = opt.icon;
                                                return (
                                                    <div
                                                        key={opt.key}
                                                        onClick={() => handleFacilityToggle(opt.key)}
                                                        className={cn(
                                                            "flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all cursor-pointer",
                                                            selectedFacilities.includes(opt.key)
                                                                ? "border-green-500 bg-green-50 text-green-700 shadow-md scale-[1.02]"
                                                                : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                                                        )}
                                                    >
                                                        <div className={cn(
                                                            "w-10 h-10 rounded-full flex items-center justify-center mb-2",
                                                            selectedFacilities.includes(opt.key) ? "bg-green-100" : "bg-gray-100"
                                                        )}>
                                                            <Icon size={20} />
                                                        </div>
                                                        <p className="text-xs font-medium text-center">{opt.name}</p>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Form Actions */}
                            <div className="pt-6 border-t border-gray-200 flex flex-col sm:flex-row justify-between gap-4">
                                <div className="flex gap-3">
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        onClick={clearForm}
                                        className="bg-red-500 hover:bg-red-600 text-white font-semibold px-4 py-2"
                                    >
                                        Clear Form
                                    </Button>
                                </div>
                                <Button
                                    type="submit"
                                    className="bg-primary hover:bg-primary/90 font-bold text-lg px-8 py-3 shadow-lg"
                                    disabled={isLoading}
                                >
                                    {isLoading ? 'Creating...' : 'Create Room Listing'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            {/* Confirmation Modal */}
            <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-serif font-bold text-gray-800">
                            Confirm Room Listing
                        </DialogTitle>
                    </DialogHeader>

                    <div className="py-4 space-y-4">
                        <p className="text-gray-600">
                            You're about to submit your room listing for approval. Please review the details below:
                        </p>

                        <div className="space-y-3 bg-gray-50 p-4 rounded-lg">
                            <div className="flex justify-between">
                                <span className="font-medium">Room Title:</span>
                                <span>{title || 'Not provided'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="font-medium">Room Type:</span>
                                <span className="text-green-600 font-medium capitalize">{roomType}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="font-medium">Monthly Rent:</span>
                                <span className="font-bold text-primary">₹{rent}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="font-medium">Facilities:</span>
                                <span>{selectedFacilities.length} selected</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="font-medium">Photos:</span>
                                <span>{1 + otherPhotos.length} photos</span>
                            </div>
                        </div>

                        <div className="bg-amber-50 border-l-4 border-amber-400 p-3 rounded-r-lg">
                            <p className="text-sm text-amber-800 font-medium">
                                Note: Your listing will be reviewed by our team before going live. You'll receive an email notification once approved.
                            </p>
                        </div>
                    </div>

                    <DialogFooter className="gap-3">
                        <Button
                            variant="outline"
                            onClick={() => setIsConfirmOpen(false)}
                            className="border-gray-300 hover:bg-gray-50"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleConfirmSubmit}
                            className="bg-primary hover:bg-primary/90 min-w-[120px]"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Submitting...' : 'Confirm & Submit'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
>>>>>>> temp-changes
        </div>
    );
};

export default CreateRoomForm;