import React, { useState, useEffect } from 'react'; // useMemo kadhun takla
import { getRooms } from '../api/listingService';
import RoomCard from '../components/listings/RoomCard';
import FilterControls from '../components/listings/FilterControls';
import SkeletonCard from '../components/listings/SkeletonCard';
import '../pages/HomePage.css';

// FACILITY_OPTIONS chi list ata FilterControls madhe ahe, ithe garaj nahi.

const RoomsPage = ({ headerContent }) => {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // ===== BADAL 1: 'filters' state la navin options sobat update kara =====
    const [filters, setFilters] = useState({
        searchQuery: '',
        minPrice: '',     // Blank thevla, mhanje user takel
        maxPrice: '',     // Blank thevla
        gender: 'any',
        roomType: [],     // Array thevla, karan multiple select hou shaktat
        bathroom: 'any',
        kitchen: false,   // Checkbox sathi boolean
        sortBy: 'newest_first',
        // facilities chi garaj nahi, te apan veglya paddhatine handle karu
    });

    // ===== BADAL 2: Data fetching logic la 'filters' var depend kara =====
    useEffect(() => {
        // Debouncing sathi ek timer set karu (ha pudhil step madhe add karu)
        const fetchRooms = async () => {
            try {
                // setLoading(true); // Ata he loader changlya anubhavasathi thevu
                const results = await getRooms(filters);
                setRooms(results || []);
            } catch (err) {
                setError('Failed to fetch rooms. Please try again later.');
                console.error("Error fetching rooms:", err);
            } finally {
                setLoading(false);
            }
        };

        // Page load hotana pahilyanda data fetch kara
        fetchRooms();

    }, [filters]); // Jevha filters badaltil, tevha ha effect parat chalel

    // ===== BADAL 3: Frontend filtering (useMemo) kadhun taka =====
    // Apan sadhya sarva rooms dakhvu je backend kadun yetil.
    // Backend filtering nantar, `filteredRooms` chi garaj lagnar nahi.

    return (
        <div className="main-content">
            {headerContent}
            <div className="container">
                <h2 id="rooms">Available Rooms</h2>
                <FilterControls
                    filters={filters}
                    setFilters={setFilters}
                    // facilities prop chi ata garaj nahi
                />
                <div className="listings-grid">
                    {loading ? (
                        Array.from({ length: 6 }).map((_, index) => <SkeletonCard key={index} />)
                    ) : error ? (
                        <p className="error-message">{error}</p>
                    ) : rooms.length > 0 ? (
                        // Apan 'filteredRooms' aivaji direct 'rooms' vapru
                        rooms.map(room => <RoomCard key={room.room_id} room={room} />)
                    ) : (
                        <p>No rooms match your current filters.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RoomsPage;