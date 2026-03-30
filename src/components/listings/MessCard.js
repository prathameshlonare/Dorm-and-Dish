import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { FaLeaf, FaDrumstickBite, FaUtensils, FaMapMarkerAlt } from 'react-icons/fa';

// Shadcn components
import { Card, CardContent } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";

const MessCard = ({ mess }) => {
    // Safety check: Jar mess data nasel tar kahihi render karu naka
    if (!mess) return null;

    // Destructuring with default values to prevent errors
    const { 
        mess_id, 
        cover_photo_url, 
        name, 
        description, 
        status, 
        menu = {} 
    } = mess;

    // ===== PRICE HANDLING LOGIC (Fixed for NaN issue) =====
    let displayPrice = 0;

    // Step 1: Check priority sources for price
    let rawPrice = mess.price_per_month; // Default old field
    
    if (mess.pricing && mess.pricing.monthlyTwoTime) {
        // New structure priority
        rawPrice = mess.pricing.monthlyTwoTime;
    }

    // Step 2: Handle if price is still an object (Legacy data issue)
    if (typeof rawPrice === 'object' && rawPrice !== null) {
        // Extract the first available number
        displayPrice = Number(rawPrice.monthlyTwoTime || rawPrice.fullTiffin || 0);
    } else {
        displayPrice = Number(rawPrice);
    }

    // Step 3: Final fallback if conversion fails
    if (isNaN(displayPrice)) {
        displayPrice = 0;
    }
    // ====================================================
    // Mess Type (Veg/Non-Veg) Styling Info
    const getMessTypeInfo = (type) => {
        switch (type) {
            case 'veg': return { icon: FaLeaf, text: 'Pure Veg', color: 'text-green-600', bg: 'bg-green-50' };
            case 'both': return { icon: FaUtensils, text: 'Veg & Non-Veg', color: 'text-orange-600', bg: 'bg-orange-50' };
            case 'non-veg': return { icon: FaDrumstickBite, text: 'Non-Veg', color: 'text-red-600', bg: 'bg-red-50' };
            default: return { icon: FaUtensils, text: 'Type N/A', color: 'text-gray-600', bg: 'bg-gray-50' };
        }
    };

    const messTypeInfo = getMessTypeInfo(menu.type);

    // Menu Highlights Logic
    const menuItems = [...(menu.vegItems || []), ...(menu.nonVegItems || [])];
    const highlightItems = menuItems.slice(0, 3); // Show top 3 items
    const remainingCount = menuItems.length > 3 ? menuItems.length - 3 : 0;

    return (
        <Card className="overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300 group border border-gray-200 bg-white">
            <div className="relative">
                {/* Image */}
                <Link to={`/mess/${mess_id}`} className="block">
                    {cover_photo_url ? (
                        <img 
                            src={cover_photo_url} 
                            alt={name || 'Mess Image'}
                            className="w-full h-52 object-cover"
                            loading="lazy"
                        />
                    ) : (
                        <div className="w-full h-52 bg-gray-200 flex items-center justify-center">
                            <span className="text-gray-500">No Image Available</span>
                        </div>
                    )}
                </Link>
                
                {/* Rent Badge (Image chya var) */}
                <Badge 
                    variant="secondary" 
                    className="absolute top-3 right-3 bg-green-900/80 text-white font-bold border-none text-sm py-1 px-3"
                >
                    ₹{displayPrice.toLocaleString('en-IN')}
                </Badge>
            </div>
            
            <CardContent className="p-4 space-y-3">
                {/* Title */}
                <h3 className="text-lg font-bold text-gray-800 truncate group-hover:text-primary transition-colors">
                    <Link to={`/mess/${mess_id}`}>{name || "Unnamed Mess"}</Link>
                </h3>

                {/* Description */}
                <p className="text-sm text-gray-600 line-clamp-2 h-[40px]">
                    {description || "No description available."}
                </p>

                {/* Distance badge */}
                {mess.distance !== undefined && mess.distance !== null && (
                    <div className="flex items-center gap-1 text-sm text-green-700">
                        <FaMapMarkerAlt className="w-3.5 h-3.5" />
                        <span>{mess.distance} km away</span>
                    </div>
                )}

                {/* Mess Type (Icon sobat) */}
                <div className={cn("flex items-center gap-2 text-sm font-semibold px-3 py-1.5 rounded-md w-fit", messTypeInfo.bg, messTypeInfo.color)}>
                    <messTypeInfo.icon className="w-4 h-4" />
                    <span>{messTypeInfo.text}</span>
                </div>

                {/* Menu Highlights (Tags) */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 border-t pt-3 mt-3">
                    {highlightItems.map((item, index) => (
                        <Badge key={index} variant="outline" className="py-1 px-2 font-normal">
                            {item}
                        </Badge>
                    ))}
                    {remainingCount > 0 && (
                        <span className="font-semibold text-gray-400">+{remainingCount} more</span>
                    )}
                </div>
                
                {/* View Details Button */}
                <Link to={`/mess/${mess_id}`} className="block w-full pt-2">
                    <Button 
                        variant="default" 
                        className="w-full bg-green-700 hover:bg-green-800 text-white font-semibold rounded-lg"
                    >
                        View Details
                    </Button>
                </Link>
            </CardContent>
        </Card>
    );
};

// PropTypes checks
MessCard.propTypes = {
    mess: PropTypes.object,
};

export default MessCard;