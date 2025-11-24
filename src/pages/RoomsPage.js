import React, { useState, useEffect } from 'react';
import { getRooms } from '../api/listingService';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Button } from '../components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '../components/ui/Sheet';
import { FaFilter, FaBed, FaMale, FaFemale, FaRupeeSign, FaSearch } from 'react-icons/fa';
import { Link } from 'react-router-dom';

// Room Card Component (uiverse inspired design)
const RoomCard = ({ room }) => {
    // Helper function to get gender icon
    const getGenderIcon = (gender) => {
        switch (gender) {
            case 'boys': return <FaMale className="text-blue-500" title="For Boys" />;
            case 'girls': return <FaFemale className="text-pink-500" title="For Girls" />;
            default: return null; // Jar 'any' asel tar icon dakhvu naka
        }
    };

    // Helper function to format room type
    const getRoomTypeLabel = (type) => {
        if (!type) return '';
        return type.charAt(0).toUpperCase() + type.slice(1); // 'single' -> 'Single'
    };

    return (
        <div className="group relative flex flex-col bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100">
            {/* Cover Photo */}
            <div className="relative h-48 w-full overflow-hidden">
                <Link to={`/room/${room.room_id}`}>
                    <img
                        src={room.cover_photo_url}
                        alt={room.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                </Link>
                <div className="absolute top-3 right-3 bg-white/80 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-semibold text-gray-800">
                    ₹{room.rent}
                </div>
            </div>

            {/* Card Content */}
            <div className="p-4 flex-grow">
                <h3 className="font-bold text-lg text-gray-800 truncate" title={room.title}>{room.title}</h3>
                <p className="text-gray-600 text-sm mt-1 line-clamp-2 h-10">{room.description}</p>

                <div className="flex items-center justify-between mt-3 text-sm">
                    <div className="flex items-center gap-1 text-gray-700">
                        <FaBed className="text-gray-400" />
                        <span>{getRoomTypeLabel(room.roomType)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                        {getGenderIcon(room.gender)}
                    </div>
                </div>

                <div className="flex flex-wrap gap-1 mt-3">
                    {room.facilities?.slice(0, 3).map((facility, index) => (
                        <span key={index} className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
                            {facility}
                        </span>
                    ))}
                    {room.facilities?.length > 3 && (
                        <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
                            +{room.facilities.length - 3} more
                        </span>
                    )}
                </div>
            </div>

            {/* Action Button - Updated with asChild prop */}
            <Button asChild className="w-full bg-gradient-to-r from-green-500 to-green-700 hover:from-green-600 hover:to-green-800 text-white py-2 rounded-t-none h-12 text-base font-semibold">
                <Link to={`/room/${room.room_id}`}>
                    View Details
                </Link>
            </Button>
        </div>
    );
};

// Filter Controls Component (Mobile & Desktop)
const FilterControls = ({ filters, setFilters }) => {
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    return (
        <div className="mb-6">
            {/* Desktop Filters */}
            <div className="hidden md:flex flex-wrap items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                <div className="flex items-center gap-2">
                    <FaSearch className="text-gray-400" />
                    <Input
                        placeholder="Search by location..."
                        value={filters.searchQuery}
                        onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
                        className="max-w-xs"
                    />
                </div>

                <div className="flex items-center gap-2">
                    <FaRupeeSign className="text-gray-400" />
                    <Input
                        type="number"
                        placeholder="Min Rent"
                        value={filters.minPrice}
                        onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                        className="max-w-[100px]"
                    />
                    <span className="text-gray-400">to</span>
                    <Input
                        type="number"
                        placeholder="Max Rent"
                        value={filters.maxPrice}
                        onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                        className="max-w-[100px]"
                    />
                </div>

                <div className="flex items-center gap-2">
                    <FaBed className="text-gray-400" />
                    <Select value={filters.roomType} onValueChange={(value) => handleFilterChange('roomType', value)}>
                        <SelectTrigger className="w-[120px]">
                            <SelectValue placeholder="Room Type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="single">Single</SelectItem>
                            <SelectItem value="double">Double</SelectItem>
                            <SelectItem value="triple">Triple</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex items-center gap-2">
                    {filters.gender === 'boys' ? <FaMale className="text-blue-500" /> :
                        filters.gender === 'girls' ? <FaFemale className="text-pink-500" /> :
                            <span className="text-gray-400">Any</span>}
                    <Select value={filters.gender} onValueChange={(value) => handleFilterChange('gender', value)}>
                        <SelectTrigger className="w-[120px]">
                            <SelectValue placeholder="Gender" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="any">Any</SelectItem>
                            <SelectItem value="boys">Boys</SelectItem>
                            <SelectItem value="girls">Girls</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex items-center gap-2">
                    <Select value={filters.sortBy} onValueChange={(value) => handleFilterChange('sortBy', value)}>
                        <SelectTrigger className="w-[150px]">
                            <SelectValue placeholder="Sort By" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="newest_first">Newest First</SelectItem>
                            <SelectItem value="oldest_first">Oldest First</SelectItem>
                            <SelectItem value="price_low_high">Price: Low to High</SelectItem>
                            <SelectItem value="price_high_low">Price: High to Low</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Mobile Filters */}
            <div className="md:hidden">
                <Sheet>
                    <SheetTrigger asChild>
                        <Button variant="outline" className="w-full">
                            <FaFilter className="mr-2" /> Filters
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="bottom" className="h-[80vh] overflow-y-auto">
                        <SheetTitle className="mb-4">Filter Rooms</SheetTitle>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Search Location</label>
                                <Input
                                    placeholder="Search by location..."
                                    value={filters.searchQuery}
                                    onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Min Rent</label>
                                    <Input
                                        type="number"
                                        placeholder="Min"
                                        value={filters.minPrice}
                                        onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Max Rent</label>
                                    <Input
                                        type="number"
                                        placeholder="Max"
                                        value={filters.maxPrice}
                                        onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Room Type</label>
                                <Select value={filters.roomType} onValueChange={(value) => handleFilterChange('roomType', value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Room Type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="single">Single</SelectItem>
                                        <SelectItem value="double">Double</SelectItem>
                                        <SelectItem value="triple">Triple</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Gender</label>
                                <Select value={filters.gender} onValueChange={(value) => handleFilterChange('gender', value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Gender" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="any">Any</SelectItem>
                                        <SelectItem value="boys">Boys</SelectItem>
                                        <SelectItem value="girls">Girls</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Sort By</label>
                                <Select value={filters.sortBy} onValueChange={(value) => handleFilterChange('sortBy', value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Sort Order" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="newest_first">Newest First</SelectItem>
                                        <SelectItem value="oldest_first">Oldest First</SelectItem>
                                        <SelectItem value="price_low_high">Price: Low to High</SelectItem>
                                        <SelectItem value="price_high_low">Price: High to Low</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </SheetContent>
                </Sheet>
            </div>
        </div>
    );
};

const RoomsPage = ({ headerContent }) => {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [filters, setFilters] = useState({
        searchQuery: '',
        minPrice: '',
        maxPrice: '',
        gender: 'any',
        roomType: '',
        bathroom: 'any',
        kitchen: false,
        sortBy: 'newest_first',
    });

    useEffect(() => {
        const fetchRooms = async () => {
            try {
                setLoading(true);
                const results = await getRooms(filters);
                setRooms(results || []);
            } catch (err) {
                setError('Failed to fetch rooms. Please try again later.');
                console.error("Error fetching rooms:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchRooms();
    }, [filters]);

    return (
        <div className="min-h-screen bg-gray-50">
            {headerContent}
            <div className="container mx-auto px-4 py-8">
                <div className="mb-8 text-center">
                    <h1 className="text-4xl font-bold text-gray-800 mb-2">Find Your Perfect Room</h1>
                    <p className="text-gray-600 max-w-2xl mx-auto">
                        Discover comfortable and affordable rooms with the best amenities. Filter by your preferences to find the perfect match.
                    </p>
                </div>

                <FilterControls filters={filters} setFilters={setFilters} />

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {Array.from({ length: 6 }).map((_, index) => (
                            <div key={index} className="bg-white rounded-xl shadow-md p-4 animate-pulse">
                                <div className="h-48 bg-gray-200 rounded-lg mb-4"></div>
                                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                                <div className="h-3 bg-gray-200 rounded w-1/2 mb-4"></div>
                                <div className="h-10 bg-gray-200 rounded-lg"></div>
                            </div>
                        ))}
                    </div>
                ) : error ? (
                    <div className="text-center py-12">
                        <p className="text-red-500 text-lg">{error}</p>
                        <Button onClick={() => window.location.reload()} className="mt-4">
                            Retry
                        </Button>
                    </div>
                ) : rooms.length > 0 ? (
                    <>
                        <div className="mb-4 flex justify-between items-center">
                            <p className="text-gray-600">
                                Showing <span className="font-semibold">{rooms.length}</span> results
                            </p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {rooms.map(room => (
                                <RoomCard key={room.room_id} room={room} />
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="text-center py-12">
                        <FaSearch className="mx-auto text-gray-400 text-4xl mb-4" />
                        <h3 className="text-xl font-semibold text-gray-800 mb-2">No rooms found</h3>
                        <p className="text-gray-600 mb-4">
                            Try adjusting your filters to find what you're looking for.
                        </p>
                        <Button onClick={() => setFilters({
                            searchQuery: '',
                            minPrice: '',
                            maxPrice: '',
                            gender: 'any',
                            roomType: '',
                            bathroom: 'any',
                            kitchen: false,
                            sortBy: 'newest_first',
                        })}>
                            Reset Filters
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default RoomsPage;