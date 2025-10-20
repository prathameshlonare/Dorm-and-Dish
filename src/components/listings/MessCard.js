import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { FaStar } from 'react-icons/fa';
import './Card.css';

const MessCard = ({ mess }) => {
    if (!mess) {
        console.error('MessCard: "mess" prop is required but was not provided.');
        return null;
    }

    const menuDetails = mess.menu && mess.menu.details ? mess.menu.details : 'Not available';

    // --- AVAILABILITY LOGIC - FIX IMPLEMENTED (Same as RoomCard) ---
    const rawStatus = (mess.status || '').toLowerCase();

    let isAvailable = false;
    let availabilityText = 'Available';

    if (rawStatus === 'approved' || rawStatus === 'available') {
        // If the status is 'Approved' OR 'Available', show it as 'Available'
        isAvailable = true;
        availabilityText = 'Available';
    } else if (rawStatus === 'full' || rawStatus === 'booked') {
        // Use 'full' as the main "not available" status for Mess
        isAvailable = false;
        availabilityText = 'Full';
    } else {
        // Default Case: Fallback for any other status, treat as Available
        isAvailable = true;
        availabilityText = 'Available';
    }
    
    const statusColor = isAvailable ? '#4CAF50' : '#F44336'; // Green or Red
    // ---------------------------------------------------------------------

    // --- RATING LOGIC (Remains the same) ---
    const rating = mess.rating || 0; 
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0 && rating % 1 > 0;
    // ----------------------------------------

    return (
        <div className="card">
            
            {/* --- STATUS BADGE - Uses the mapped 'availabilityText' --- */}
            <div className="room-status" style={{ backgroundColor: statusColor }}>
                {availabilityText}
            </div>
            {/* ------------------------------------------------------------- */}

            <div className="card-image-placeholder"></div>
            
            <div className="card-body">
                <h3>{mess.name}</h3>
                
                {/* --- RATING DISPLAY (Remains the same) --- */}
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
                <p>Menu: {menuDetails}</p>
                
                <Link to={`/mess/${mess.mess_id}`}>
                    <button className="btn-card">View Details</button>
                </Link>
            </div>
        </div>
    );
};

// ... (PropTypes and DefaultProps remain the same) ...
MessCard.propTypes = {
    mess: PropTypes.shape({
        name: PropTypes.string.isRequired,
        price_per_month: PropTypes.number.isRequired,
        mess_id: PropTypes.string.isRequired,
        menu: PropTypes.shape({
            details: PropTypes.string,
        }),
        status: PropTypes.string, 
        rating: PropTypes.number,
    }),
};
MessCard.defaultProps = {
    mess: null,
};


export default MessCard;