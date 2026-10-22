import React, { useState, useEffect, useMemo, useRef, useTransition, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getMess, getRecommendations, getProfile } from '../api/listingService';
import MessCard from '../components/listings/MessCard';
import { Input } from '../components/ui/input';
import { Slider } from '../components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Button } from '../components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '../components/ui/sheet';
import { FaFilter, FaRupeeSign, FaSearch, FaUtensils, FaCrosshairs, FaStar, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import Pagination from '../components/ui/Pagination';
import { getUserLocation, applyRoadDistances } from '../utils/distance';
import { useGoogleMaps } from '../context/GoogleMapsContext';
import { Autocomplete } from '@react-google-maps/api';
import useDebounce from '../hooks/useDebounce';
import { useAuth } from '../context/AuthContext';
import { toast } from "sonner";

// Filter Controls Component
const MessFilterControls = ({ filters, setFilters, nearMeActive, nearMeLoading, onNearMe, onClearNearMe, onPlaceSelected, onClearSearch, isMapsAvailable, autocompleteRef, selectedPlace, setSelectedPlace, onFilterChange, isPending, setFiltersOptimized }) => {
    const handleFilterChange = (key, value) => {
        if (setFiltersOptimized) {
            setFiltersOptimized(key, value);
        } else {
            setFilters(prev => ({ ...prev, [key]: value }));
        }
        if (onFilterChange) onFilterChange();
    };

    return (
        <div className="mb-6">
            {/* Desktop Filters - Single Line Layout */}
            <div className={`hidden md:flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-200 shadow-sm ${isPending ? 'opacity-70' : ''}`}>
                {/* Search Bar — bigger and wider */}
                <div className="flex-1 flex items-center gap-2 bg-gray-50 rounded-lg px-4 py-3 border border-gray-200 min-w-[400px]">
                    <FaSearch className="text-gray-400 flex-shrink-0 text-xl" />
                    <div className="flex-1">
                        {isMapsAvailable ? (
                            <Autocomplete
                                onLoad={(ref) => (autocompleteRef.current = ref)}
                                onPlaceChanged={onPlaceSelected}
                            >
                                <input
                                    type="text"
                                    placeholder="Search by college, area, or mess name..."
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
                                placeholder="Search by name or location..."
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

                {/* Distance Slider */}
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
                                placeholder="10000"
                                value={filters.maxPrice}
                                onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                                className="h-7 w-[100px] text-xs px-2 py-0 text-center border-gray-200"
                            />
                        </div>
                        <Slider
                            min={0}
                            max={10000}
                            step={100}
                            value={[Number(filters.maxPrice) || 10000]}
                            onValueChange={([val]) => handleFilterChange('maxPrice', val === 0 ? '' : String(val))}
                            className="w-full"
                        />
                    </div>
                </div>

                {/* Mess Type */}
                <Select value={filters.messType} onValueChange={(value) => handleFilterChange('messType', value)}>
                    <SelectTrigger className="w-[140px] h-10">
                        <SelectValue placeholder="All Types" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="veg">Pure Veg</SelectItem>
                        <SelectItem value="non-veg">Non-Veg Only</SelectItem>
                        <SelectItem value="both">Veg & Non-Veg</SelectItem>
                    </SelectContent>
                </Select>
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
                                    {isMapsAvailable ? (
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

                                <div>
                                    <label className="block text-sm font-medium mb-1">Max Price</label>
                                    <div className="flex items-center gap-1 mb-2">
                                        <span className="text-sm text-gray-500">Up to</span>
                                        <Input type="number" placeholder="10000" value={filters.maxPrice} onChange={(e) => handleFilterChange('maxPrice', e.target.value)} className="h-8 text-sm py-0" />
                                    </div>
                                    <Slider
                                        min={0}
                                        max={10000}
                                        step={100}
                                        value={[Number(filters.maxPrice) || 10000]}
                                        onValueChange={([val]) => handleFilterChange('maxPrice', String(val))}
                                        className="w-full"
                                    />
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
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </div>
    );
};

const MessPage = ({ headerContent }) => {
    const [searchParams] = useSearchParams();
    const { user } = useAuth();
    const [messes, setMesses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [nearMeActive, setNearMeActive] = useState(false);
    const [nearMeLoading, setNearMeLoading] = useState(false);
    const [selectedPlace, setSelectedPlace] = useState('');
    const autocompleteRef = useRef(null);

    // Recommendations state
    const [recommendedMesses, setRecommendedMesses] = useState([]);
    const [loadingRecommendations, setLoadingRecommendations] = useState(false);
    const recommendedScrollRef = useRef(null);
    const [isPending, startTransition] = useTransition();

    const { isLoaded: isMapLoaded, isMapsAvailable } = useGoogleMaps();

    const [filters, setFilters] = useState(() => {
        const urlSearch = searchParams.get('searchQuery') || '';
        const urlMessType = searchParams.get('messType') || 'all';
        return {
            searchQuery: urlSearch,
            maxPrice: '',
            messType: urlMessType,
            userLat: null,
            userLng: null,
            maxDistance: 5,
        };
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
             toast.error(err.message || 'Could not get your location. Please try again.');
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

    // Paginate messes
    const paginatedMesses = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return messes.slice(startIndex, startIndex + itemsPerPage);
    }, [messes, currentPage]);

    const handlePageChange = (page) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleFilterChange = () => {
        startTransition(() => {
            setCurrentPage(1);
        });
    };

    const setFiltersOptimized = (key, value) => {
        startTransition(() => {
            setFilters(prev => ({ ...prev, [key]: value }));
        });
    };

    // Debounced search query
    const debouncedSearchQuery = useDebounce(filters.searchQuery, 500);
    const debouncedMaxDistance = useDebounce(filters.maxDistance, 300);

    // Memoized filters for fetch dependency
    const memoizedFilters = useMemo(() => ({
        searchQuery: (nearMeActive && selectedPlace) ? '' : debouncedSearchQuery,
        maxPrice: filters.maxPrice,
        messType: filters.messType,
        sortBy: filters.sortBy,
        lat: filters.userLat,
        lng: filters.userLng,
        maxDistance: filters.userLat ? debouncedMaxDistance : null,
    }), [
        debouncedSearchQuery,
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
                let messesList = results || [];
                if (messesList.length > 0 && nearMeActive && filters.userLat && filters.userLng && isMapsAvailable) {
                    messesList = await applyRoadDistances(messesList, filters.userLat, filters.userLng);
                }
                setMesses(messesList);
            } catch (err) {
                setError('Failed to fetch mess services. Please try again later.');
                console.error("Error fetching messes:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchMesses();
    }, [memoizedFilters, nearMeActive, filters.userLat, filters.userLng, isMapsAvailable]);

    // Fetch mess recommendations — only for logged-in students with completed profiles
    useEffect(() => {
        const fetchRecommendations = async () => {
            if (!user || user.role !== 'student' || !user.profileComplete) return;
            setLoadingRecommendations(true);
            try {
                const recommendationsData = await getRecommendations('mess', 8);
                let recs = recommendationsData?.recommendations || [];

                if (recs.length > 0 && isMapsAvailable) {
                    const profileData = await getProfile().catch(() => null);
                    if (profileData) {
                        const collegeLat = profileData?.personal?.collegeLat;
                        const collegeLng = profileData?.personal?.collegeLng;
                        if (collegeLat && collegeLng) {
                            recs = await applyRoadDistances(recs, collegeLat, collegeLng);
                        }
                    }
                }

                setRecommendedMesses(recs);
            } catch (err) {
                console.error('Error fetching mess recommendations:', err);
                setRecommendedMesses([]);
            } finally {
                setLoadingRecommendations(false);
            }
        };
        fetchRecommendations();
    }, [user, isMapLoaded, isMapsAvailable]);

    // Scroll handler for recommendations carousel
    const scrollRecommendations = useCallback((direction) => {
        const container = recommendedScrollRef.current;
        if (container) {
            container.scrollTo({
                left: container.scrollLeft + (direction === 'left' ? -340 : 340),
                behavior: 'smooth',
            });
        }
    }, [recommendedScrollRef]);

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
                <MessFilterControls filters={filters} setFilters={setFilters} nearMeActive={nearMeActive} nearMeLoading={nearMeLoading} onNearMe={handleNearMe} onClearNearMe={handleClearNearMe} onPlaceSelected={handlePlaceSelected} onClearSearch={handleClearSearch} isMapsAvailable={isMapsAvailable} autocompleteRef={autocompleteRef} selectedPlace={selectedPlace} setSelectedPlace={setSelectedPlace} onFilterChange={handleFilterChange} isPending={isPending} setFiltersOptimized={setFiltersOptimized} />

                {/* ── Recommended For You ── skeleton while loading */}
                {loadingRecommendations && (
                    <div className="mb-8">
                        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <FaStar className="text-yellow-500" /> Recommended For You
                        </h2>
                        <div className="flex flex-nowrap gap-4 overflow-x-hidden pb-4">
                            {Array.from({ length: 4 }).map((_, i) => (
                                <div key={i} className="w-[280px] sm:w-[320px] bg-white rounded-xl shadow-md p-4 animate-pulse snap-start flex-shrink-0">
                                    <div className="h-48 bg-gray-200 rounded-lg mb-4" />
                                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                                    <div className="h-3 bg-gray-200 rounded w-1/2 mb-4" />
                                    <div className="h-10 bg-gray-200 rounded-lg" />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* ── Recommended For You ── carousel */}
                {recommendedMesses.length > 0 && !loadingRecommendations && (
                    <div className="mb-8">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                <FaStar className="text-yellow-500" /> Recommended For You
                            </h2>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => scrollRecommendations('left')}
                                    className="p-2 rounded-full bg-white border border-gray-300 hover:bg-gray-100 transition-colors shadow-sm"
                                    aria-label="Scroll left"
                                >
                                    <FaChevronLeft className="text-gray-600" />
                                </button>
                                <button
                                    onClick={() => scrollRecommendations('right')}
                                    className="p-2 rounded-full bg-white border border-gray-300 hover:bg-gray-100 transition-colors shadow-sm"
                                    aria-label="Scroll right"
                                >
                                    <FaChevronRight className="text-gray-600" />
                                </button>
                            </div>
                        </div>
                        <div
                            ref={recommendedScrollRef}
                            className="flex flex-nowrap gap-4 overflow-x-auto pb-4 snap-x"
                            style={{ scrollBehavior: 'smooth' }}
                        >
                            {recommendedMesses.map(mess => (
                                <div key={mess.mess_id} className="w-[280px] sm:w-[320px] snap-start flex-shrink-0">
                                    <MessCard
                                        mess={mess}
                                        recommendationScore={mess.recommendationScore}
                                        matchReasons={mess.matchReasons}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Separator between recommendations and main grid */}
                {(recommendedMesses.length > 0 || loadingRecommendations) && (
                    <hr className="my-6 border-gray-300" />
                )}

                <div className="mb-4">
                    <p className="text-gray-600">
                        Showing <span className="font-semibold">{messes.length}</span> mess services
                        {nearMeActive && (
                            <span className="text-green-700 ml-1">within {filters.maxDistance} km</span>
                        )}
                    </p>
                </div>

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
                                        staggerChildren: 0.05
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
                            setFilters({ searchQuery: '', maxPrice: '', messType: 'all', userLat: null, userLng: null, maxDistance: 5 });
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