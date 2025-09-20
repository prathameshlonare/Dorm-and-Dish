import { useState, useEffect } from 'react';
import { getBookingsForStudent } from '../../api/listingService';
import Spinner from '../common/Spinner';
import '../listings/OwnerBookings.css'; // Apan owner chi CSS parat vapru

const StudentBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                const data = await getBookingsForStudent();
                setBookings(data);
            } catch (error) {
                console.error("Failed to fetch student bookings", error);
            } finally {
                setLoading(false);
            }
        };
        fetchBookings();
    }, []);

    if (loading) return <Spinner />;

    return (
        <div className="owner-bookings-card">
            <h3>My Booking Status</h3>
            {bookings.length === 0 ? (
                <p>You haven't made any bookings yet.</p>
            ) : (
                <table className="bookings-table">
                    <thead>
                        <tr>
                            <th>Item Name</th>
                            <th>Start Date</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bookings.map(booking => (
                            <tr key={booking.booking_id}>
                                <td>{booking.itemName}</td>
                                <td>{booking.start_date}</td>
                                <td><span className={`status-pill status-${booking.status}`}>{booking.status}</span></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default StudentBookings;