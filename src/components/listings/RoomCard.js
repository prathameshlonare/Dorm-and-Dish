import React from 'react';
import { Link } from 'react-router-dom';
import { FaStar } from 'react-icons/fa';
import './Card.css';

const RoomCard = ({ room }) => {
    // --- STATUS LOGIC (He barobar ahe) ---
    const rawStatus = (room.status || '').toLowerCase();
    let isAvailable = rawStatus === 'approved' || rawStatus === 'available';
    const availabilityText = isAvailable ? 'Available' : 'Booked';
    const statusColor = isAvailable ? '#4CAF50' : '#F44336';

    // --- RATING LOGIC (He barobar ahe) ---
    const rating = room.rating || 0;
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    // --- IMAGE DISPLAY LOGIC (Ha bhag thik kela ahe) ---
    const getCoverImage = () => {
        // <<< BADAL ITHE AHE >>>
        // Apan ata 'cover_photo_url' he barobar nav vaprat ahot
        if (room.cover_photo_url && typeof room.cover_photo_url === 'string') {
            return room.cover_photo_url;
        }
        
        // Ha fallback code juna project sathi asu shakto, to tasach thevuya
        if (room.photos && Array.isArray(room.photos) && room.photos.length > 0) {
            const firstPhoto = room.photos[0];
            return typeof firstPhoto === 'string' ? firstPhoto : firstPhoto.S;
        }
        
        return null; // Jar kahi sapadle nahi tar null
    };

    const coverImageUrl = getCoverImage();

    return (
        <div className="card">
            <div className="room-status" style={{ backgroundColor: statusColor }}>
                {availabilityText} 
            </div>

            {/* Actual Image Display */}
            {coverImageUrl ? (
                // Jar URL sapadli tar <img> tag dakhva
                <img 
                    src={coverImageUrl} 
                    alt={room.title || 'Room Image'}
                    className="card-image"
                    loading='lazy'
                />
            ) : (
                // Jar URL sapadli nahi tar placeholder dakhva
                <div className="card-image-placeholder"></div>
            )}

            <div className="card-body">
                <h3>{room.title}</h3>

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

                <Link to={`/room/${room.room_id}`} className="btn-card">
                    View Details
                </Link>
            </div>
        </div>
    );
};

export default RoomCard;