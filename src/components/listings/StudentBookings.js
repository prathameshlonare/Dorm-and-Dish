// src/components/listings/StudentBookings.jsx - MODIFIED
import { useState, useEffect } from 'react';
import { getBookingsForStudent } from '../../api/listingService';
import Spinner from '../common/Spinner';
import EmptyState from '../common/EmptyState';
import '../../pages/DashboardPage.css'; // Navin CSS file import kela

const StudentBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                // ... (Fetching logic remains the same) ...
                const data = await getBookingsForStudent();
                setBookings(data);
            } catch (error) {
                console.error("Failed to fetch student bookings", error);
                // Set to empty array on error to show no bookings message
                setBookings([]); 
            } finally {
                setLoading(false);
            }
        };
        fetchBookings();
    }, []);

    // Utility function to render status badges
    const renderStatusBadge = (status) => {
        const statusClass = status ? status.toLowerCase() : 'unknown';
        return <span className={`booking-status-badge ${statusClass}`}>{status}</span>;
    };


    if (loading) return <Spinner />;

    return (
        <div className="booking-card-wrapper">
            <div className="booking-card">
                <h3 className="card-title">My Booking Status</h3>
                
                {bookings.length === 0 ? (
                    <EmptyState
                        message="You haven't made any bookings yet."
                        ctaText="Browse Rooms"
                        ctaLink="/"
                    />
                ) : (
                    <table className="bookings-table">
                <thead>
                    <tr>
                        <th>ITEM NAME</th>
                        <th>START DATE</th>
                        <th>STATUS</th>
                        <th>ACTIONS</th> {/* <<< NEW COLUMN ADDED >>> */}
                    </tr>
                </thead>
                <tbody>
                    {bookings.map(booking => (
                        <tr key={booking.booking_id}>
                            <td>{booking.itemName}</td>
                            <td>{booking.start_date}</td>
                            <td>{renderStatusBadge(booking.status)}</td>
                            
                            {/* <<< ACTIONS COLUMN >>> */}
                            <td>
                                <button className="btn-table-action view-btn">View</button>
                                {booking.status !== 'Cancelled' && (
                                    <button className="btn-table-action cancel-btn">Cancel</button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
                )}

            </div>
        </div>
    );
};

export default StudentBookings;