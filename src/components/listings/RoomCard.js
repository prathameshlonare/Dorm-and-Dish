import React from 'react';
import { Link } from 'react-router-dom';
import { FaMapMarkerAlt, FaStar, FaWifi, FaBolt, FaTint, FaBed } from 'react-icons/fa';
// Shadcn components
import { Card, CardContent } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";

const RoomCard = ({ room, showAvailability = false }) => {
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
        verified = false,
        is_available,
        availability
    } = room;

    // Check if room is available - handle both boolean and string values
    const isAvailable = (is_available !== undefined && is_available !== false && is_available !== 'false') 
        ? true 
        : (availability !== undefined && availability !== false && availability !== 'false')
            ? true 
            : false;

    // Kahi mukhya facilities dakhva
    const mainFacilities = facilities.slice(0, 3);
    const remainingCount = facilities.length - mainFacilities.length;

    // Room type sathi icon select kara
    const RoomTypeIcon = FaBed;

    return (
<<<<<<< HEAD
        <div className="card">
            {/* --- NAVIN AANI UPDATED PART --- */}
            {/* Check kara ki room.imageUrl ahe ka. Jar asel, tar <img> tag dakhva. */}
            {/* Jar nasel, tar adhi sarkha placeholder dakhva. */}
            {room.imageUrl ? (
                <img src={room.imageUrl} alt={room.title} className="card-image" />
            ) : (
                <div className="card-image-placeholder"></div>
            )}
            {/* ----------------------------- */}

            <div className="card-body">
                <h3>{room.title}</h3>
                <p className="rent">₹{room.rent} / month</p>
                <p className="facilities">
                    Facilities: {Array.isArray(room.facilities) ? room.facilities.join(', ') : 'N/A'}
                </p>
                
                <Link to={`/room/${room.room_id}`}>
                    <button className="btn-card">View Details</button>
=======
        <Card className="overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300 group border border-gray-200 bg-white h-full flex flex-col">
            <div className="relative h-48 min-h-[200px] overflow-hidden">
                {/* Image */}
                <Link to={`/rooms/${room_id}`} className="block h-full">
                    {cover_photo_url ? (
                        <img
                            src={cover_photo_url}
                            alt={title || 'Room Image'}
                            className="w-full h-48 object-cover"
                            loading='lazy'
                        />
                    ) : (
                        <div className="w-full h-full min-h-[200px] bg-gray-200 flex items-center justify-center">
                            <span className="text-gray-500">No Image Available</span>
                        </div>
                    )}
>>>>>>> temp-changes
                </Link>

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

                {/* Availability Badge (top left) */}
                {showAvailability && (
                    <Badge
                        variant={isAvailable ? "secondary" : "destructive"}
                        className={`absolute top-3 left-3 font-bold border-none text-xs py-1 px-2 flex items-center gap-1 ${isAvailable ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}
                    >
                        {isAvailable ? 'Available' : 'Unavailable'}
                    </Badge>
                )}
            </div>

            {/* Card Content */}
            <CardContent className="p-3 space-y-2 flex-grow overflow-hidden">
                {/* Title with Rating on right */}
                <div className="flex justify-between items-start gap-2">
                    <h3 className="text-lg font-bold text-gray-800 group-hover:text-primary transition-colors truncate flex-1">
                        <Link to={`/rooms/${room_id}`}>{title}</Link>
                    </h3>
                    <div className="flex items-center gap-1 bg-green-900/80 text-white font-bold text-sm py-1 px-2 rounded flex-shrink-0">
                        <FaStar className="w-3 h-3" />
                        {rating.toFixed(1)}
                    </div>
                </div>

                {/* Verified Badge */}
                {verified && (
                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 text-xs w-fit">
                        VERIFIED
                    </Badge>
                )}

                {/* Location */}
                <div className="flex items-center gap-1 text-gray-600 text-sm">
                    <FaMapMarkerAlt className="w-4 h-4 text-green-700 flex-shrink-0" />
                    <span className="truncate">
                        {location?.address
                            ? location.address
                            : typeof location === 'string'
                                ? location
                                : "Near University Campus"}
                    </span>
                </div>

                {/* Room Type and Key Feature */}
                <div className="flex items-center gap-2 mt-1 overflow-hidden">
                    <div className="flex items-center gap-1 text-sm text-gray-600 whitespace-nowrap">
                        <RoomTypeIcon className="w-4 h-4 text-green-700 flex-shrink-0" />
                        <span className="capitalize">{roomType} Sharing</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-600 whitespace-nowrap">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-700 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H7m1 0V4" />
                        </svg>
                        <span>Wardrobe</span>
                    </div>
                </div>

                {/* Facilities */}
                <div className="flex flex-wrap items-center gap-1 mt-2 overflow-hidden">
                    {mainFacilities.map((facility, index) => (
                        <Badge
                            key={index}
                            variant="outline"
                            className="py-0.5 px-1.5 font-normal text-xs flex items-center gap-1"
                        >
                            {facility === 'Wifi' && <FaWifi className="w-3 h-3" />}
                            {facility === 'Electric' && <FaBolt className="w-3 h-3" />}
                            {facility === 'Water' && <FaTint className="w-3 h-3" />}
                            {facility}
                        </Badge>
                    ))}
                    {remainingCount > 0 && (
                        <Badge variant="outline" className="py-0.5 px-1.5 font-normal text-xs">
                            +{remainingCount}
                        </Badge>
                    )}
                </div>

                {/* View Details Button */}
                <Link to={`/rooms/${room_id}`} className="block w-full mt-auto">
                    <Button
                        variant="default"
                        className={`w-full font-semibold rounded-lg py-2 flex items-center justify-center gap-2 ${isAvailable ? 'bg-green-700 hover:bg-green-800 text-white' : 'bg-gray-400 hover:bg-gray-500 text-white'}`}
                        disabled={!isAvailable}
                    >
                        {isAvailable ? (
                            <>
                                View Details
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                </svg>
                            </>
                        ) : (
                            'Unavailable'
                        )}
                    </Button>
                </Link>
            </CardContent>
        </Card>
    );
};

export default RoomCard;