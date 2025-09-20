import React, { useState, useRef, useCallback } from 'react';
import { createRoom, getUploadUrl } from '../../api/listingService';
import './CreateForm.css';
import { useLoadScript, Autocomplete } from '@react-google-maps/api';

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

    // --- Google Maps Script Loading ---
    const { isLoaded, loadError } = useLoadScript({
        googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY,
        libraries,
    });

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
        </div>
    );
};

export default CreateRoomForm;