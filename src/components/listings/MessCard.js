import React from 'react';
import './Card.css';

const MessCard = ({ mess }) => {
    return (
        <div className="card">
            <div className="card-image-placeholder"></div>
            <div className="card-body">
                <h3>{mess.name}</h3>
                <p className="rent">₹{mess.price_per_month} / month</p>
                <p>Lunch: {mess.menu.lunch}</p>
                <button className="btn-card">View Details</button>
            </div>
        </div>
    );
};

export default MessCard;