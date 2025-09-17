import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getItemById, createBooking } from '../api/listingService';
import { GoogleMap, useLoadScript, Marker } from '@react-google-maps/api';
import Spinner from '../components/common/Spinner';
import './DetailsPage.css';

const mapContainerStyle = { width: '100%', height: '400px', borderRadius: '8px' };

// --- Helper components la details-container chya baher thevne changle ahe ---
const RoomDetails = ({ item }) => (
    <>
        <h1>{item.title}</h1>
        <p className="rent">₹{item.rent} / month</p>
        <p><strong>Facilities:</strong> {item.facilities && Array.isArray(item.facilities) ? item.facilities.join(', ') : 'N/A'}</p>
    </>
);

const MessDetails = ({ item }) => (
    <>
        <h1>{item.name}</h1>
        <p className="rent">₹{item.price_per_month} / month</p>
        <p><strong>Menu:</strong> {item.menu ? item.menu.details : 'N/A'}</p>
    </>
);

const DetailsPage = ({ itemType }) => {
    const { itemId } = useParams();
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [startDate, setStartDate] = useState('');
    const [bookingMessage, setBookingMessage] = useState('');

    useEffect(() => {
        // ... fetchItemDetails logic adhi sarkhach ...
        const fetchItemDetails = async () => {
            setLoading(true);
            try {
                const data = await getItemById(itemType, itemId);
                setItem(data);
            } catch (error) {
                console.error("Failed to fetch item details", error);
            } finally {
                setLoading(false);
            }
        };
        fetchItemDetails();
    }, [itemId, itemType]);

    const handleBookingSubmit = async (e) => { /* ... adhi sarkha code ... */ };

    const { isLoaded, loadError } = useLoadScript({
        googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY,
    });

    if (loading || !isLoaded) return <Spinner />;
    if (loadError) return <div>Error loading maps</div>;
    if (!item) return <div>Item not found.</div>;

    const center = { lat: item.location.lat, lng: item.location.long };

    return (
        <>
            <div className="container details-container">
                
                {/* --- NAVIN IMAGE DISPLAY SECTION --- */}
                <div className="details-image-wrapper">
                    {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.title || item.name} className="details-image" />
                    ) : (
                        <div className="details-image-placeholder"></div>
                    )}
                </div>
                {/* ------------------------------------ */}

                {itemType === 'room' ? <RoomDetails item={item} /> : <MessDetails item={item} />}
                
                <button className="btn-book-now" onClick={() => setShowModal(true)}>Book Now</button>
                <hr />
                <h3>Address</h3>
                <p>{item.address}</p>
                <div className="map-wrapper">
                    <GoogleMap mapContainerStyle={mapContainerStyle} zoom={16} center={center}>
                        <Marker position={center} />
                    </GoogleMap>
                </div>
            </div>
            {showModal && (
                <div className="modal-backdrop">
                    {/* ... modal cha code adhi sarkha ... */}
                </div>
            )}
        </>
    );
};

export default DetailsPage;