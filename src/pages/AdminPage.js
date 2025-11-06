import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast'; // Import barobar ahe
import { updateListingStatus, getPendingListings, getAllUsers, updateUserStatus } from '../api/listingService';
import Spinner from '../components/common/Spinner';
import AdminDashboard from '../components/admin/AdminDashboard';
import './AdminPage.css';

const AdminPage = ({ headerContent }) => {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [activeTab, setActiveTab] = useState('dashboard');
    const [users, setUsers] = useState([]);

    const fetchPendingListings = async () => {
        try {
            setLoading(true);
            const allPending = await getPendingListings();

            const finalPendingList = allPending.map(item => ({
                ...item,
                // 'room_id' check kara, karan tech DB madhe Primary Key ahe
                itemType: item.room_id ? 'room' : 'mess'
            }));

            setListings(finalPendingList);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchAllUsers = async () => {
        try {
            setLoading(true);
            const allUsers = await getAllUsers();
            setUsers(allUsers || []);
        } catch (error) {
            console.error(error);
            // Error message state madhe set kara
            setMessage('Failed to fetch users.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (activeTab === 'listings') {
            fetchPendingListings();
        } else if (activeTab === 'users') {
            fetchAllUsers();
        } else {
            setLoading(false);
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

    // ===== BADAL ITHE AHE: Function Definition thik keli (displayname -> displayName) =====
    const handleUpdateUserStatus = async (username, displayName, action) => {
        // Action suru honyacha feedback dya
        const toastId = toast.loading(`Requesting to ${action} user '${displayName}'...`);

        try {
            await updateUserStatus(username, action);
            
            // Success zalyavar toast la update kara
            toast.success(`User '${displayName}' has been successfully ${action === 'suspend' ? 'suspended' : 'activated'}.`, { id: toastId });
            
            // User list la forcefully parat fetch kara
            await fetchAllUsers();

        } catch (error) {
            // Error aalyas toast la update kara
            toast.error(error.message || 'Failed to update user status.', { id: toastId });
        }
    };

    if (loading && (activeTab === 'listings' || activeTab === 'users')) {
        return <div className="main-content"><Spinner /></div>;
    }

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
                    <button className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>
                        Manage Users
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

                {activeTab === 'users' && (
                    <>
                        <h1 className="section-title">Manage Users</h1>
                        {/* Message ithe dakhva */}
                        
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Name</th> <th>Email</th> <th>Role</th> <th>Status</th> <th>Joined On</th> <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.length > 0 ? users.map(user => (
                                    <tr key={user.userId}>
                                        {/* Name column madhe, jar 'name' nasel tar 'email' dakhva */}
                                        <td>{user.name}</td> 
                                        <td>{user.email}</td>
                                        <td><span className={`role-badge-small role-${user.role}`}>{user.role}</span></td>
                                        <td><span className={`status-badge-small status-${user.status.toLowerCase()}`}>{user.status}</span></td>
                                        <td>{new Date(user.createdDate).toLocaleDateString()}</td>
                                        <td className="actions-cell">
                                            {/* ===== BUTTONS CALLING NAVINLY FIXED FUNCTION ===== */}
                                            {user.status === 'CONFIRMED' || user.status === 'EXTERNAL_PROVIDER' ? (
                                                <button onClick={() => handleUpdateUserStatus(user.username, user.name , 'suspend')} className="btn-suspend">
                                                    Suspend
                                                </button>
                                            ) : user.status === 'DISABLED' ? (
                                                <button onClick={() => handleUpdateUserStatus(user.username, user.name , 'activate')} className="btn-approve">
                                                    Activate
                                                </button>
                                            ) : null}
                                        </td>
                                    </tr>
                                )) : (<tr><td colSpan="6">No users found.</td></tr>)}
                            </tbody>
                        </table>
                    </>
                )}
            </div>
        </div>
    );
};

export default AdminPage;