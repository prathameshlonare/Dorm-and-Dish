import React, { useState, useEffect } from 'react';
// updateBookingStatus la import kara
import { getBookingsForOwner, updateBookingStatus } from '../../api/listingService'; 
import Spinner from '../common/Spinner';
import EmptyState from '../common/EmptyState';
import './OwnerBookings.css'; // Navin CSS file

const OwnerBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    // Data fetch karnyसाठी ek reusable function banva
    const fetchBookings = async () => {
        try {
            setLoading(true);
            const data = await getBookingsForOwner();
            setBookings(data);
        } catch (err) {
            setError("Failed to fetch owner bookings. Please refresh the page.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    // Navin handler function jo status update karel
    const handleUpdateStatus = async (bookingId, status) => {
        // Clear previous messages
        setMessage('');
        setError('');

        try {
            // Optimistic UI: Immediately update the local state
            const updatedBookings = bookings.map(b => 
                b.booking_id === bookingId ? { ...b, status: status } : b
            );
            setBookings(updatedBookings);

            // Call the API
            const response = await updateBookingStatus(bookingId, status);
            setMessage(response.message || `Booking has been ${status}.`);
            
            // Optionally, re-fetch from the server to be sure
            // fetchBookings(); 

        } catch (err) {
            setError(err.message || 'Failed to update booking status.');
            // Revert UI change if API call fails
            fetchBookings(); 
        }
    };

    if (loading) return <Spinner />;

    return (
        <div className="owner-bookings-card">
            <h3>Incoming Booking Requests</h3>
            {/* Display success or error messages */}
            {message && <p className="success-message">{message}</p>}
            {error && <p className="error-message">{error}</p>}
            
            <table className="bookings-table">
                <thead>
                    <tr>
                        <th>Item Name</th>
                        <th>Start Date</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {bookings.length > 0 ? bookings.map(booking => (
                        <tr key={booking.booking_id}>
                            <td>{booking.itemName || booking.item_id.substring(0,8) + '...'}</td>
                            <td>{booking.start_date}</td>
                            <td><span className={`status-pill status-${booking.status}`}>{booking.status}</span></td>
                            <td className="actions-cell">
                                {booking.status === 'pending' && (
                                    <>
                                        <button className="approve-btn" onClick={() => handleUpdateStatus(booking.booking_id, 'confirmed')}>Approve</button>
                                        <button className="reject-btn" onClick={() => handleUpdateStatus(booking.booking_id, 'cancelled')}>Reject</button>
                                    </>
                                )}
                            </td>
                        </tr>
                    )) : (
                        <tr>
                            <td colSpan="4">
                                <EmptyState
                                    message="You have no new booking requests at the moment."
                                    ctaText="Create a New Listing"
                                    ctaLink="/dashboard" // Assuming create forms are on the dashboard
                                />
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default OwnerBookings;