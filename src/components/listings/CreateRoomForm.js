import React, { useState, useRef } from 'react';
import { createRoom, getUploadUrl } from '../../api/listingService';
import './CreateForm.css';
import { useLoadScript, Autocomplete } from '@react-google-maps/api';

const libraries = ['places'];

const CreateRoomForm = () => {
    const [title, setTitle] = useState('');
    const [rent, setRent] = useState('');
    const [facilities, setFacilities] = useState('');
    const [location, setLocation] = useState(null);
    const [address, setAddress] = useState("");
    const [message, setMessage] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);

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

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
            setSelectedFile(file);
        } else {
            setSelectedFile(null);
        }
    };

    const handleSubmit = async (e) => { /* ... Adhi sarkha, yala badlu naka ... */ };

    if (loadError) return "Error loading maps";
    if (!isLoaded) return "Loading Maps...";

    return (
        <div className="create-form-card">
            <h3>Create a New Room Listing</h3>
            <form onSubmit={handleSubmit}>
                
                {/* --- GAYAB ZALELE INPUT FIELDS PARAT ADD KARA --- */}
                <div className="form-group">
                    <label>Title</label>
                    <input type="text" placeholder="e.g., 'Single Room near FC College'" value={title} onChange={e => setTitle(e.target.value)} required />
                </div>

                <div className="form-group">
                    <label>Location</label>
                    <Autocomplete
                        onLoad={(ref) => (searchBoxRef.current = ref)}
                        onPlaceChanged={handlePlaceSelect}
                    >
                        <input type="text" placeholder="Search for location" value={address} onChange={(e) => setAddress(e.target.value)} required />
                    </Autocomplete>
                </div>
                
                <div className="form-group">
                    <label>Rent per month</label>
                    <input type="number" placeholder="e.g., 8000" value={rent} onChange={e => setRent(e.target.value)} required />
                </div>

                <div className="form-group">
                    <label>Facilities</label>
                    <input type="text" placeholder="comma separated, e.g., Wi-Fi, AC" value={facilities} onChange={e => setFacilities(e.target.value)} required />
                </div>
                {/* --------------------------------------------------- */}

                <div className="form-group">
                    <label>Listing Image</label>
                    <input type="file" accept="image/png, image/jpeg" onChange={handleFileChange} required />
                </div>

                <button type="submit" className="btn-primary" disabled={isUploading}>
                    {isUploading ? 'Saving...' : 'Create Room'}
                </button>
            </form>
            {message && <p>{message}</p>}
        </div>
    );
};

export default CreateRoomForm;