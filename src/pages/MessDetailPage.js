// src/pages/MessDetailPage.js (Navin File)

import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getItemById, createBooking } from '../api/listingService';
import { GoogleMap, useLoadScript, Marker } from '@react-google-maps/api';
import Spinner from '../components/common/Spinner';
import ImageGallery from '../components/listings/ImageGallery';
import './MessDetailPage.css'; 
import { FaMapMarkerAlt, FaCalendarAlt, FaDollarSign, FaStar, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';

const mapContainerStyle = { width: '100%', height: '300px', borderRadius: '8px' };
const libraries = ['maps'];

// Helper component for Star Rating
const StarRating = ({ rating }) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    return (
        <div className="star-rating-display">
            {[...Array(5)].map((_, i) => (
                <FaStar key={i} color={i < fullStars ? "#FFC107" : "#e4e5e9"} size={16} style={{ opacity: (i < rating && i >= fullStars && hasHalfStar) ? 0.5 : 1}} />
            ))}
            <span className="rating-value">{rating > 0 ? rating.toFixed(1) : 'No Rating'}</span>
        </div>
    );
};

// Mess-specific details component
const MessDetails = ({ item }) => {
    const rawStatus = (item.status || '').toLowerCase();
    const isAvailable = rawStatus === 'available' || rawStatus === 'approved';
    const statusText = isAvailable ? 'Available' : (rawStatus === 'booked' ? 'Booked' : 'N/A');

    return (
        <div className="item-info">
            <h1 className="item-title">{item.name}</h1>
            <div className="status-and-rating-row">
                <div className={`availability-badge ${isAvailable ? 'available' : 'booked'}`}>
                    {isAvailable ? <FaCheckCircle /> : <FaTimesCircle />} {statusText}
                </div>
                <StarRating rating={item.rating || 0} />
            </div>
            <div className="info-badge-group">
                <span className="info-badge price-badge"><FaDollarSign /> ₹{item.price_per_month} / month</span>
            </div>
            <p className="item-description">
                <strong>Menu Highlights:</strong> {item.menu?.details || 'N/A'}
            </p>
        </div>
    );
};

// Main Page Component
const MessDetailPage = () => {
    const { itemId } = useParams();
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [startDate, setStartDate] = useState('');
    const [bookingMessage, setBookingMessage] = useState('');

    const { isLoaded, loadError } = useLoadScript({
        googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY,
        libraries,
    });

    useEffect(() => {
        const fetchItemDetails = async () => {
            setLoading(true);
            try {
                // 'itemType' la 'mess' ne hardcode kele ahe
                const data = await getItemById('mess', itemId);
                setItem(data);
            } catch (error) {
                console.error("Failed to fetch mess details", error);
            } finally {
                setLoading(false);
            }
        };
        fetchItemDetails();
    }, [itemId]);

    const handleBookingSubmit = async (e) => {
        e.preventDefault();
        setBookingMessage('Processing...');
        try {
            // 'itemType' la 'mess' ne hardcode kele ahe
            const bookingData = { itemId, itemType: 'mess', startDate };
            const response = await createBooking(bookingData);
            setBookingMessage(response.message || 'Booking request sent!');
            setTimeout(() => setShowModal(false), 3000);
        } catch (error) {
            setBookingMessage(error.message || 'Failed to send request.');
        }
    };

    if (loading || !isLoaded) return <div className="main-content"><Spinner /></div>;
    if (loadError) return <div className="main-content"><div>Error loading maps</div></div>;
    if (!item || !item.location) return <div className="main-content"><div>Mess not found or data is incomplete.</div></div>;
    
    const center = { lat: item.location.lat, lng: item.location.long || item.location.lng };

    return (
        <div className="main-content">
            <div className="container details-page-content">
                <div className="gallery-section">
                    <ImageGallery
                        coverPhoto={item.cover_photo_url}
                        otherPhotos={item.other_photos_urls || []}
                    />
                </div>
                <div className="main-details-grid">
                    <div className="info-map-column">
                        <MessDetails item={item} />
                        <div className="reviews-section-card">
                            <h3 className="section-heading"><FaStar /> Reviews & Ratings</h3>
                            <p className="first-review-text">Be the first to leave a review!</p>
                            <button className="btn-write-review">Write a Review</button>
                        </div>
                        <div className="map-and-address-card">
                            <h3 className="section-heading"><FaMapMarkerAlt /> Location Details</h3>
                            <p className="address-text">{item.address}</p>
                            <div className="map-wrapper">
                                <GoogleMap mapContainerStyle={mapContainerStyle} zoom={16} center={center}>
                                    <Marker position={center} />
                                </GoogleMap>
                            </div>
                        </div>
                    </div>
                    <div className="booking-card-column">
                        <div className="action-booking-card">
                            <h3 className="card-title">Secure Your Tiffin</h3>
                            <button className="btn-book-now" onClick={() => setShowModal(true)}>Book Now</button>
                            <p className="guarantee-text">Quickest way to confirm your spot!</p>
                        </div>
                    </div>
                </div>
            </div>
            
            {showModal && (
                <div className="modal-backdrop">
                    <div className="modal">
                        <h2><FaCalendarAlt /> Confirm Your Booking</h2>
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
        </div>
    );
};

export default MessDetailPage;