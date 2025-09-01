import React from 'react';
// Step 1: react-router-dom madhun 'Link' la import kara
import { Link } from 'react-router-dom';
import './Card.css';

const MessCard = ({ mess }) => {
    // Safety check kara ki menu aani menu.details astitvat ahet ka
    const menuDetails = mess.menu && mess.menu.details ? mess.menu.details : 'Not available';

    return (
        <div className="card">
            <div className="card-image-placeholder"></div>
            <div className="card-body">
                <h3>{mess.name}</h3>
                <p className="rent">₹{mess.price_per_month} / month</p>
                <p>Menu: {menuDetails}</p>
                
                {/* Step 2: <button> la <Link> tag chya aat aana */}
                <Link to={`/mess/${mess.mess_id}`}>
                    <button className="btn-card">View Details</button>
                </Link>
            </div>
        </div>
    );
};

export default MessCard;