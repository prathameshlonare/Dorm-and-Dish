import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { FaLeaf, FaDrumstickBite, FaUtensils, FaMapMarkerAlt, FaStar } from 'react-icons/fa';
import { Card, CardContent } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";

const MessCard = ({ mess }) => {
    if (!mess) return null;

    const {
        mess_id,
        cover_photo_url,
        name,
        description,
        address,
        menu = {},
        rating = 4.5,
    } = mess;

    // Price handling
    let displayPrice = 0;
    let rawPrice = mess.price_per_month;
    if (mess.pricing && mess.pricing.monthlyTwoTime) {
        rawPrice = mess.pricing.monthlyTwoTime;
    }
    if (typeof rawPrice === 'object' && rawPrice !== null) {
        displayPrice = Number(rawPrice.monthlyTwoTime || rawPrice.fullTiffin || 0);
    } else {
        displayPrice = Number(rawPrice);
    }
    if (isNaN(displayPrice)) displayPrice = 0;

    // Mess type styling
    const getMessTypeInfo = (type) => {
        switch (type) {
            case 'veg': return { icon: FaLeaf, text: 'Pure Veg', color: 'text-green-600', bg: 'bg-green-50' };
            case 'both': return { icon: FaUtensils, text: 'Veg & Non-Veg', color: 'text-orange-600', bg: 'bg-orange-50' };
            case 'non-veg': return { icon: FaDrumstickBite, text: 'Non-Veg', color: 'text-red-600', bg: 'bg-red-50' };
            default: return { icon: FaUtensils, text: 'Type N/A', color: 'text-gray-600', bg: 'bg-gray-50' };
        }
    };

    const messTypeInfo = getMessTypeInfo(menu.type);

    // Menu items
    const menuItems = [...(menu.vegItems || []), ...(menu.nonVegItems || [])];
    const highlightItems = menuItems.slice(0, 3);
    const remainingCount = menuItems.length > 3 ? menuItems.length - 3 : 0;

    return (
        <Card className="overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300 group border border-gray-200 bg-white h-full flex flex-col py-0">
            <div className="relative h-52 overflow-hidden">
                <Link to={`/mess/${mess_id}`} className="block h-full">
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

                {/* Price badge (top right) */}
                <Badge
                    variant="secondary"
                    className="absolute top-3 right-3 bg-green-900/80 text-white font-bold border-none text-sm py-1 px-3"
                >
                    ₹{displayPrice.toLocaleString('en-IN')} /mo
                </Badge>
            </div>

            <CardContent className="p-4 py-2 space-y-2 flex-grow">
                {/* Title + Rating */}
                <div className="flex justify-between items-start gap-2">
                    <h3 className="text-lg font-bold text-gray-800 truncate group-hover:text-primary transition-colors flex-1">
                        <Link to={`/mess/${mess_id}`}>{name || "Unnamed Mess"}</Link>
                    </h3>
                    <div className="flex items-center gap-1 bg-green-900/80 text-white font-bold text-sm py-1 px-2 rounded flex-shrink-0">
                        <FaStar className="w-3 h-3" />
                        {rating ? Number(rating).toFixed(1) : '4.5'}
                    </div>
                </div>

                {/* Description */}
                {description && (
                    <p className="text-sm text-gray-600 line-clamp-2">{description}</p>
                )}

                {/* Location */}
                <div className="flex items-start gap-1 text-gray-600 text-sm">
                    <FaMapMarkerAlt className="w-4 h-4 text-green-700 flex-shrink-0 mt-0.5" />
                    <span className="break-words line-clamp-2 flex-1">
                        {address || "Near Campus"}
                    </span>
                    {mess.distance !== undefined && mess.distance !== null && (
                        <Badge variant="outline" className="ml-1 py-0.5 px-1.5 text-xs whitespace-nowrap flex-shrink-0 text-green-700 border-green-300 mt-0.5">
                            {mess.distance} km
                        </Badge>
                    )}
                </div>

                {/* Mess Type + Menu Items */}
                <div className="flex flex-wrap items-center gap-1">
                    <div className={cn("flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded", messTypeInfo.bg, messTypeInfo.color)}>
                        <messTypeInfo.icon className="w-3 h-3" />
                        <span>{messTypeInfo.text}</span>
                    </div>
                    {highlightItems.map((item, index) => (
                        <Badge key={index} variant="outline" className="py-0.5 px-1.5 font-normal text-xs">
                            {item}
                        </Badge>
                    ))}
                    {remainingCount > 0 && (
                        <Badge variant="outline" className="py-0.5 px-1.5 font-normal text-xs">
                            +{remainingCount}
                        </Badge>
                    )}
                </div>

                {/* View Details Button */}
                <Link to={`/mess/${mess_id}`} className="block w-full mt-auto pt-2">
                    <Button
                        variant="default"
                        className="w-full bg-green-700 hover:bg-green-800 text-white font-semibold rounded-lg py-2 flex items-center justify-center gap-2"
                    >
                        View Details
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                    </Button>
                </Link>
            </CardContent>
        </Card>
    );
};

MessCard.propTypes = {
    mess: PropTypes.object,
};

export default MessCard;
