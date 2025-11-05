import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { createRoom, getUploadUrl } from '../../api/listingService';
import toast from 'react-hot-toast';
import './CreateForm.css';
import { useLoadScript, Autocomplete } from '@react-google-maps/api';
import { FaWifi, FaBolt, FaTint, FaShower, FaTshirt, FaCar, FaBed, FaLaptopHouse, FaShieldAlt, FaPlus, FaSnowflake } from 'react-icons/fa';
import { FaKitchenSet } from 'react-icons/fa6';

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
    { key: 'kitchen', name: 'Kitchen', icon: FaKitchenSet },
];

const CreateRoomForm = () => {
    const navigate = useNavigate();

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
    const [gender, setGender] = useState('any');
    const [roomType, setRoomType] = useState('single');
    const [bathroom, setBathroom] = useState('shared');
    const [lightBillIncluded, setLightBillIncluded] = useState(false);

    const { isLoaded, loadError } = useLoadScript({
        googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY,
        libraries,
    });

    const handlePlaceSelect = () => {
        const place = searchBoxRef.current.getPlace();
        if (place && place.geometry) {
            setAddress(place.formatted_address);
            setLocation({
                lat: place.geometry.location.lat(),
                lng: place.geometry.location.lng(),
            });
        }
    };

    const handleFacilityToggle = (key) => {
        setSelectedFacilities(prev =>
            prev.includes(key) ? prev.filter(f => f !== key) : [...prev, key]
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!location || !coverPhoto) {
            toast.error('Please select a location and a cover photo.');
            return;
        }
        setIsLoading(true);

        try {
            // --- Step 1: Cover Photo la S3 var Upload Karne ---
            toast.loading('Uploading cover photo...');
            const { uploadUrl: coverUploadUrl, imageUrl: finalCoverUrl } = await getUploadUrl(coverPhoto.type, 'rooms');
            await fetch(coverUploadUrl, { method: 'PUT', body: coverPhoto, headers: { 'Content-Type': coverPhoto.type } });

            await fetch(coverUploadUrl, {
                method: 'PUT',
                body: coverPhoto,
                headers: { 'Content-Type': coverPhoto.type }
            });

            // --- Step 2: Baki chya Photos na S3 var Upload Karne ---
            let finalOtherUrls = [];
            if (otherPhotos.length > 0) {
                toast.loading(`Uploading ${otherPhotos.length} more photos...`);
                finalOtherUrls = await Promise.all(
                    otherPhotos.map(async (photo) => {
                        const { uploadUrl, imageUrl } = await getUploadUrl(photo.type, 'rooms');
                        await fetch(uploadUrl, { method: 'PUT', body: photo, headers: { 'Content-Type': photo.type } });
                        return imageUrl; // Fakt final URL return kara
                    })
                );
            }

            // --- Step 3: Sarva URLs milalyavar, DynamoDB madhe entry Create Karne ---
            toast.loading('Saving listing details...');
            const roomData = {
                title, rent: Number(rent), description, address,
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

            await createRoom(roomData);

            toast.dismiss(); // Sarva loading toasts band kara
            toast.success('Your listing has been submitted for approval.');
            // ... (form clear logic) ...
            navigate('/dashboard');

        } catch (error) {
            toast.dismiss();
            toast.error(error.message || 'Failed to create room. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    if (loadError) return "Error loading maps";
    if (!isLoaded) return "Loading Maps...";

    return (
        <div className="full-form-page">
            <form onSubmit={handleSubmit} className="create-room-grid">
                {/* LEFT COLUMN: Image Uploads */}
                <div className="left-column-media">
                    <div className="image-upload-card cover-photo-card">
                        {coverPhoto ? (
                            <img src={URL.createObjectURL(coverPhoto)} alt="Cover preview" className="image-preview" />
                        ) : (
                            <>
                                <FaPlus size={30} />
                                <p>Add Cover Photo</p>
                            </>
                        )}
                        <input type="file" onChange={(e) => setCoverPhoto(e.target.files[0])} accept="image/*" required />
                    </div>
                    <div className="image-upload-card more-photos-card">
                        {otherPhotos.length > 0 ? (
                            <div className="more-photos-preview">
                                {otherPhotos.map((photo, index) => (
                                    <img key={index} src={URL.createObjectURL(photo)} alt={`Preview ${index + 1}`} />
                                ))}
                            </div>
                        ) : (
                            <>
                                <FaPlus size={30} />
                                <p>Add More Photos</p>
                            </>
                        )}
                        <input type="file" multiple onChange={(e) => setOtherPhotos(Array.from(e.target.files))} accept="image/*" />
                    </div>
                </div>

                {/* RIGHT COLUMN: Form Fields */}
                <div className="right-column-fields">
                    {/* Title */}
                    <div className="form-group">
                        <label className="input-label">Title</label>
                        <input type="text" placeholder="e.g., 'Spacious room near university'" value={title} onChange={e => setTitle(e.target.value)} required />
                    </div>

                    {/* Location */}
                    <div className="form-group">
                        <label className="input-label">Location Address</label>
                        <Autocomplete onLoad={(ref) => (searchBoxRef.current = ref)} onPlaceChanged={handlePlaceSelect}>
                            <input type="text" placeholder="Search for address" value={address} onChange={(e) => setAddress(e.target.value)} required />
                        </Autocomplete>
                    </div>

                    {/* Rent */}
                    <div className="form-group">
                        <label className="input-label">Rent per month (₹)</label>
                        <input type="number" placeholder="e.g., 8500" value={rent} onChange={e => setRent(e.target.value)} required />
                    </div>

                    {/* Gender */}
                    <div className="form-group">
                        <label className="input-label">Gender Preference</label>
                        <div className="radio-group">
                            <label><input type="radio" value="boys" checked={gender === 'boys'} onChange={(e) => setGender(e.target.value)} /> Boys</label>
                            <label><input type="radio" value="girls" checked={gender === 'girls'} onChange={(e) => setGender(e.target.value)} /> Girls</label>
                            <label><input type="radio" value="any" checked={gender === 'any'} onChange={(e) => setGender(e.target.value)} /> Any</label>
                        </div>
                    </div>

                    {/* --- ROOM TYPE & BATHROOM (Ekach line madhe) --- */}
                    <div className="form-group-row">
                        <div className="form-group">
                            <label className="input-label">Room Type / Sharing</label>
                            <select value={roomType} onChange={(e) => setRoomType(e.target.value)} className="form-select">
                                <option value="single">Single Occupancy</option>
                                <option value="double">Double Sharing</option>
                                <option value="triple">Triple Sharing</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="input-label">Bathroom</label>
                            <div className="radio-group">
                                <label><input type="radio" value="attached" checked={bathroom === 'attached'} onChange={(e) => setBathroom(e.target.value)} /> Attached</label>
                                <label><input type="radio" value="shared" checked={bathroom === 'shared'} onChange={(e) => setBathroom(e.target.value)} /> Shared</label>
                            </div>
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="input-label">Light Bill Included in Rent?</label>
                        <div className="radio-group">
                            <label><input type="radio" value="yes" checked={lightBillIncluded === true} onChange={() => setLightBillIncluded(true)} /> Yes</label>
                            <label><input type="radio" value="no" checked={lightBillIncluded === false} onChange={() => setLightBillIncluded(false)} /> No</label>
                        </div>
                    </div>
                    
                    {/* Facilities Section */}
                    <div className="form-group">
                        <label className="input-label">Facilities:</label>
                        <div className="facility-select-grid">
                            {FACILITY_OPTIONS.map(opt => (
                                <div
                                    key={opt.key}
                                    className={`facility-option ${selectedFacilities.includes(opt.key) ? 'selected' : ''}`}
                                    onClick={() => handleFacilityToggle(opt.key)}
                                >
                                    <div className="facility-icon-wrapper">{opt.icon({ size: 24 })}</div>
                                    <p>{opt.name}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Description Area */}
                    <div className="form-group description-group">
                        <label className="input-label">Add Description:</label>
                        <textarea
                            placeholder="Provide a detailed description of the room and amenities..."
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            rows="5"
                        />
                    </div>

                    {/* Action Buttons */}
                    <div className="form-actions-row">
                        <button type="submit" className="btn-action create-btn" disabled={isLoading}>
                            {isLoading ? 'Submitting...' : 'Create Room'}
                        </button>
                        {/* <<< CORRECTED navigation call >>> */}
                        <button type="button" className="btn-action cancel-btn" onClick={() => navigate('/dashboard')}>Cancel</button>
                    </div>
                </div>
            </form>

        </div>
    );
};

export default CreateRoomForm;