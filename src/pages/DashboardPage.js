import React from 'react';
import { useAuth } from '../hooks/useAuth';
import CreateRoomForm from '../components/listings/CreateRoomForm';
import CreateMessForm from '../components/listings/CreateMessForm'; 
import OwnerBookings from '../components/listings/OwnerBookings';

const DashboardPage = () => {
    const { user } = useAuth();
    
    const isOwner = user?.groups?.includes('owner');
    const isStudent = user?.groups?.includes('student') || user?.customRole === 'student';

    return (
        <div className="container">
            <h1>Dashboard</h1>
            
            {isOwner && (
                <div>
                    <h2>Owner Controls</h2>
                    <OwnerBookings />
                    <CreateRoomForm />
                    <CreateMessForm />
                </div>
            )}

            {isStudent && (
                <div>
                    <h2>My Bookings</h2>
                    <p>You have no active bookings at the moment.</p>
                    {/* Ithe student la tyache bookings distil */}
                </div>
            )}
        </div>
    );
};

export default DashboardPage;