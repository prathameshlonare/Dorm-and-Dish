import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { getRooms } from '../api/listingService';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Button } from '../components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '../components/ui/sheet';
import { FaFilter, FaBed, FaMale, FaFemale, FaRupeeSign, FaSearch, FaMapMarkerAlt } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import RoomCard from '../components/listings/RoomCard';
import Spinner from '../components/common/Spinner';
import { useAuth } from '../context/AuthContext';

// Debounce Hook (specifically for search)
const useDebounce = (value, delay) => {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        // Cleanup function to clear timeout if value or delay changes
        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
};

// Filter Controls Component (Mobile & Desktop)
const FilterControls = ({ filters, setFilters, userLocation }) => {
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const handleLocationSearch = () => {
        if (userLocation) {
            setFilters(prev => ({
                ...prev,
                userLat: userLocation.lat,
                userLng: userLocation.lng,
                maxDistance: prev.maxDistance || 5
            }));
        } else {
            setFilters(prev => ({
                ...prev,
                userLat: null,
                userLng: null,
                maxDistance: null
            }));
        }
    };

    return (
        <div className="mb-6">
            {/* Desktop Filters */}
            <div className="hidden md:flex flex-wrap items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                <div className="flex items-center gap-2">
                    <FaSearch className="text-gray-400" />
                    {/* CHANGED: Use debounced search input */}
                    <Input
                        placeholder="Search by location or title..."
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
                            <SelectItem value="all">All Types</SelectItem>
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

                {/* Location-Based Search Button */}
                {userLocation && (
                    <Button variant="outline" size="sm" onClick={handleLocationSearch}>
                        <FaMapMarkerAlt className="mr-2" />
                        Near Me
                    </Button>
                )}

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
                            {userLocation && <SelectItem value="distance_closest">Distance: Closest First</SelectItem>}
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
                                <label className="block text-sm font-medium mb-1">Search Location/Title</label>
                                {/* CHANGED: Use debounced search input */}
                                <Input
                                    placeholder="Search by location or title..."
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
                                        <SelectItem value="all">All Types</SelectItem>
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

                            {/* Location-Based Search Button */}
                            {userLocation && (
                                <Button variant="outline" onClick={handleLocationSearch} className="w-full">
                                    <FaMapMarkerAlt className="mr-2" />
                                    Search Near My Location
                                </Button>
                            )}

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
                                        {userLocation && <SelectItem value="distance_closest">Distance: Closest First</SelectItem>}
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
        searchQuery: '', // This will be debounced
        minPrice: '',
        maxPrice: '',
        gender: 'any',
        roomType: 'all',
        sortBy: 'newest_first',
        // Location-based search filters
        userLat: null,
        userLng: null,
        maxDistance: 5, // Default 5km
    });

    const { user } = useAuth(); // Get user context
    const [userLocation, setUserLocation] = useState(null);

    // Get user's location from their profile (assuming it's stored)
    useEffect(() => {
        if (user?.profile?.college_location) {
            setUserLocation({
                lat: user.profile.college_location.lat,
                lng: user.profile.college_location.lng
            });
        } else if (user?.profile?.current_location) {
            setUserLocation({
                lat: user.profile.current_location.lat,
                lng: user.profile.current_location.lng
            });
        }
    }, [user]);

    // Debounced searchQuery (only this value is debounced)
    const debouncedSearchQuery = useDebounce(filters.searchQuery, 500); // 500ms delay

    // Memoized filters object (excluding searchQuery which is debounced)
    const memoizedFilters = useMemo(() => {
        return {
            searchQuery: debouncedSearchQuery, // Use debounced value
            minPrice: filters.minPrice,
            maxPrice: filters.maxPrice,
            gender: filters.gender,
            roomType: filters.roomType,
            sortBy: filters.sortBy,
            userLat: filters.userLat,
            userLng: filters.userLng,
            maxDistance: filters.maxDistance,
        };
    }, [
        debouncedSearchQuery, // Dependency: when this changes, memoizedFilters recalculates
        filters.minPrice,
        filters.maxPrice,
        filters.gender,
        filters.roomType,
        filters.sortBy,
        filters.userLat,
        filters.userLng,
        filters.maxDistance
    ]);

    // Fetch rooms effect - depends on memoizedFilters
    useEffect(() => {
        const fetchRooms = async () => {
            setLoading(true);
            try {
                // Pass all filters including location to the API
                const results = await getRooms(memoizedFilters);
                setRooms(results || []);
            } catch (err) {
                setError('Failed to fetch rooms. Please try again later.');
                console.error("Error fetching rooms:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchRooms();
    }, [memoizedFilters]); // Dependency: only runs when memoizedFilters changes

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

                <FilterControls filters={filters} setFilters={setFilters} userLocation={userLocation} />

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
                        <motion.div
                            initial="hidden"
                            animate="visible"
                            variants={{
                                hidden: { opacity: 0 },
                                visible: {
                                    opacity: 1,
                                    transition: {
                                        staggerChildren: 0.1
                                    }
                                }
                            }}
                            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                        >
                            {rooms.map(room => (
                                <motion.div
                                    key={room.room_id}
                                    variants={{
                                        hidden: { opacity: 0, y: 20 },
                                        visible: { opacity: 1, y: 0 }
                                    }}
                                >
                                    <RoomCard room={room} />
                                </motion.div>
                            ))}
                        </motion.div>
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
                            roomType: 'all',
                            sortBy: 'newest_first',
                            userLat: null,
                            userLng: null,
                            maxDistance: 5,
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