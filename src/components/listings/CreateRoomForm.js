import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { createRoom } from '../../api/listingService';
import './CreateForm.css';
// Google Maps sathi imports
import { useLoadScript, Autocomplete } from '@react-google-maps/api';
// Facilities Icons
import { FaWifi, FaBolt, FaTint, FaShower, FaTshirt, FaCar, FaBed, FaLaptopHouse, FaShieldAlt, FaPlus, FaSnowflake } from 'react-icons/fa';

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
];

const CreateRoomForm = () => {
    const navigate = useNavigate();
    const [title, setTitle] = useState('');
    const [rent, setRent] = useState('');
    const [description, setDescription] = useState('');
    const [message, setMessage] = useState(null);
    const [location, setLocation] = useState(null);
    const [address, setAddress] = useState("");
    const [selectedFacilities, setSelectedFacilities] = useState([]);
    const [coverPhoto, setCoverPhoto] = useState(null);
    const [otherPhotos, setOtherPhotos] = useState([]);
    const searchBoxRef = useRef(null);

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
            setMessage({ type: 'error', text: 'Please select a location and a cover photo.' });
            return;
        }
        setMessage(null);

        try {
            const formData = new FormData();

            // Append all text/number/boolean data as is
            formData.append('title', title);
            formData.append('rent', Number(rent));
            formData.append('description', description);
            formData.append('address', address);
            
            // <<< IMPORTANT: Stringify arrays and objects before appending >>>
            formData.append('facilities', JSON.stringify(selectedFacilities));
            formData.append('location', JSON.stringify({ lat: location.lat, long: location.lng }));
            
            // Append files
            if (coverPhoto) {
                formData.append('coverPhoto', coverPhoto);
            }

            otherPhotos.forEach(photo => {
                formData.append('otherPhotos', photo);
            });

            // Pass the FormData object to the updated API service function
            await createRoom(formData); 
            
            setMessage({ type: 'success', text: 'Room created successfully!' });
            // ... (clear form) ...
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to create room. Please try again.' });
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
                        <FaPlus size={30} />
                        <p>Add Cover Photo</p>
                        <input type="file" onChange={(e) => setCoverPhoto(e.target.files[0])} accept="image/*" required />
                    </div>
                    <div className="image-upload-card more-photos-card">
                        <FaPlus size={30} />
                        <p>Add More Photos</p>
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
                        <button type="submit" className="btn-action create-btn">Create Room</button>
                        {/* <<< CORRECTED navigation call >>> */}
                        <button type="button" className="btn-action cancel-btn" onClick={() => navigate('/dashboard')}>Cancel</button>
                    </div>
                </div>
            </form>

            {message && <p className={`message ${message.type === 'success' ? 'success-message' : 'error-message'}`}>{message.text}</p>}
        </div>
    );
};

export default CreateRoomForm;