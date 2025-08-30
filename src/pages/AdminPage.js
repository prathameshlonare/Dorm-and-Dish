import React, { useState, useEffect } from 'react';
import { getAllUsers } from '../api/listingService'; // Navin function import kara
import Spinner from '../components/common/Spinner';
import './AdminPage.css'; // Navin CSS

const AdminPage = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const usersData = await getAllUsers();
                setUsers(usersData);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchUsers();
    }, []);

    if (loading) return <Spinner />;

    return (
        <div className="container">
            <h1>Admin Panel: User Management</h1>
            <table className="admin-table">
                <thead>
                    <tr>
                        <th>Email</th>
                        <th>Role (Custom)</th>
                        <th>Status</th>
                        <th>Created Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map(user => (
                        <tr key={user.userId}>
                            <td>{user.email}</td>
                            <td>{user.role}</td>
                            <td>{user.status}</td>
                            <td>{new Date(user.createdDate).toLocaleDateString()}</td>
                            <td>
                                <button className="btn-promote">Promote to Owner</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default AdminPage;