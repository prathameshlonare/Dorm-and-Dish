import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../ui/button';
import { FaFileAlt } from 'react-icons/fa';

const EmptyState = ({ message, ctaText, ctaLink }) => {
    return (
        <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="text-muted-foreground mb-4">
                <FaFileAlt className="w-16 h-16 mx-auto" />
            </div>
            <p className="text-muted-foreground text-lg mb-4">{message}</p>
            {ctaText && ctaLink && (
                <Button asChild>
                    <Link to={ctaLink}>{ctaText}</Link>
                </Button>
            )}
        </div>
    );
};

export default EmptyState;
