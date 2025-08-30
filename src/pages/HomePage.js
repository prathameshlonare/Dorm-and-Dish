import React, { useState, useEffect } from 'react';
import { getRooms, getMess } from '../api/listingService';
import RoomCard from '../components/listings/RoomCard';
import MessCard from '../components/listings/MessCard';
import Spinner from '../components/common/Spinner';
import './HomePage.css';

const HomePage = () => {
    const [rooms, setRooms] = useState([]);
    const [messServices, setMessServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchListings = async () => {
            try {
                setLoading(true);
                // Use Promise.allSettled instead of Promise.all
                const results = await Promise.allSettled([
                    getRooms(),
                    getMess()
                ]);

                // results[0] contains the result for getRooms()
                // results[1] contains the result for getMess()

                // Check if the rooms promise was fulfilled and update state
                if (results[0].status === 'fulfilled') {
                    setRooms(results[0].value || []); // Set to empty array if value is null/undefined
                } else {
                    console.error("Error fetching rooms:", results[0].reason);
                }

                // Check if the mess promise was fulfilled and update state
                if (results[1].status === 'fulfilled') {
                    setMessServices(results[1].value || []); // Set to empty array if value is null/undefined
                } else {
                    console.error("Error fetching mess services:", results[1].reason);
                }
                
            } catch (err) {
                // This catch block will now only catch very critical errors
                setError('Failed to fetch listings. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        fetchListings();
    }, []);

    if (loading) return <Spinner />;
    if (error) return <p className="error-message">{error}</p>;

    return (
        <div className="container">
            <h2>Available Rooms</h2>
            <div className="listings-grid">
                {rooms.length > 0 ? (
                    rooms.map(room => <RoomCard key={room.room_id} room={room} />)
                ) : (
                    <p>No rooms available at the moment.</p>
                )}
            </div>

            <h2 style={{ marginTop: '40px' }}>Mess Services</h2>
            <div className="listings-grid">
                {messServices.length > 0 ? (
                    messServices.map(mess => <MessCard key={mess.mess_id} mess={mess} />)
                ) : (
                    <p>No mess services available at the moment.</p>
                )}
            </div>
        </div>
    );
};

export default HomePage;
