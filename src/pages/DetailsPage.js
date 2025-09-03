import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getItemById, createBooking } from '../api/listingService';
import { GoogleMap, useLoadScript, Marker } from '@react-google-maps/api';
import Spinner from '../components/common/Spinner';
import './DetailsPage.css';

const mapContainerStyle = { width: '100%', height: '400px', borderRadius: '8px' };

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
        const fetchItemDetails = async () => {
            setLoading(true);
            try {
                const data = await getItemById(itemType, itemId);
                setItem(data);
            } catch (error) {
                // Keep error log for developers
                console.error("Failed to fetch item details", error);
            } finally {
                setLoading(false);
            }
        };
        fetchItemDetails();
    }, [itemId, itemType]);

    const handleBookingSubmit = async (e) => {
        e.preventDefault();
        setBookingMessage('Processing...');
        try {
            const bookingData = { itemId, itemType, startDate };
            const response = await createBooking(bookingData);
            setBookingMessage(response.message || 'Booking request sent!');
            setTimeout(() => {
                setShowModal(false);
                setBookingMessage('');
            }, 3000);
        } catch (error) {
            setBookingMessage(error.message || 'Failed to send request.');
        }
    };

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
                    <div className="modal">
                        <h2>Confirm Your Booking</h2>
                        <form onSubmit={handleBookingSubmit}>
                            <div className="form-group">
                                <label htmlFor="startDate">Select Start Date</label>
                                <input type="date" id="startDate" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
                            </div>
                            <button type="submit" className="btn-primary">Confirm Booking</button>
                            <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                        </form>
                        {bookingMessage && <p className="booking-message">{bookingMessage}</p>}
                    </div>
                </div>
            )}
        </>
    );
};

export default DetailsPage;