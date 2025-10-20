import React, { useState, useEffect } from 'react';
import { updateListingStatus, getPendingListings } from '../api/listingService';
import Spinner from '../components/common/Spinner';
import AdminDashboard from '../components/admin/AdminDashboard';
import './AdminPage.css'; 

const AdminPage = ({ headerContent }) => {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [activeTab, setActiveTab] = useState('dashboard');

    const fetchPendingListings = async () => {
        try {
            setLoading(true);
            const allPending = await getPendingListings(); 

            const finalPendingList = allPending.map(item => ({
                ...item,
                itemType: item.room_id ? 'room' : 'mess'
            }));

            setListings(finalPendingList);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (activeTab === 'listings') {
            fetchPendingListings();
        }
    }, [activeTab]);

    const handleUpdateStatus = async (listingId, newStatus, itemType) => {
        try {
            await updateListingStatus(listingId, newStatus, itemType);
            setMessage(`Listing has been ${newStatus}.`);
            fetchPendingListings(); 
        } catch (error) {
            setMessage('Failed to update status.');
        }
    };

    if (loading && activeTab === 'listings') return <div className="main-content"><Spinner /></div>;

    return (
        <div className="main-content">
            {headerContent}
            
            <div className="container admin-page-content">
                <div className="admin-tabs">
                    <button 
                        className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
                        onClick={() => setActiveTab('dashboard')}
                    >
                        Dashboard
                    </button>
                    <button 
                        className={`tab-btn ${activeTab === 'listings' ? 'active' : ''}`}
                        onClick={() => setActiveTab('listings')}
                    >
                        Approve Listings
                    </button>
                </div>

                {activeTab === 'dashboard' && <AdminDashboard />}

                {activeTab === 'listings' && (
                    <>
                        <h1 className="section-title">Approve Listings</h1>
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
                                        <td>{listing.title || listing.name}</td>
                                        <td>{listing.itemType}</td>
                                        <td>₹{listing.rent || listing.price_per_month}</td>
                                        <td>{listing.status}</td>
                                        <td className="actions-cell">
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
                    </>
                )}
            </div>
        </div>
    );
};

export default AdminPage;