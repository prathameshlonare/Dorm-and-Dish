import React from 'react';
import { Link } from 'react-router-dom';
import { FaBed } from 'react-icons/fa'; 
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
        description, 
        rent, 
        roomType, 
        facilities = [] 
    } = room;

    // Kahi mukhya facilities dakhva
    const highlightFacilities = facilities.slice(0, 3);
    const remainingCount = facilities.length - highlightFacilities.length;

    // Room type sathi icon select kara
    const RoomTypeIcon = FaBed; 

    return (
        <Card className="overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300 group border border-gray-200 bg-white">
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
                
                {/* Rent Badge (Image chya var) */}
                <Badge 
                    variant="secondary" 
                    className="absolute top-3 right-3 bg-green-900/80 text-white font-bold border-none text-sm py-1 px-3"
                >
                    ₹{rent.toLocaleString('en-IN')}
                </Badge>
            </div>
            
            {/* Custom Padding for Card Content */}
            <CardContent className="p-4 space-y-3">
                {/* Title */}
                <h3 className="text-lg font-bold text-gray-800 truncate group-hover:text-primary transition-colors">
                    <Link to={`/room/${room_id}`}>{title}</Link>
                </h3>

                {/* Description */}
                <p className="text-sm text-gray-600 line-clamp-2 h-[40px]">
                    {description || "No description available."}
                </p>

                {/* Room Type (Icon sobat) */}
                <div className="flex items-center gap-2 text-gray-500 text-sm">
                    <RoomTypeIcon className="w-4 h-4" />
                    <span className="capitalize">{roomType} Sharing</span>
                </div>

                {/* Facilities (Icons sobat) */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 border-t pt-3 mt-3">
                    {highlightFacilities.map((facility, index) => (
                        <Badge key={index} variant="outline" className="py-1 px-2 font-normal">
                            {facility}
                        </Badge>
                    ))}
                    {remainingCount > 0 && (
                        <span className="font-semibold text-gray-400">+{remainingCount} more</span>
                    )}
                </div>
                
                {/* View Details Button */}
                <Link to={`/room/${room_id}`} className="block w-full pt-2">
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

export default RoomCard;