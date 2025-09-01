import React, { useState, useRef } from 'react';
import { createMess } from '../../api/listingService';
import './CreateForm.css';
import { useLoadScript, Autocomplete } from '@react-google-maps/api';

const libraries = ['places'];

const CreateMessForm = () => {
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [menu, setMenu] = useState('');
    const [message, setMessage] = useState('');
    
    // Location sathi navin state
    const [location, setLocation] = useState(null);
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
            const messData = {
                name,
                price_per_month: Number(price),
                menu: { details: menu },
                location: { lat: location.lat, long: location.lng },
                address: address,
            };
            await createMess(messData);
            setMessage('Mess service created successfully! It is pending for admin approval.');
            setName(''); setPrice(''); setMenu(''); setAddress('');
        } catch (error) {
            setMessage('Failed to create mess service. Please try again.');
        }
    };

    if (loadError) return "Error loading maps";
    if (!isLoaded) return "Loading Maps...";

    return (
        <div className="create-form-card">
            <h3>Create a New Mess Service</h3>
            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Mess/Tiffin Service Name" value={name} onChange={e => setName(e.target.value)} required />
                
                {/* NAVIN LOCATION SEARCH BOX */}
                <Autocomplete
                    onLoad={(ref) => (searchBoxRef.current = ref)}
                    onPlaceChanged={handlePlaceSelect}
                >
                    <input
                        type="text"
                        placeholder="Search for service area"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        required
                    />
                </Autocomplete>

                <input type="number" placeholder="Price per month" value={price} onChange={e => setPrice(e.target.value)} required />
                <input type="text" placeholder="Menu Details" value={menu} onChange={e => setMenu(e.target.value)} required />
                <button type="submit" className="btn-primary">Create Mess Service</button>
            </form>
            {message && <p>{message}</p>}
        </div>
    );
};

export default CreateMessForm;