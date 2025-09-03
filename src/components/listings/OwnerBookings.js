import React, { useState, useEffect } from 'react';
import { getBookingsForOwner } from '../../api/listingService';
import Spinner from '../common/Spinner';
import './OwnerBookings.css';

const OwnerBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                const data = await getBookingsForOwner();
                setBookings(data);
            } catch (error) {
                console.error("Failed to fetch owner bookings", error);
            } finally {
                setLoading(false);
            }
        };
        fetchBookings();
    }, []);

    if (loading) return <Spinner />;

    return (
        <div className="owner-bookings-card">
            <h3>Incoming Booking Requests</h3>
            {bookings.length === 0 ? (
                <p>No new booking requests at the moment.</p>
            ) : (
                <table className="bookings-table">
                    <thead>
                        <tr>
                            <th>Item ID</th>
                            <th>Start Date</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bookings.map(booking => (
                            <tr key={booking.booking_id}>
                                <td>{booking.itemName.substring(0, 8)}...</td>
                                <td>{booking.start_date}</td>
                                <td>{booking.status}</td>
                                <td>
                                    {booking.status === 'pending' && (
                                        <>
                                            <button>Approve</button>
                                            <button>Reject</button>
                                        </>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default OwnerBookings;