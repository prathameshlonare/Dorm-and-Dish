import React from 'react';
import { Link } from 'react-router-dom';
import './Card.css';

const RoomCard = ({ room }) => {
    return (
        <div className="card">
            {/* --- NAVIN AANI UPDATED PART --- */}
            {/* Check kara ki room.imageUrl ahe ka. Jar asel, tar <img> tag dakhva. */}
            {/* Jar nasel, tar adhi sarkha placeholder dakhva. */}
            {room.imageUrl ? (
                <img src={room.imageUrl} alt={room.title} className="card-image" />
            ) : (
                <div className="card-image-placeholder"></div>
            )}
            {/* ----------------------------- */}

            <div className="card-body">
                <h3>{room.title}</h3>
                <p className="rent">₹{room.rent} / month</p>
                <p className="facilities">
                    Facilities: {Array.isArray(room.facilities) ? room.facilities.join(', ') : 'N/A'}
                </p>
                
                <Link to={`/room/${room.room_id}`}>
                    <button className="btn-card">View Details</button>
                </Link>
            </div>
        </div>
    );
};

export default RoomCard;