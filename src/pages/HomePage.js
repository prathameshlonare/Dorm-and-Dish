import React, { useState, useEffect } from 'react';
import { getRooms, getMess } from '../api/listingService';
import Spinner from '../components/common/Spinner';
import { FaUtensils, FaBed, FaUsers, FaBuilding, FaSearch, FaFilter, FaMapMarkerAlt, FaStar, FaCheck, FaPhone, FaEnvelope } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { motion } from 'framer-motion';
import { Button } from '../components/ui/button';

const HomePage = () => {
    const [rooms, setRooms] = useState([]);
    const [messServices, setMessServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [searchType, setSearchType] = useState('rooms');
    const [listingType, setListingType] = useState('all'); // 'all', 'room', or 'mess'
    const [roomFilters, setRoomFilters] = useState({
        roomType: '',
        gender: ''
    });
    const [messFilters, setMessFilters] = useState({
        messType: '',
        mealFrequency: ''
    });
    const { user } = useAuth();
    const navigate = useNavigate();

    // Fetch listings with basic filters
    useEffect(() => {
        const fetchListings = async () => {
            try {
                setLoading(true);

                // Homepage var search query chi garaj nasavi, 
                // karan search button dablyavar apan '/rooms' page var janar ahot.
                // Tarihi logic thevli asel tar ti fakt initial load la chalel.

                const roomParams = {
                    sortBy: 'newest_first',
                    limit: 8
                    // search: searchQuery <-- He ithe kadhun takle tari chalel, 
                    // karan homepage var apan fakt latest rooms dakhvto.
                };

                const messParams = {
                    sortBy: 'newest_first',
                    limit: 4
                };

                const results = await Promise.allSettled([
                    getRooms(roomParams),
                    getMess(messParams)
                ]);

                if (results[0].status === 'fulfilled') {
                    setRooms(results[0].value || []);
                } else {
                    console.error("Error fetching rooms:", results[0].reason);
                }

                if (results[1].status === 'fulfilled') {
                    setMessServices(results[1].value || []);
                } else {
                    console.error("Error fetching mess services:", results[1].reason);
                }

            } catch (err) {
                setError('Failed to fetch listings. Please try again later.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchListings();
    }, []);

    // Handle search
    const handleSearch = () => {
        const queryParam = searchQuery.trim() ? `?searchQuery=${encodeURIComponent(searchQuery)}` : '';

        // Check kara ki user ne kay select kele ahe
        if (searchType === 'mess') {
            navigate(`/mess${queryParam}`);
        } else {
            navigate(`/rooms${queryParam}`); // Default rooms
        }
    };

    const handleRoomTypeChange = (value) => {
        setRoomFilters(prev => ({ ...prev, roomType: value }));
    };

    const handleGenderChange = (value) => {
        setRoomFilters(prev => ({ ...prev, gender: value }));
    };

    const handleMessTypeChange = (value) => {
        setMessFilters(prev => ({ ...prev, messType: value }));
    };

    const handleMealFrequencyChange = (value) => {
        setMessFilters(prev => ({ ...prev, mealFrequency: value }));
    };

    const handleListingTypeChange = (type) => {
        setListingType(type);
        // Reset specific filters when switching types
        if (type === 'room') {
            setMessFilters({ messType: '', mealFrequency: '' });
        } else if (type === 'mess') {
            setRoomFilters({ roomType: '', gender: '' });
        }
    };
    // Clear all filters
    const clearFilters = () => {
        setSearchQuery('');
        setListingType('all');
        setRoomFilters({ roomType: '', gender: '' });
        setMessFilters({ messType: '', mealFrequency: '' });
        setShowFilters(false);
    };

    // Calculate stats
    const totalListings = rooms.length + messServices.length;
    const availableRooms = rooms.filter(room => room.is_available).length;
    const vegMessCount = messServices.filter(mess => mess.food_type === 'veg').length;

    if (loading) return <Spinner />;
    if (error) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="text-center p-8">
                <div className="text-red-500 text-6xl mb-4">⚠️</div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Error Loading Listings</h2>
                <p className="text-gray-600 mb-6">{error}</p>
                <Button
                    onClick={() => window.location.reload()}
                    className="bg-[#5D8C68] hover:bg-[#4A6F57]"
                >
                    Retry
                </Button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-white overflow-x-hidden font-times">
            {/* Search Bar Section - MOVED ABOVE HERO SECTION */}
            <div className="w-full px-4 sm:px-6 lg:px-8 relative z-20 mt-0 md:mt-12 mb-0"
                style={{
                    background: 'linear-gradient(to bottom right, hsla(147, 39%, 45%, 1.00), hsl(168 59% 14%))'
                }}>
                <div className="max-w-7xl mx-auto">
                    <div className="rounded-2xl p-4 sm:p-6">
                        <div className="flex flex-row gap-2 sm:gap-4 items-center">
                            {/* Search Input - Transparent */}
                            <div className="flex-1 relative">
                                <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-200" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                    placeholder="Search by location, amenities, or service..."
                                    className="w-full pl-12 pr-4 py-3 bg-white/10 backdrop-blur-sm border border-white/30 rounded-xl text-white placeholder-gray-200 focus:outline-none focus:ring-2 focus:ring-[#5D8C68] focus:border-transparent"
                                />
                            </div>

                            {/* Search Button */}
                            <Button
                                type="button"
                                onClick={handleSearch}
                                className="bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white px-4 sm:px-8 py-3 rounded-xl whitespace-nowrap h-full flex-shrink-0 border border-white/30"
                            >
                                <FaSearch className="sm:mr-2" />
                                <span className="hidden sm:inline">Search</span>
                            </Button>

                            {/* Filter Button */}
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setShowFilters(!showFilters)}
                                className="bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white px-4 sm:px-8 py-3 rounded-xl h-full flex-shrink-0 border border-white/30"
                            >
                                <FaFilter className="sm:mr-2" />
                                <span className="hidden sm:inline">Filters</span>
                            </Button>
                        </div>

                        {/* Filter Panel */}
                        {showFilters && (
                            <div className="mt-4 p-4 bg-white/10 backdrop-blur-sm rounded-xl border border-white/30 text-white">
                                <div className="flex flex-wrap gap-4">
                                    {/* Listing Type Selector */}
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Listing Type
                                        </label>
                                        <select
                                            value={listingType}
                                            onChange={(e) => handleListingTypeChange(e.target.value)}
                                            className="bg-white/20 border border-white/30 rounded-lg px-3 py-2 text-white w-full"
                                        >
                                            <option value="all">All Listings</option>
                                            <option value="room">Rooms Only</option>
                                            <option value="mess">Mess Only</option>
                                        </select>
                                    </div>

                                    {/* Room Filters */}
                                    {listingType === 'room' && (
                                        <>
                                            <div>
                                                <label className="block text-sm font-medium mb-2">
                                                    Room Type
                                                </label>
                                                <select
                                                    value={roomFilters.roomType}
                                                    onChange={(e) => handleRoomTypeChange(e.target.value)}
                                                    className="bg-white/20 border border-white/30 rounded-lg px-3 py-2 text-white w-full"
                                                >
                                                    <option value="">Any</option>
                                                    <option value="single">Single Room</option>
                                                    <option value="double">Double Sharing</option>
                                                    <option value="triple">Triple Sharing</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium mb-2">
                                                    Gender Preference
                                                </label>
                                                <select
                                                    value={roomFilters.gender}
                                                    onChange={(e) => handleGenderChange(e.target.value)}
                                                    className="bg-white/20 border border-white/30 rounded-lg px-3 py-2 text-white w-full"
                                                >
                                                    <option value="">Any</option>
                                                    <option value="boys">Boys Only</option>
                                                    <option value="girls">Girls Only</option>
                                                    <option value="mixed">Co-Ed</option>
                                                </select>
                                            </div>
                                        </>
                                    )}

                                    {/* Mess Filters */}
                                    {listingType === 'mess' && (
                                        <>
                                            <div>
                                                <label className="block text-sm font-medium mb-2">
                                                    Mess Type
                                                </label>
                                                <select
                                                    value={messFilters.messType}
                                                    onChange={(e) => handleMessTypeChange(e.target.value)}
                                                    className="bg-white/20 border border-white/30 rounded-lg px-3 py-2 text-white w-full"
                                                >
                                                    <option value="">Any</option>
                                                    <option value="veg">Vegetarian</option>
                                                    <option value="nonveg">Non-Vegetarian</option>
                                                    <option value="both">Both</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium mb-2">
                                                    Meal Frequency
                                                </label>
                                                <select
                                                    value={messFilters.mealFrequency}
                                                    onChange={(e) => handleMealFrequencyChange(e.target.value)}
                                                    className="bg-white/20 border border-white/30 rounded-lg px-3 py-2 text-white w-full"
                                                >
                                                    <option value="">Any</option>
                                                    <option value="once">Once Daily</option>
                                                    <option value="twice">Twice Daily</option>
                                                </select>
                                            </div>
                                        </>
                                    )}

                                    <div className="flex items-end">
                                        <Button
                                            type="button"
                                            onClick={clearFilters}
                                            className="bg-red-500/20 hover:bg-red-500/30 text-red-200 border border-red-400/30"
                                        >
                                            Clear All
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Hero Section - WITH MOTION ANIMATION */}
            <motion.section
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                className="relative min-h-[70vh] pt-12 pb-16 overflow-hidden" // Changed from min-h-[90vh] and pb-32
                style={{
                    background: 'linear-gradient(to bottom right, hsla(147, 39%, 45%, 1.00), hsl(168 59% 14%))'
                }}
            >
                {/* Decorative Elements */}
                <div className="absolute top-20 left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                <div className="absolute bottom-20 right-20 w-48 h-48 bg-white/5 rounded-full blur-3xl"></div> {/* Changed from bottom-40 */}

                <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col md:flex-row items-center justify-between gap-8 md:gap-12">
                    {/* Left Text Content */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                        className="md:w-1/2 text-white z-10"
                    >
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.6 }}
                            className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6 leading-tight"
                        >
                            Your Home Away <span className="text-yellow-300">From Home</span>
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.7 }}
                            className="text-lg md:text-xl text-white/90 max-w-xl leading-relaxed mb-8"
                        >
                            Focus on your studies, leave the "living" part to us.
                            Find verified PGs, Hostels, and Daily Tiffin services near your campus.
                        </motion.p>

                        {/* Quick Stats */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.5, delay: 0.8 }}
                            className="flex flex-wrap gap-4 mb-8"
                        >
                            <div className="bg-white/20 backdrop-blur-sm rounded-lg px-4 py-2">
                                <div className="font-bold text-lg">{totalListings}+</div>
                                <div className="text-sm opacity-90">Listings</div>
                            </div>
                            <div className="bg-white/20 backdrop-blur-sm rounded-lg px-4 py-2">
                                <div className="font-bold text-lg">{availableRooms}+</div>
                                <div className="text-sm opacity-90">Rooms Available</div>
                            </div>
                            <div className="bg-white/20 backdrop-blur-sm rounded-lg px-4 py-2">
                                <div className="font-bold text-lg">{vegMessCount}+</div>
                                <div className="text-sm opacity-90">Veg Mess</div>
                            </div>
                        </motion.div>

                        {/* CTA Buttons */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.5, delay: 0.9 }}
                            className="flex flex-wrap gap-4"
                        >
                            <Button
                                className="bg-white text-[#5D8C68] hover:bg-gray-100 px-6 py-4 text-base sm:text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                                onClick={() => navigate('/rooms')}
                            >
                                <FaBed className="mr-2" />
                                Find Rooms ({rooms.length})
                            </Button>
                            <Button
                                variant="outline"
                                className="bg-transparent border-2 border-white text-white hover:bg-white/10 px-6 py-4 text-base sm:text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                                onClick={() => navigate('/mess')}
                            >
                                <FaUtensils className="mr-2" />
                                Find Tiffin ({messServices.length})
                            </Button>
                        </motion.div>
                    </motion.div>

                    {/* Right Visual */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="md:w-1/2 relative z-10 flex justify-center md:justify-end"
                    >
                        <div className="relative w-72 h-72 sm:w-80 sm:h-80 md:w-96 md:h-96">
                            {/* Main Window - Image Background */}
                            <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-white/5 backdrop-blur-md rounded-3xl border-2 border-white/30 shadow-2xl overflow-hidden">
                                {/* Image Background */}
                                <img
                                    src="/homepage_logo.png"
                                    alt="Student Accommodation"
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                        // Fallback gradient if image doesn't exist
                                        e.target.style.display = 'none';
                                    }}
                                />
                            </div>

                            {/* Decorative Elements */}
                            <motion.div
                                animate={{
                                    rotate: 360,
                                    scale: [1, 1.1, 1]
                                }}
                                transition={{
                                    rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                                    scale: { duration: 2, repeat: Infinity }
                                }}
                                className="absolute -top-6 -left-6 text-yellow-300 text-5xl"
                            >
                                ✦
                            </motion.div>
                            <motion.div
                                animate={{
                                    y: [0, -10, 0],
                                    rotate: 360
                                }}
                                transition={{
                                    y: { duration: 3, repeat: Infinity },
                                    rotate: { duration: 15, repeat: Infinity, ease: "linear" }
                                }}
                                className="absolute top-12 -left-8 text-yellow-300 text-3xl"
                            >
                                ✦
                            </motion.div>
                            <motion.div
                                animate={{
                                    y: [0, 10, 0],
                                    rotate: -360
                                }}
                                transition={{
                                    y: { duration: 4, repeat: Infinity },
                                    rotate: { duration: 18, repeat: Infinity, ease: "linear" }
                                }}
                                className="absolute -bottom-8 -right-8 text-yellow-300 text-5xl"
                            >
                                ✦
                            </motion.div>
                        </div>
                    </motion.div>
                </div>

                {/* Wave Divider */}
                <div className="absolute bottom-0 left-0 right-0 w-full overflow-hidden leading-none">
                    <svg
                        viewBox="0 0 1200 120"
                        preserveAspectRatio="none"
                        className="relative block w-full h-16" // Changed from h-20
                    >
                        <path
                            d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z"
                            opacity=".25"
                            fill="#DCC8A8"
                        ></path>
                        <path
                            d="M0,0V15.81C13,36.92,27.64,56.86,47.69,72.05,99.41,111.27,165,111,224.58,91.58c31.15-10.15,60.09-26.07,89.67-39.8,40.92-19,84.73-46,130.83-49.67,36.26-2.85,70.9,9.42,98.6,31.56,31.77,25.39,62.32,62,103.63,73,40.44,10.79,81.35-6.69,119.13-24.28s75.16-39,116.92-43.05c59.73-5.85,113.28,22.88,168.9,38.84,30.2,8.66,59,6.17,87.09-7.5,22.43-10.89,48-26.93,60.65-49.24V0Z"
                            opacity=".5"
                            fill="#DCC8A8"
                        ></path>
                        <path
                            d="M0,0V5.63C149.93,59,314.09,71.32,475.83,42.57c43-7.64,84.23-20.12,127.61-26.46,59-8.63,112.48,12.24,165.56,35.4C827.93,77.22,886,95.24,951.2,90c86.53-7,172.46-45.71,248.8-84.81V0Z"
                            fill="#DCC8A8"
                        ></path>
                    </svg>
                </div>
            </motion.section>

            {/* Featured Rooms Section */}
            <section className="bg-gradient-to-b from-[#DCC8A8] to-white py-16 sm:py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Section Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="text-center mb-12"
                    >
                        <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-4">
                            Featured <span className="text-[#5D8C68]">Rooms</span>
                        </h2>
                        <p className="text-gray-600 max-w-2xl mx-auto">
                            Find your perfect accommodation with verified listings and transparent pricing
                        </p>
                    </motion.div>

                    {/* Rooms Grid */}
                    {rooms.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {rooms.slice(0, 4).map((room, index) => (
                                <motion.div
                                    key={room.id || index}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.5, delay: index * 0.1 }}
                                    className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer"
                                    onClick={() => room.id && navigate(`/rooms/${room.id}`)}
                                >
                                    {/* Image */}
                                    <div className="relative h-48 overflow-hidden">
                                        {room.cover_photo_url ? (
                                            <img
                                                src={room.cover_photo_url}
                                                alt={room.title || "Room"}
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                onError={(e) => {
                                                    e.target.src = '/images/room-placeholder.jpg';
                                                    e.target.onerror = null;
                                                }}
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                                                <FaBed className="text-4xl text-gray-400" />
                                            </div>
                                        )}
                                        {/* Badge */}
                                        <div className="absolute top-3 left-3 bg-[#5D8C68] text-white text-xs font-bold px-3 py-1 rounded-full">
                                            {room.is_available ? 'Available' : 'Booked'}
                                        </div>
                                        {/* Price */}
                                        <div className="absolute bottom-3 right-3 bg-black/70 text-white text-lg font-bold px-3 py-1 rounded-lg">
                                            ₹{room.rent || 'N/A'}/mo
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="p-5">
                                        <h3 className="text-lg font-bold text-gray-800 mb-2 line-clamp-1">
                                            {room.title || 'Room'}
                                        </h3>

                                        {/* Location */}
                                        <div className="flex items-center text-gray-600 mb-3">
                                            <FaMapMarkerAlt className="text-sm mr-1" />
                                            <span className="text-sm truncate">
                                                {typeof room.location === 'string' ? room.location :
                                                    room.location?.address || room.location?.name ||
                                                    room.address || 'Location not specified'}
                                            </span>
                                        </div>

                                        {/* Features */}
                                        <div className="flex flex-wrap gap-2 mb-4">
                                            {room.accommodation_type && (
                                                <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                                                    {room.accommodation_type}
                                                </span>
                                            )}
                                            {room.gender_preference && (
                                                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                                                    {room.gender_preference}
                                                </span>
                                            )}
                                            {room.sharing_type && (
                                                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                                                    {room.sharing_type}
                                                </span>
                                            )}
                                            {room.has_ac && (
                                                <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">
                                                    AC
                                                </span>
                                            )}
                                        </div>

                                        {/* Rating and Contact */}
                                        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                            {room.rating ? (
                                                <div className="flex items-center">
                                                    <FaStar className="text-yellow-400 mr-1" />
                                                    <span className="font-medium">{parseFloat(room.rating).toFixed(1)}</span>
                                                </div>
                                            ) : (
                                                <div className="text-gray-400 text-sm">No ratings</div>
                                            )}
                                            <Button
                                                size="sm"
                                                className="bg-[#5D8C68] hover:bg-[#4A6F57] text-white"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    room.id && navigate(`/rooms/${room.id}`);
                                                }}
                                            >
                                                View Details
                                            </Button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center py-12"
                        >
                            <FaBed className="text-6xl text-gray-300 mx-auto mb-4" />
                            <h3 className="text-xl font-semibold text-gray-600 mb-2">No rooms found</h3>
                            <p className="text-gray-500 mb-6">
                                {searchQuery ? 'Try a different search term' : 'No rooms available at the moment'}
                            </p>
                            {searchQuery && (
                                <Button onClick={clearFilters}>
                                    Clear Search
                                </Button>
                            )}
                        </motion.div>
                    )}

                    {/* View All Button */}
                    {rooms.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            viewport={{ once: true }}
                            className="text-center mt-10"
                        >
                            <Button
                                variant="outline"
                                className="border-[#5D8C68] text-[#5D8C68] hover:bg-[#5D8C68] hover:text-white px-8 py-3 rounded-xl"
                                onClick={() => navigate('/rooms')}
                            >
                                View All Rooms ({rooms.length})
                            </Button>
                        </motion.div>
                    )}
                </div>
            </section>

            {/* Mess Services Section */}
            <section className="bg-white py-16 sm:py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Section Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="text-center mb-12"
                    >
                        <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-4">
                            Popular <span className="text-[#5D8C68]">Tiffin Services</span>
                        </h2>
                        <p className="text-gray-600 max-w-2xl mx-auto">
                            Delicious home-style meals delivered daily near your location
                        </p>
                    </motion.div>

                    {/* Mess Grid */}
                    {messServices.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {messServices.slice(0, 4).map((mess, index) => (
                                <motion.div
                                    key={mess.id || index}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.5, delay: index * 0.1 }}
                                    className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer"
                                    onClick={() => mess.id && navigate(`/mess/${mess.id}`)}
                                >
                                    {/* Image */}
                                    <div className="relative h-48 overflow-hidden">
                                        {mess.cover_photo_url ? (
                                            <img
                                                src={mess.cover_photo_url}
                                                alt={mess.name || "Mess Service"}
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                onError={(e) => {
                                                    e.target.src = '/images/mess-placeholder.jpg';
                                                    e.target.onerror = null;
                                                }}
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center">
                                                <FaUtensils className="text-4xl text-orange-300" />
                                            </div>
                                        )}
                                        {/* Food Type Badge */}
                                        <div className={`absolute top-3 left-3 text-white text-xs font-bold px-3 py-1 rounded-full ${mess.food_type === 'veg' ? 'bg-green-500' : 'bg-red-500'}`}>
                                            {mess.food_type === 'veg' ? 'Vegetarian' : 'Non-Veg'}
                                        </div>
                                        {/* Price */}
                                        <div className="absolute bottom-3 right-3 bg-black/70 text-white text-lg font-bold px-3 py-1 rounded-lg">
                                            ₹{mess.price_per_month || 'N/A'}/mo
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="p-5">
                                        <h3 className="text-lg font-bold text-gray-800 mb-2 line-clamp-1">
                                            {mess.name || 'Mess Service'}
                                        </h3>

                                        {/* Location */}
                                        <div className="flex items-center text-gray-600 mb-3">
                                            <FaMapMarkerAlt className="text-sm mr-1" />
                                            <span className="text-sm truncate">
                                                {typeof mess.location === 'string' ? mess.location :
                                                    mess.location?.address || mess.location?.name ||
                                                    mess.address || 'Location not specified'}
                                            </span>
                                        </div>

                                        {/* Menu Preview */}
                                        {mess.menu && (
                                            <div className="mb-4">
                                                <div className="text-sm text-gray-700 mb-2 font-medium">Menu:</div>
                                                <div className="flex flex-wrap gap-1">
                                                    {mess.menu.vegItems && Array.isArray(mess.menu.vegItems) &&
                                                        mess.menu.vegItems.slice(0, 3).map((item, idx) => (
                                                            <span key={idx} className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded">
                                                                {item}
                                                            </span>
                                                        ))}
                                                    {mess.menu.nonVegItems && Array.isArray(mess.menu.nonVegItems) &&
                                                        mess.menu.nonVegItems.slice(0, 2).map((item, idx) => (
                                                            <span key={idx} className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded">
                                                                {item}
                                                            </span>
                                                        ))}
                                                    {Array.isArray(mess.menu) &&
                                                        mess.menu.slice(0, 5).map((item, idx) => (
                                                            <span key={idx} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                                                                {item}
                                                            </span>
                                                        ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Timing */}
                                        {mess.timing && (
                                            <div className="text-sm text-gray-600 mb-4">
                                                <span className="font-medium">Timing:</span> {mess.timing}
                                            </div>
                                        )}

                                        {/* Rating and Contact */}
                                        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                            {mess.rating ? (
                                                <div className="flex items-center">
                                                    <FaStar className="text-yellow-400 mr-1" />
                                                    <span className="font-medium">{parseFloat(mess.rating).toFixed(1)}</span>
                                                </div>
                                            ) : (
                                                <div className="text-gray-400 text-sm">No ratings</div>
                                            )}
                                            <Button
                                                size="sm"
                                                className="bg-orange-500 hover:bg-orange-600 text-white"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    mess.id && navigate(`/mess/${mess.id}`);
                                                }}
                                            >
                                                View Menu
                                            </Button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center py-12"
                        >
                            <FaUtensils className="text-6xl text-gray-300 mx-auto mb-4" />
                            <h3 className="text-xl font-semibold text-gray-600 mb-2">No tiffin services found</h3>
                            <p className="text-gray-500 mb-6">
                                {searchQuery ? 'Try a different search term' : 'No mess services available at the moment'}
                            </p>
                            {searchQuery && (
                                <Button onClick={clearFilters}>
                                    Clear Search
                                </Button>
                            )}
                        </motion.div>
                    )}

                    {/* View All Button */}
                    {messServices.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            viewport={{ once: true }}
                            className="text-center mt-10"
                        >
                            <Button
                                variant="outline"
                                className="border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-white px-8 py-3 rounded-xl"
                                onClick={() => navigate('/mess')}
                            >
                                View All Tiffin Services ({messServices.length})
                            </Button>
                        </motion.div>
                    )}
                </div>
            </section>



            {/* Footer */}
            <footer className="bg-[#1A3C34] text-white pt-12 pb-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
                        {/* Company Info */}
                        <div>
                            <h3 className="text-xl font-bold mb-4 flex items-center">
                                <FaBuilding className="mr-2" />
                                Dorm & Dish
                            </h3>
                            <p className="text-gray-400 text-sm mb-6">
                                Your trusted platform for finding perfect accommodation and meals near campus.
                                100% verified listings and transparent pricing.
                            </p>
                            <div className="flex space-x-4">
                                <motion.div
                                    whileHover={{ scale: 1.1 }}
                                    className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#5D8C68] transition-colors cursor-pointer"
                                >
                                    <FaPhone className="text-sm" />
                                </motion.div>
                                <motion.div
                                    whileHover={{ scale: 1.1 }}
                                    className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#5D8C68] transition-colors cursor-pointer"
                                >
                                    <FaEnvelope className="text-sm" />
                                </motion.div>
                                <motion.div
                                    whileHover={{ scale: 1.1 }}
                                    className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#5D8C68] transition-colors cursor-pointer"
                                >
                                    <FaUsers className="text-sm" />
                                </motion.div>
                            </div>
                        </div>

                        {/* Quick Links */}
                        <div>
                            <h4 className="font-semibold mb-4">Quick Links</h4>
                            <ul className="space-y-2">
                                <li><Link to="/rooms" className="text-gray-400 hover:text-white transition-colors">Find Rooms</Link></li>
                                <li><Link to="/mess" className="text-gray-400 hover:text-white transition-colors">Find Tiffin</Link></li>
                                <li><Link to="/list-room" className="text-gray-400 hover:text-white transition-colors">List Your Property</Link></li>
                                <li><Link to="/list-mess" className="text-gray-400 hover:text-white transition-colors">Register Mess</Link></li>
                            </ul>
                        </div>

                        {/* Support */}
                        <div>
                            <h4 className="font-semibold mb-4">Support</h4>
                            <ul className="space-y-2">
                                <li><Link to="/help" className="text-gray-400 hover:text-white transition-colors">Help Center</Link></li>
                                <li><Link to="/contact" className="text-gray-400 hover:text-white transition-colors">Contact Us</Link></li>
                                <li><Link to="/safety" className="text-gray-400 hover:text-white transition-colors">Safety Guidelines</Link></li>
                                <li><Link to="/privacy" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</Link></li>
                            </ul>
                        </div>

                        {/* Newsletter */}
                        <div>
                            <h4 className="font-semibold mb-4">Stay Updated</h4>
                            <p className="text-gray-400 text-sm mb-4">
                                Get notified about new listings and offers
                            </p>
                            <div className="flex">
                                <input
                                    type="email"
                                    placeholder="Your email"
                                    className="flex-1 px-4 py-2 rounded-l-lg bg-white/10 border-0 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#5D8C68]"
                                />
                                <Button className="bg-[#5D8C68] hover:bg-[#4A6F57] rounded-l-none rounded-r-lg px-4">
                                    Subscribe
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Copyright */}
                    <div className="border-t border-gray-700 pt-8 text-center">
                        <div className="text-gray-400 text-sm">
                            © {new Date().getFullYear()} Dorm & Dish. All rights reserved.
                        </div>
                        <div className="text-gray-500 text-xs mt-2">
                            Made with ❤️ for students
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default HomePage;