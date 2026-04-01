import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { getRooms } from '../api/listingService';
import { Input } from '../components/ui/input';
import { Slider } from '../components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Button } from '../components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '../components/ui/sheet';
import { FaFilter, FaBed, FaRupeeSign, FaSearch, FaBars, FaCrosshairs } from 'react-icons/fa';
import RoomCard from '../components/listings/RoomCard';
import Pagination from '../components/ui/Pagination';
import { getUserLocation } from '../utils/distance';
import { useLoadScript, Autocomplete } from '@react-google-maps/api';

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
const FilterControls = ({ filters, setFilters, nearMeActive, nearMeLoading, onNearMe, onClearNearMe, onPlaceSelected, onClearSearch, isMapLoaded, autocompleteRef, selectedPlace, setSelectedPlace }) => {
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    return (
        <div className="mb-6">
            {/* Desktop Filters - Single Line Layout */}
            <div className="hidden md:flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
                {/* Search Bar — bigger and wider */}
                <div className="flex-1 flex items-center gap-2 bg-gray-50 rounded-lg px-4 py-3 border border-gray-200 min-w-[400px]">
                    <FaSearch className="text-gray-400 flex-shrink-0 text-xl" />
                    <div className="flex-1">
                        {isMapLoaded ? (
                            <Autocomplete
                                onLoad={(ref) => (autocompleteRef.current = ref)}
                                onPlaceChanged={onPlaceSelected}
                            >
                                <input
                                    type="text"
                                    placeholder="Search by college, area, or room title..."
                                    value={selectedPlace || filters.searchQuery}
                                    onChange={(e) => {
                                        if (selectedPlace) setSelectedPlace('');
                                        handleFilterChange('searchQuery', e.target.value);
                                    }}
                                    className="w-full outline-none bg-transparent text-base placeholder-gray-400"
                                    style={{ minWidth: '100%' }}
                                />
                            </Autocomplete>
                        ) : (
                            <input
                                type="text"
                                placeholder="Search by location or room title..."
                                value={filters.searchQuery}
                                onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
                                className="w-full outline-none bg-transparent text-base placeholder-gray-400"
                            />
                        )}
                    </div>
                    {(selectedPlace || filters.searchQuery) && (
                        <button
                            onClick={onClearSearch}
                            className="text-gray-400 hover:text-gray-600 flex-shrink-0"
                        >
                            ✕
                        </button>
                    )}
                </div>

                {/* Near Me Button */}
                <Button
                    variant={nearMeActive ? "default" : "outline"}
                    size="sm"
                    onClick={nearMeActive ? onClearNearMe : onNearMe}
                    disabled={nearMeLoading}
                    className={`whitespace-nowrap h-10 px-4 ${nearMeActive ? 'bg-green-700 hover:bg-green-800' : 'text-green-700 border-green-700 hover:bg-green-50'}`}
                >
                    {nearMeLoading ? (
                        <span className="mr-1 inline-block h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    ) : (
                        <FaCrosshairs className="mr-1" />
                    )}
                    {nearMeLoading ? 'Locating...' : nearMeActive ? 'Clear' : 'Near Me'}
                </Button>

                {/* Distance Slider (visible when Near Me is active) */}
                {nearMeActive && (
                    <div className="flex items-center gap-2 bg-gray-50 px-3 py-1 rounded-lg">
                        <span className="text-sm text-gray-500 whitespace-nowrap">
                            <strong>{filters.maxDistance}</strong> km
                        </span>
                        <input
                            type="range"
                            min="1"
                            max="20"
                            step="1"
                            value={filters.maxDistance}
                            onChange={(e) => handleFilterChange('maxDistance', Number(e.target.value))}
                            className="w-20 accent-green-700"
                        />
                    </div>
                )}

                {/* Max Price Slider */}
                <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg">
                    <FaRupeeSign className="text-gray-400 flex-shrink-0" />
                    <div className="w-[160px]">
                        <div className="flex items-center gap-1 mb-1">
                            <span className="text-xs text-gray-500">Up to</span>
                            <Input
                                type="number"
                                placeholder="50000"
                                value={filters.maxPrice}
                                onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                                className="h-7 w-[100px] text-xs px-2 py-0 text-center border-gray-200"
                            />
                        </div>
                        <Slider
                            min={0}
                            max={50000}
                            step={500}
                            value={[Number(filters.maxPrice) || 50000]}
                            onValueChange={([val]) => handleFilterChange('maxPrice', val === 0 ? '' : String(val))}
                            className="w-full"
                        />
                    </div>
                </div>

                {/* Room Type */}
                <Select value={filters.roomType} onValueChange={(value) => handleFilterChange('roomType', value)}>
                    <SelectTrigger className="w-[130px] h-10">
                        <SelectValue placeholder="All Types" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="single">Single</SelectItem>
                        <SelectItem value="double">Double</SelectItem>
                        <SelectItem value="triple">Triple</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Mobile Filters */}
            <div className="md:hidden">
                <div className="flex items-center justify-between mb-4">
                    {/* Near Me button (mobile) */}
                    <Button
                        variant={nearMeActive ? "default" : "outline"}
                        size="sm"
                        onClick={nearMeActive ? onClearNearMe : onNearMe}
                        disabled={nearMeLoading}
                        className={nearMeActive ? 'bg-green-700 hover:bg-green-800' : 'text-green-700 border-green-700'}
                    >
                        {nearMeLoading ? (
                            <span className="mr-1 inline-block h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <FaCrosshairs className="mr-1" />
                        )}
                        {nearMeLoading ? 'Locating...' : nearMeActive ? 'Clear' : 'Near Me'}
                    </Button>

                    <Sheet>
                        <SheetTrigger asChild>
                            <Button variant="outline" className="ml-2">
                                <FaFilter className="mr-2" /> Filters
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="bottom" className="h-[80vh] overflow-y-auto">
                            <SheetTitle className="mb-4">Filter Rooms</SheetTitle>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Search College/Area/Title</label>
                                    {isMapLoaded ? (
                                        <Autocomplete
                                            onLoad={(ref) => (autocompleteRef.current = ref)}
                                            onPlaceChanged={onPlaceSelected}
                                        >
                                            <Input
                                                placeholder="Search by college, area, or title..."
                                                value={selectedPlace || filters.searchQuery}
                                                onChange={(e) => {
                                                    if (selectedPlace) setSelectedPlace('');
                                                    handleFilterChange('searchQuery', e.target.value);
                                                }}
                                            />
                                        </Autocomplete>
                                    ) : (
                                        <Input
                                            placeholder="Search by location or title..."
                                            value={filters.searchQuery}
                                            onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
                                        />
                                    )}
                                </div>

                                {/* Distance Slider (mobile) */}
                                {nearMeActive && (
                                    <div>
                                        <label className="block text-sm font-medium mb-1">
                                            Distance: Within {filters.maxDistance} km
                                        </label>
                                        <input
                                            type="range"
                                            min="1"
                                            max="20"
                                            step="1"
                                            value={filters.maxDistance}
                                            onChange={(e) => handleFilterChange('maxDistance', Number(e.target.value))}
                                            className="w-full accent-green-700"
                                        />
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-medium mb-1">Max Rent</label>
                                    <div className="flex items-center gap-1 mb-2">
                                        <span className="text-sm text-gray-500">Up to</span>
                                        <Input
                                            type="number"
                                            placeholder="50000"
                                            value={filters.maxPrice}
                                            onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                                            className="h-8 text-sm py-0"
                                        />
                                    </div>
                                    <Slider
                                        min={0}
                                        max={50000}
                                        step={500}
                                        value={[Number(filters.maxPrice) || 50000]}
                                        onValueChange={([val]) => handleFilterChange('maxPrice', String(val))}
                                        className="w-full"
                                    />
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
                            </div>
                        </SheetContent>
                    </Sheet>
                    
                    <Button variant="outline" size="sm" className="ml-2">
                        <FaBars className="text-green-700" />
                    </Button>
                </div>
            </div>
        </div>
    );
};

const libraries = ['places'];

const RoomsPage = ({ headerContent }) => {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [nearMeActive, setNearMeActive] = useState(false);
    const [nearMeLoading, setNearMeLoading] = useState(false);
    const [selectedPlace, setSelectedPlace] = useState('');
    const autocompleteRef = useRef(null);

    const { isLoaded: isMapLoaded } = useLoadScript({
        googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY,
        libraries,
    });

    const [filters, setFilters] = useState({
        searchQuery: '',
        maxPrice: '',
        gender: 'any',
        roomType: 'all',
        userLat: null,
        userLng: null,
        maxDistance: 5,
    });

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 12;

    // Near Me handler — get browser location
    const handleNearMe = async () => {
        setNearMeLoading(true);
        try {
            const loc = await getUserLocation();
            setFilters(prev => ({ ...prev, userLat: loc.lat, userLng: loc.lng }));
            setNearMeActive(true);
        } catch (err) {
            alert(err.message || 'Could not get your location. Please try again.');
        } finally {
            setNearMeLoading(false);
        }
    };

    const handleClearNearMe = () => {
        setSelectedPlace('');
        setFilters(prev => ({ ...prev, userLat: null, userLng: null, maxDistance: 5 }));
        setNearMeActive(false);
    };

    // Google Places Autocomplete — location-based search by place name
    const handlePlaceSelected = () => {
        const place = autocompleteRef.current?.getPlace();
        if (place && place.geometry) {
            const placeName = place.formatted_address || place.name || '';
            setSelectedPlace(placeName);
            setFilters(prev => ({
                ...prev,
                searchQuery: '',
                userLat: place.geometry.location.lat(),
                userLng: place.geometry.location.lng(),
            }));
            setNearMeActive(true);
        }
    };

    // Clear search input (both text and place-based)
    const handleClearSearch = () => {
        setSelectedPlace('');
        if (nearMeActive) {
            setFilters(prev => ({ ...prev, searchQuery: '', userLat: null, userLng: null, maxDistance: 5 }));
            setNearMeActive(false);
        } else {
            setFilters(prev => ({ ...prev, searchQuery: '' }));
        }
    };

    // Paginate rooms
    const paginatedRooms = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return rooms.slice(startIndex, startIndex + itemsPerPage);
    }, [rooms, currentPage]);

    const handlePageChange = (page) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Debounced searchQuery
    const debouncedSearchQuery = useDebounce(filters.searchQuery, 500);
    const debouncedMaxDistance = useDebounce(filters.maxDistance, 300);

    // Memoized filters for fetch dependency
    const memoizedFilters = useMemo(() => {
        return {
            search: (nearMeActive && selectedPlace) ? '' : debouncedSearchQuery,
            maxPrice: filters.maxPrice,
            gender: filters.gender,
            roomType: filters.roomType,
            sortBy: filters.sortBy,
            lat: filters.userLat,
            lng: filters.userLng,
            maxDistance: filters.userLat ? debouncedMaxDistance : null,
        };
    }, [
        debouncedSearchQuery,
        filters.maxPrice,
        filters.gender,
        filters.roomType,
        filters.sortBy,
        filters.userLat,
        filters.userLng,
        debouncedMaxDistance,
        nearMeActive,
        selectedPlace
    ]);

    // Fetch rooms — passes filters to backend API
    useEffect(() => {
        const fetchRooms = async () => {
            setLoading(true);
            try {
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
    }, [memoizedFilters]);

    return (
        <div className="min-h-screen bg-gray-50">
            {headerContent}
            
            {/* Green Header Banner */}
            <div className="bg-green-900 py-12 px-4 text-white">
                <div className="container mx-auto px-4">
                    <h1 className="text-5xl font-bold text-center mb-8">
                        Find Your Perfect <span className="text-yellow-200">Student Home</span>
                    </h1>
                    <p className="text-center text-gray-200 max-w-2xl mx-auto">
                        Discover comfortable, affordable rooms tailored for students. Filter by budget, amenities, and location to find your ideal match.
                    </p>
                </div>
            </div>
            
            <div className="container mx-auto px-4 py-8">
                <FilterControls filters={filters} setFilters={setFilters} nearMeActive={nearMeActive} nearMeLoading={nearMeLoading} onNearMe={handleNearMe} onClearNearMe={handleClearNearMe} onPlaceSelected={handlePlaceSelected} onClearSearch={handleClearSearch} isMapLoaded={isMapLoaded} autocompleteRef={autocompleteRef} selectedPlace={selectedPlace} setSelectedPlace={setSelectedPlace} />

                {/* Results count */}
                {rooms.length > 0 && !loading && (
                    <div className="mb-4">
                        <p className="text-gray-600">
                            Showing <span className="font-semibold">{rooms.length}</span> properties
                            {nearMeActive && (
                                <span className="text-green-700 ml-1">within {filters.maxDistance} km</span>
                            )}
                        </p>
                    </div>
                )}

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
                            {paginatedRooms.map(room => (
                                <motion.div
                                    key={room.room_id}
                                    variants={{
                                        hidden: { opacity: 0, y: 20 },
                                        visible: { opacity: 1, y: 0 }
                                    }}
                                >
                                    <RoomCard room={room} showAvailability={true} />
                                </motion.div>
                            ))}
                        </motion.div>
                        <Pagination
                            currentPage={currentPage}
                            totalItems={rooms.length}
                            itemsPerPage={itemsPerPage}
                            onPageChange={handlePageChange}
                        />
                    </>
                ) : (
                    <div className="text-center py-12">
                        <FaSearch className="mx-auto text-gray-400 text-4xl mb-4" />
                        <h3 className="text-xl font-semibold text-gray-800 mb-2">No rooms found</h3>
                        <p className="text-gray-600 mb-4">
                            Try adjusting your filters to find what you're looking for.
                        </p>
                        <Button onClick={() => {
                            setFilters({
                                searchQuery: '',
                                maxPrice: '',
                                gender: 'any',
                                roomType: 'all',
                                availableOnly: false,
                                userLat: null,
                                userLng: null,
                                maxDistance: 5,
                            });
                            setNearMeActive(false);
                            setSelectedPlace('');
                        }}>
                            Reset Filters
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default RoomsPage;