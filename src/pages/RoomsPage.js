import React, { useState, useEffect } from 'react';
import { getRooms } from '../api/listingService';
import RoomCard from '../components/listings/RoomCard';
import Spinner from '../components/common/Spinner';
import '../pages/HomePage.css'; // Keep existing styles

const RoomsPage = ({ headerContent }) => {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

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

    if (loading) return <div className="container"><Spinner /></div>;
    if (error) return <p className="error-message container">{error}</p>;

    return (
        <div className="main-content">
            {headerContent}
            <div className="container">
                <h2 id="rooms">Available Rooms</h2>
                <div className="listings-grid">
                    {rooms.length > 0 ? (
                        rooms.map(room => <RoomCard key={room.room_id} room={room} />)
                    ) : (
                        <p>No rooms available at the moment.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RoomsPage;