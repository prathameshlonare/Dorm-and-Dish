import React, { useState, useEffect, useMemo } from 'react';
import { getRooms } from '../api/listingService';
import RoomCard from '../components/listings/RoomCard';
import FilterControls from '../components/listings/FilterControls';
import SkeletonCard from '../components/listings/SkeletonCard';
import '../pages/HomePage.css'; // Keep existing styles

const FACILITY_OPTIONS = [
    { key: 'wifi', name: 'WiFi' },
    { key: 'ac', name: 'AC' },
    { key: 'laundry', name: 'Laundry' },
    { key: 'parking', name: 'Parking' },
];

const RoomsPage = ({ headerContent }) => {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filters, setFilters] = useState({
        maxPrice: 20000,
        facilities: [],
        searchQuery: '',
    });

    useEffect(() => {
        const fetchRooms = async () => {
            try {
                setLoading(true);
                const results = await Promise.allSettled([getRooms()]);

                if (results[0].status === 'fulfilled') {
                    setRooms(results[0].value || []);
                } else {
                    console.error("Error fetching rooms:", results[0].reason);
                }

            } catch (err) {
                setError('Failed to fetch rooms. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        fetchRooms();
    }, []);

    const filteredRooms = useMemo(() => {
        return rooms.filter(room => {
            const passesPrice = room.rent <= filters.maxPrice;
            const passesFacilities = filters.facilities.every(facility =>
                room.facilities.includes(facility)
            );
            const passesSearch = room.title.toLowerCase().includes(filters.searchQuery.toLowerCase());
            return passesPrice && passesFacilities && passesSearch;
        });
    }, [rooms, filters]);

    if (loading) {
        return (
            <div className="main-content">
                {headerContent}
                <div className="container">
                    <h2 id="rooms">Available Rooms</h2>
                    <FilterControls
                        filters={filters}
                        setFilters={setFilters}
                        facilities={FACILITY_OPTIONS}
                    />
                    <div className="listings-grid">
                        {Array.from({ length: 6 }).map((_, index) => (
                            <SkeletonCard key={index} />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (error) return <p className="error-message container">{error}</p>;

    return (
        <div className="main-content">
            {headerContent}
            <div className="container">
                <h2 id="rooms">Available Rooms</h2>
                <FilterControls
                    filters={filters}
                    setFilters={setFilters}
                    facilities={FACILITY_OPTIONS}
                />
                <div className="listings-grid">
                    {filteredRooms.length > 0 ? (
                        filteredRooms.map(room => <RoomCard key={room.room_id} room={room} />)
                    ) : (
                        <p>No rooms match your current filters.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RoomsPage;