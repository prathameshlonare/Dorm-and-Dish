import React from 'react';
import './Card.css'; // Apan hi common CSS file banavnar ahot

const RoomCard = ({ room }) => {
    return (
        <div className="card">
            <div className="card-image-placeholder"></div>
            <div className="card-body">
                <h3>{room.title}</h3>
                <p className="rent">₹{room.rent} / month</p>
                <p className="facilities">Facilities: {room.facilities.join(', ')}</p>
                <button className="btn-card">View Details</button>
            </div>
        </div>
    );
};

export default RoomCard;