import React from 'react';
import PropTypes from 'prop-types'; // For prop validation
import { Link } from 'react-router-dom';
import './Card.css';

const MessCard = ({ mess }) => {
    if (!mess) {
        console.error('MessCard: "mess" prop is required but was not provided.');
        return null; // Render nothing if "mess" is undefined
    }

    // Safety check for menu and menu.details
    const menuDetails = mess.menu && mess.menu.details ? mess.menu.details : 'Not available';

    return (
        <div className="card">
            <div className="card-image-placeholder"></div>
            <div className="card-body">
                <h3>{mess.name}</h3>
                <p className="rent">₹{mess.price_per_month} / month</p>
                <p>Menu: {menuDetails}</p>
                <Link to={`/mess/${mess.mess_id}`}>
                    <button className="btn-card">View Details</button>
                </Link>
            </div>
        </div>
    );
};

// Prop validation
MessCard.propTypes = {
    mess: PropTypes.shape({
        name: PropTypes.string.isRequired,
        price_per_month: PropTypes.number.isRequired,
        mess_id: PropTypes.string.isRequired,
        menu: PropTypes.shape({
            details: PropTypes.string,
        }),
    }),
};

// Default props
MessCard.defaultProps = {
    mess: null,
};

export default MessCard;