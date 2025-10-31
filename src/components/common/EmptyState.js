import React from 'react';
import { Link } from 'react-router-dom';
import './EmptyState.css';

const EmptyState = ({ message, ctaText, ctaLink }) => {
  return (
    <div className="empty-state">
      <p>{message}</p>
      <Link to={ctaLink} className="cta-button">
        {ctaText}
      </Link>
    </div>
  );
};

export default EmptyState;