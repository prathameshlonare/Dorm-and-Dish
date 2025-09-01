import React, { useState, useRef } from 'react';
import { createRoom } from '../../api/listingService';
import './CreateForm.css';
// Google Maps sathi imports
import { useLoadScript, Autocomplete } from '@react-google-maps/api';

const libraries = ['places']; // Places API enable kara

const CreateRoomForm = () => {
    const [title, setTitle] = useState('');
    const [rent, setRent] = useState('');
    const [facilities, setFacilities] = useState('');
    const [message, setMessage] = useState('');

    // Location sathi navin state
    const [location, setLocation] = useState(null); // { lat, lng }
    const [address, setAddress] = useState("");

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

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!location) {
            setMessage('Please select a valid location from the search box.');
            return;
        }
        setMessage('');
        try {
            const roomData = {
                title,
                rent: Number(rent),
                facilities: facilities.split(',').map(f => f.trim()),
                location: { lat: location.lat, long: location.lng }, // DynamoDB sathi long vapra
                address: address // Navin address field
            };
            await createRoom(roomData);
            setMessage('Room created successfully!');
            // Form clear kara
            setTitle(''); setRent(''); setFacilities(''); setAddress('');
        } catch (error) {
            setMessage('Failed to create room. Please try again.');
        }
    };

    if (loadError) return "Error loading maps";
    if (!isLoaded) return "Loading Maps...";

    return (
        <div className="create-form-card">
            <h3>Create a New Room Listing</h3>
            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} required />
                
                {/* NAVIN LOCATION SEARCH BOX */}
                <Autocomplete
                    onLoad={(ref) => (searchBoxRef.current = ref)}
                    onPlaceChanged={handlePlaceSelect}
                >
                    <input
                        type="text"
                        placeholder="Search for location (e.g., 'FC Road, Pune')"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        required
                    />
                </Autocomplete>

                <input type="number" placeholder="Rent per month" value={rent} onChange={e => setRent(e.target.value)} required />
                <input type="text" placeholder="Facilities (comma separated)" value={facilities} onChange={e => setFacilities(e.target.value)} required />
                <button type="submit" className="btn-primary">Create Room</button>
            </form>
            {message && <p>{message}</p>}
        </div>
    );
};

export default CreateRoomForm;