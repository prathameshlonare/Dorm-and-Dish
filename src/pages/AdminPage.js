import React, { useState, useEffect } from 'react';
// listingService madhun navin functions import kara
import { getPendingListings, updateListingStatus } from '../api/listingService';
import Spinner from '../components/common/Spinner';
import './AdminPage.css';

const AdminPage = () => {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    const fetchPendingListings = async () => {
        try {
            // Sadhyasathi apan fakt rooms handle karu
            const pendingRooms = await getPendingListings();
            setListings(pendingRooms);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPendingListings();
    }, []);

    const handleUpdateStatus = async (listingId, newStatus, itemType) => {
        try {
            // itemType pan pass kara
            await updateListingStatus(listingId, newStatus, itemType);
            setMessage(`Listing has been ${newStatus}.`);
            // List la refresh kara
            fetchPendingListings();
        } catch (error) {
            setMessage('Failed to update status.');
        }
    };

    if (loading) return <Spinner />;

    return (
        <div className="container">
            <h1>Admin Panel: Approve Listings</h1>
            {message && <p className="success-message">{message}</p>}

            <table className="admin-table">
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Owner ID</th>
                        <th>Rent</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {listings.length > 0 ? listings.map(listing => (
                        <tr key={listing.room_id}>
                            <td>{listing.title}</td>
                            <td>{listing.owner_id.substring(0, 15)}...</td>
                            <td>₹{listing.rent}</td>
                            <td>{listing.status}</td>
                            <td className="actions-cell">
                                {/* Pass 'room' as the itemType */}
                                <button onClick={() => handleUpdateStatus(listing.room_id, 'approved', 'room')} className="btn-approve">Approve</button>
                                <button onClick={() => handleUpdateStatus(listing.room_id, 'rejected', 'room')} className="btn-reject">Reject</button>
                            </td>
                        </tr>
                    )) : (
                        <tr>
                            <td colSpan="5">No pending listings to review.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default AdminPage;