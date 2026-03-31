import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { getMess } from '../api/listingService';
import MessCard from '../components/listings/MessCard';
import SkeletonCard from '../components/listings/SkeletonCard';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Button } from '../components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '../components/ui/sheet';
import { FaFilter, FaRupeeSign, FaSearch, FaUtensils, FaCrosshairs } from 'react-icons/fa';
import Pagination from '../components/ui/Pagination';
import { getUserLocation } from '../utils/distance';
import { useLoadScript, Autocomplete } from '@react-google-maps/api';

// ===== 1. Debounce Hook (Navin Add Kela) =====
const useDebounce = (value, delay) => {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
};

// Filter Controls Component
const MessFilterControls = ({ filters, setFilters, nearMeActive, nearMeLoading, onNearMe, onClearNearMe, onPlaceSelected, onClearSearch, isMapLoaded, autocompleteRef, selectedPlace, setSelectedPlace }) => {
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    return (
        <div className="mb-6">
            {/* Desktop Filters */}
            <div className="hidden md:flex flex-wrap items-center gap-4 p-4 bg-white rounded-xl border border-gray-200 shadow-lg">
                <div className="flex items-center gap-2 flex-[2] min-w-[320px]">
                    <FaSearch className="text-gray-400 flex-shrink-0" />
                    {isMapLoaded ? (
                        <Autocomplete
                            onLoad={(ref) => (autocompleteRef.current = ref)}
                            onPlaceChanged={onPlaceSelected}
                        >
                            <Input
                                placeholder="Search by college, area, or mess name..."
                                value={selectedPlace || filters.searchQuery}
                                onChange={(e) => {
                                    if (selectedPlace) setSelectedPlace('');
                                    handleFilterChange('searchQuery', e.target.value);
                                }}
                                className="w-full"
                            />
                        </Autocomplete>
                    ) : (
                        <Input
                            placeholder="Search by name or location..."
                            value={filters.searchQuery}
                            onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
                            className="w-full"
                        />
                    )}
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
                    className={`whitespace-nowrap ${nearMeActive ? 'bg-green-700 hover:bg-green-800' : 'text-green-700 border-green-700 hover:bg-green-50'}`}
                >
                    {nearMeLoading ? (
                        <span className="mr-1 inline-block h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    ) : (
                        <FaCrosshairs className="mr-1" />
                    )}
                    {nearMeLoading ? 'Locating...' : nearMeActive ? 'Clear' : 'Near Me'}
                </Button>

                {/* Distance Slider */}
                {nearMeActive && (
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500 whitespace-nowrap">
                            Within <strong>{filters.maxDistance}</strong> km
                        </span>
                        <input
                            type="range"
                            min="1"
                            max="20"
                            step="1"
                            value={filters.maxDistance}
                            onChange={(e) => handleFilterChange('maxDistance', Number(e.target.value))}
                            className="w-24 accent-green-700"
                        />
                    </div>
                )}

                <div className="flex items-center gap-2">
                    <FaRupeeSign className="text-gray-400" />
                    <Input
                        type="number"
                        placeholder="Min"
                        value={filters.minPrice}
                        onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                        className="max-w-[80px]"
                    />
                    <span className="text-gray-400">-</span>
                    <Input
                        type="number"
                        placeholder="Max"
                        value={filters.maxPrice}
                        onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                        className="max-w-[80px]"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <FaUtensils className="text-gray-400" />
                    <Select value={filters.messType} onValueChange={(value) => handleFilterChange('messType', value)}>
                        <SelectTrigger className="w-[140px]"><SelectValue placeholder="All Types" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Types</SelectItem>
                            <SelectItem value="veg">Pure Veg</SelectItem>
                            <SelectItem value="non-veg">Non-Veg Only</SelectItem>
                            <SelectItem value="both">Veg & Non-Veg</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex items-center gap-2 ml-auto">
                    <Select value={filters.sortBy} onValueChange={(value) => handleFilterChange('sortBy', value)}>
                        <SelectTrigger className="w-[180px]"><SelectValue placeholder="Newest First" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="newest_first">Newest First</SelectItem>
                            <SelectItem value="price_low_high">Price: Low to High</SelectItem>
                            <SelectItem value="price_high_low">Price: High to Low</SelectItem>
                            {nearMeActive && <SelectItem value="distance_closest">Distance: Closest First</SelectItem>}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Mobile Filters (Sheet) */}
            <div className="md:hidden">
                <div className="flex items-center gap-2 mb-4">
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
                            <Button variant="outline" className="flex-1"><FaFilter className="mr-2" /> Filters</Button>
                        </SheetTrigger>
                        <SheetContent side="bottom" className="h-[80vh] overflow-y-auto">
                            <SheetTitle className="mb-4">Filter Mess Services</SheetTitle>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Search College/Area/Name</label>
                                    {isMapLoaded ? (
                                        <Autocomplete
                                            onLoad={(ref) => (autocompleteRef.current = ref)}
                                            onPlaceChanged={onPlaceSelected}
                                        >
                                            <Input
                                                placeholder="Search by college, area, or name..."
                                                value={selectedPlace || filters.searchQuery}
                                                onChange={(e) => {
                                                    if (selectedPlace) setSelectedPlace('');
                                                    handleFilterChange('searchQuery', e.target.value);
                                                }}
                                            />
                                        </Autocomplete>
                                    ) : (
                                        <Input placeholder="Name or Location" value={filters.searchQuery} onChange={(e) => handleFilterChange('searchQuery', e.target.value)} />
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

                                <div className="grid grid-cols-2 gap-4">
                                    <Input type="number" placeholder="Min Price" value={filters.minPrice} onChange={(e) => handleFilterChange('minPrice', e.target.value)} />
                                    <Input type="number" placeholder="Max Price" value={filters.maxPrice} onChange={(e) => handleFilterChange('maxPrice', e.target.value)} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Mess Type</label>
                                    <Select value={filters.messType} onValueChange={(value) => handleFilterChange('messType', value)}>
                                        <SelectTrigger><SelectValue placeholder="Select Type" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All</SelectItem>
                                            <SelectItem value="veg">Pure Veg</SelectItem>
                                            <SelectItem value="non-veg">Non-Veg</SelectItem>
                                            <SelectItem value="both">Both</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Sort By</label>
                                    <Select value={filters.sortBy} onValueChange={(value) => handleFilterChange('sortBy', value)}>
                                        <SelectTrigger><SelectValue placeholder="Sort Order" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="newest_first">Newest First</SelectItem>
                                            <SelectItem value="price_low_high">Price: Low to High</SelectItem>
                                            <SelectItem value="price_high_low">Price: High to Low</SelectItem>
                                            {nearMeActive && <SelectItem value="distance_closest">Distance: Closest First</SelectItem>}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </div>
    );
};

const libraries = ['places'];

const MessPage = ({ headerContent }) => {
    const [messes, setMesses] = useState([]);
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
        minPrice: '',
        maxPrice: '',
        messType: 'all',
        sortBy: 'newest_first',
        userLat: null,
        userLng: null,
        maxDistance: 5,
    });

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 12;

    // Near Me handler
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
        setFilters(prev => ({ ...prev, userLat: null, userLng: null, sortBy: 'newest_first', maxDistance: 5 }));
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
            setFilters(prev => ({ ...prev, searchQuery: '', userLat: null, userLng: null, maxDistance: 5, sortBy: 'newest_first' }));
            setNearMeActive(false);
        } else {
            setFilters(prev => ({ ...prev, searchQuery: '' }));
        }
    };

    // Paginate messes
    const paginatedMesses = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return messes.slice(startIndex, startIndex + itemsPerPage);
    }, [messes, currentPage]);

    const handlePageChange = (page) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Debounced search query
    const debouncedSearchQuery = useDebounce(filters.searchQuery, 500);
    const debouncedMaxDistance = useDebounce(filters.maxDistance, 300);

    // Memoized filters for fetch dependency
    const memoizedFilters = useMemo(() => ({
        searchQuery: (nearMeActive && selectedPlace) ? '' : debouncedSearchQuery,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        messType: filters.messType,
        sortBy: filters.sortBy,
        lat: filters.userLat,
        lng: filters.userLng,
        maxDistance: filters.userLat ? debouncedMaxDistance : null,
    }), [
        debouncedSearchQuery,
        filters.minPrice,
        filters.maxPrice,
        filters.messType,
        filters.sortBy,
        filters.userLat,
        filters.userLng,
        debouncedMaxDistance,
        nearMeActive,
        selectedPlace
    ]);

    // Fetch messes — passes filters to backend API
    useEffect(() => {
        const fetchMesses = async () => {
            try {
                setLoading(true);
                const results = await getMess(memoizedFilters);
                setMesses(results || []);
            } catch (err) {
                setError('Failed to fetch mess services. Please try again later.');
                console.error("Error fetching messes:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchMesses();
    }, [memoizedFilters]);

    return (
        <div className="min-h-screen bg-gray-50">
            {headerContent}
            
            {/* Exact Banner as per your screenshot */}
            <div className="bg-green-900 py-12 px-4 text-white">
                <div className="container mx-auto text-center">
                    <h1 className="text-5xl font-bold mb-2">
                        Find Your Perfect <span className="text-yellow-300">Mess & Tiffin</span>
                    </h1>
                    <p className="text-lg max-w-2xl mx-auto mb-6">
                        Discover delicious and convenient mess services with the best amenities.
                        <br />
                        Filter by your preferences to find the perfect match.
                    </p>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                <MessFilterControls filters={filters} setFilters={setFilters} nearMeActive={nearMeActive} nearMeLoading={nearMeLoading} onNearMe={handleNearMe} onClearNearMe={handleClearNearMe} onPlaceSelected={handlePlaceSelected} onClearSearch={handleClearSearch} isMapLoaded={isMapLoaded} autocompleteRef={autocompleteRef} selectedPlace={selectedPlace} setSelectedPlace={setSelectedPlace} />

                <div className="flex justify-between items-center mb-4">
                    <p className="text-gray-600">
                        Showing <span className="font-semibold">{messes.length}</span> mess services
                        {nearMeActive && (
                            <span className="text-green-700 ml-1">within {filters.maxDistance} km</span>
                        )}
                    </p>
                    <Button variant="ghost" className="text-green-600 hover:text-green-700">
                        <FaFilter className="mr-2" /> Advanced Filters
                    </Button>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {Array.from({ length: 6 }).map((_, index) => <SkeletonCard key={index} />)}
                    </div>
                ) : error ? (
                    <div className="text-center py-12"><p className="text-red-500 text-lg">{error}</p></div>
                ) : messes.length > 0 ? (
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
                            {paginatedMesses.map(mess => (
                                <motion.div
                                    key={mess.mess_id}
                                    variants={{
                                        hidden: { opacity: 0, y: 20 },
                                        visible: { opacity: 1, y: 0 }
                                    }}
                                >
                                    <MessCard mess={mess} />
                                </motion.div>
                            ))}
                        </motion.div>
                        <Pagination
                            currentPage={currentPage}
                            totalItems={messes.length}
                            itemsPerPage={itemsPerPage}
                            onPageChange={handlePageChange}
                        />
                    </>
                ) : (
                    <div className="text-center py-12">
                        <FaUtensils className="mx-auto text-gray-400 text-4xl mb-4" />
                        <h3 className="text-xl font-semibold text-gray-800 mb-2">No mess services found</h3>
                        <p className="text-gray-600 mb-4">Try adjusting your filters.</p>
                        <Button onClick={() => {
                            setFilters({ searchQuery: '', minPrice: '', maxPrice: '', messType: 'all', sortBy: 'newest_first', userLat: null, userLng: null, maxDistance: 5 });
                            setNearMeActive(false);
                            setSelectedPlace('');
                        }}>Reset Filters</Button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MessPage;