import React from 'react';
// Step 1: react-router-dom madhun 'Link' la import kara
import { Link } from 'react-router-dom'; 
import './Card.css';

const RoomCard = ({ room }) => {
    return (
        <div className="card">
            <div className="card-image-placeholder"></div>
            <div className="card-body">
                <h3>{room.title}</h3>
                <p className="rent">₹{room.rent} / month</p>
                {/* Step 2: Ensure facilities is an array before joining */}
                <p className="facilities">Facilities: {Array.isArray(room.facilities) ? room.facilities.join(', ') : ''}</p>
                
                {/* Step 3: <button> la <Link> tag chya aat aana */}
                <Link to={`/room/${room.room_id}`}>
                    <button className="btn-card">View Details</button>
                </Link>
            </div>
        </div>
    );
};

export default RoomCard;