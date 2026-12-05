import React from 'react';
import { cn } from '../../lib/utils';

// Static Background Color
const Static_Background = "#83c5be";

const GradientBackground = ({
    children,
    className = '',
    overlay = false,
    overlayOpacity = 0.3,
}) => {
    return (
        <div 
            className={cn('w-full relative min-h-screen overflow-hidden', className)}
            style={{ backgroundColor: Static_Background }}
        >
            {/* Optional overlay */}
            {overlay && (
                <div
                    className="absolute inset-0 bg-black"
                    style={{ opacity: overlayOpacity }}
                />
            )}

            {/* Content wrapper */}
            {children && (
                <div
                    className={cn(
                        'relative z-10 flex min-h-screen items-center justify-center',
                    )}
                >
                    {children}
                </div>
            )}
        </div>
    );
};

export default GradientBackground;