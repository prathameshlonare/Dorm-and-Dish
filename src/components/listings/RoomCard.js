import React from 'react';
import { Link } from 'react-router-dom';
import { FaStar } from 'react-icons/fa';
import './Card.css';

const RoomCard = ({ room }) => {
    const rawStatus = (room.status || '').toLowerCase();

    let isAvailable = false;
    let availabilityText = 'Available';

    if (rawStatus === 'approved' || rawStatus === 'available') {
        isAvailable = true;
        availabilityText = 'Available';
    } else if (rawStatus === 'booked' || rawStatus === 'full') {
        isAvailable = false;
        availabilityText = 'Booked';
    } else {
        isAvailable = true;
        availabilityText = 'Available';
    }

    const statusColor = isAvailable ? '#4CAF50' : '#F44336';

    // --- RATING LOGIC ---
    const rating = room.rating || 0;
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0 && rating % 1 > 0;

    // --- IMAGE DISPLAY LOGIC ---
    const getCoverImage = () => {
        // Check if cover_photo exists and is a string
        if (room.cover_photo && typeof room.cover_photo === 'string') {
            return room.cover_photo;
        }
        
        // Check if photos array exists and has at least one image
        if (room.photos && Array.isArray(room.photos) && room.photos.length > 0) {
            // Extract URL from the first photo object
            const firstPhoto = room.photos[0];
            return typeof firstPhoto === 'string' ? firstPhoto : firstPhoto.S;
        }
        
        // Fallback to placeholder or default image
        return null;
    };

    const coverImageUrl = getCoverImage();

    return (
        <div className="card">
            {/* --- AVAILABILITY STATUS (Top Right) --- */}
            <div className="room-status" style={{ backgroundColor: statusColor }}>
                {availabilityText} 
            </div>

            {/* --- ACTUAL IMAGE DISPLAY --- */}
            {coverImageUrl ? (
                <div className="card-image-container">
                    <img 
                        src={coverImageUrl} 
                        alt={room.title || 'Room Image'}
                        className="card-image"
                        onError={(e) => {
                            // If image fails to load, show placeholder
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'block';
                        }}
                    />
                    {/* Fallback placeholder if image fails to load */}
                    <div className="card-image-placeholder" style={{ display: 'none' }}></div>
                </div>
            ) : (
                <div className="card-image-placeholder"></div>
            )}

            <div className="card-body">
                <h3>{room.title}</h3>

                {/* --- RATING DISPLAY --- */}
                <div className="room-rating">
                    {[...Array(5)].map((_, i) => (
                        <FaStar
                            key={i}
                            color={i < fullStars ? "#FFC107" : "#e4e5e9"}
                            size={16}
                            style={{ opacity: (i < rating && i >= fullStars && hasHalfStar) ? 0.5 : 1 }}
                        />
                    ))}
                    <span className="rating-value">{rating > 0 ? rating.toFixed(1) : 'No Rating'}</span>
                </div>

                <p className="rent">₹{room.rent} / month</p>

                <p className="facilities">Facilities: {Array.isArray(room.facilities) ? room.facilities.join(', ') : 'N/A'}</p>

                <Link to={`/room/${room.room_id}`}>
                    <button className="btn-card">View Details</button>
                </Link>
            </div>
        </div>
    );
};

export default RoomCard;