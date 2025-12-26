import React from 'react';
import { Link } from 'react-router-dom';
import { FaMapMarkerAlt, FaStar, FaWifi, FaBolt, FaTint, FaBed } from 'react-icons/fa';
// Shadcn components
import { Card, CardContent } from "components/ui/card";
import { Badge } from "components/ui/badge";
import { Button } from "components/ui/button";

const RoomCard = ({ room }) => {
    // Basic details kadhun ghya
    const {
        room_id,
        cover_photo_url,
        title,
        rent,
        roomType,
        facilities = [],
        location,
        rating = 4.5,
        verified = false
    } = room;

    // Kahi mukhya facilities dakhva
    const mainFacilities = facilities.slice(0, 3);
    const remainingCount = facilities.length - mainFacilities.length;

    // Room type sathi icon select kara
    const RoomTypeIcon = FaBed;

    return (
        <Card className="overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300 group border border-gray-200 bg-white h-full flex flex-col">
            <div className="relative">
                {/* Image */}
                <Link to={`/room/${room_id}`} className="block">
                    {cover_photo_url ? (
                        <img
                            src={cover_photo_url}
                            alt={title || 'Room Image'}
                            className="w-full h-52 object-cover"
                            loading='lazy'
                        />
                    ) : (
                        <div className="w-full h-52 bg-gray-200 flex items-center justify-center">
                            <span className="text-gray-500">No Image Available</span>
                        </div>
                    )}
                </Link>

                {/* Rating Badge (top left) */}
                <Badge
                    variant="secondary"
                    className="absolute top-3 left-3 bg-green-900/80 text-white font-bold border-none text-sm py-1 px-3 flex items-center gap-1"
                >
                    <FaStar className="w-3 h-3" />
                    {rating.toFixed(1)}
                </Badge>

                {/* Price on image (bottom left) */}
                <div className="absolute bottom-3 left-3 bg-black/60 text-white text-sm font-semibold px-2 py-1 rounded">
                    ₹{rent.toLocaleString('en-IN')} / month
                </div>

                {/* Favorite icon */}
                <div className="absolute top-3 right-3">
                    <button className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-md hover:bg-gray-100 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Card Content */}
            <CardContent className="p-4 space-y-2 flex-grow">
                {/* Title */}
                <div className="flex justify-between items-start">
                    <h3 className="text-lg font-bold text-gray-800 group-hover:text-primary transition-colors">
                        <Link to={`/room/${room_id}`}>{title}</Link>
                    </h3>
                    {verified && (
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 text-xs">
                            VERIFIED
                        </Badge>
                    )}
                </div>

                {/* Location */}
                <div className="flex items-center gap-1 text-gray-600 text-sm">
                    <FaMapMarkerAlt className="w-4 h-4 text-green-700" />
                    <span>
                        {location?.address
                            ? location.address
                            : typeof location === 'string'
                                ? location
                                : "Near University Campus"}
                    </span>
                </div>

                {/* Room Type and Key Feature */}
                <div className="flex items-center gap-4 mt-2">
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                        <RoomTypeIcon className="w-4 h-4 text-green-700" />
                        <span className="capitalize">{roomType} Sharing</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H7m1 0V4" />
                        </svg>
                        <span>Wardrobe</span>
                    </div>
                </div>

                {/* Facilities */}
                <div className="flex flex-wrap items-center gap-2 mt-3">
                    {mainFacilities.map((facility, index) => (
                        <Badge
                            key={index}
                            variant="outline"
                            className="py-1 px-2 font-normal text-xs flex items-center gap-1"
                        >
                            {facility === 'Wifi' && <FaWifi className="w-3 h-3" />}
                            {facility === 'Electric' && <FaBolt className="w-3 h-3" />}
                            {facility === 'Water' && <FaTint className="w-3 h-3" />}
                            {facility}
                        </Badge>
                    ))}
                    {remainingCount > 0 && (
                        <Badge variant="outline" className="py-1 px-2 font-normal text-xs">
                            +{remainingCount} more
                        </Badge>
                    )}
                </div>

                {/* View Details Button */}
                <Link to={`/room/${room_id}`} className="block w-full mt-auto">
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

export default RoomCard;