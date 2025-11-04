import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { FaStar } from 'react-icons/fa';
import './Card.css';

const MessCard = ({ mess }) => {
    if (!mess) return null;

    // --- AVAILABILITY LOGIC (He barobar ahe) ---
    const rawStatus = (mess.status || '').toLowerCase();
    const isAvailable = rawStatus === 'approved' || rawStatus === 'available';
    const availabilityText = isAvailable ? 'Available' : 'Full';
    const statusColor = isAvailable ? '#4CAF50' : '#F44336';

    // --- RATING LOGIC (He barobar ahe) ---
    const rating = mess.rating || 0;
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    return (
        <div className="card">
            <div className="room-status" style={{ backgroundColor: statusColor }}>
                {availabilityText}
            </div>

            {/* ===== BADAL ITHE AHE: Image Display Logic ===== */}
            {mess.cover_photo_url ? (
                // Jar URL asel tar <img> tag dakhva
                <img 
                    src={mess.cover_photo_url} 
                    alt={mess.name || 'Mess Image'}
                    className="card-image"
                    loading='lazy'
                />
            ) : (
                // Jar URL nasel tar placeholder dakhva
                <div className="card-image-placeholder"></div>
            )}
            
            <div className="card-body">
                <h3>{mess.name}</h3>
                
                <div className="room-rating">
                    {[...Array(5)].map((_, i) => (
                        <FaStar 
                            key={i} 
                            color={i < fullStars ? "#FFC107" : "#e4e5e9"} 
                            size={16} 
                            style={{ opacity: (i < rating && i >= fullStars && hasHalfStar) ? 0.5 : 1}}
                        />
                    ))}
                    <span className="rating-value">{rating > 0 ? rating.toFixed(1) : 'No Rating'}</span>
                </div>
                
                <p className="rent">₹{mess.price_per_month} / month</p>
                <p className="facilities">Menu: {mess.menu?.details || 'Not available'}</p>
                
                <Link to={`/mess/${mess.mess_id}`} className="btn-card">
                    View Details
                </Link>
            </div>
        </div>
    );
};

MessCard.propTypes = {
    mess: PropTypes.shape({
        name: PropTypes.string,
        price_per_month: PropTypes.number,
        mess_id: PropTypes.string,
        cover_photo_url: PropTypes.string, // PropType madhe add kela
        menu: PropTypes.object,
        status: PropTypes.string, 
        rating: PropTypes.number,
    }).isRequired,
};

export default MessCard;