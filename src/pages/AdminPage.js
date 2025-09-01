import React, { useState, useEffect } from 'react';
import { getPendingListings, updateListingStatus } from '../api/listingService'; 
import Spinner from '../components/common/Spinner';
import './AdminPage.css';

const AdminPage = () => {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    const fetchPendingListings = async () => {
        try {
            setLoading(true); // Set loading true before fetching
            const pendingListingsData = await getPendingListings(); 
            setListings(pendingListingsData);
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
                        <th>Title / Name</th>
                        <th>Type</th>
                        <th>Rent / Price</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {listings.length > 0 ? listings.map(listing => (
                        <tr key={listing.room_id || listing.mess_id}>
                            {/* Display title for rooms, name for mess */}
                            <td>{listing.title || listing.name}</td>
                            <td>{listing.itemType}</td>
                            {/* Display rent for rooms, price for mess */}
                            <td>₹{listing.rent || listing.price_per_month}</td>
                            <td>{listing.status}</td>
                            <td className="actions-cell">
                                {/* Pass the correct ID and itemType */}
                                <button onClick={() => handleUpdateStatus(listing.room_id || listing.mess_id, 'approved', listing.itemType)} className="btn-approve">Approve</button>
                                <button onClick={() => handleUpdateStatus(listing.room_id || listing.mess_id, 'rejected', listing.itemType)} className="btn-reject">Reject</button>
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