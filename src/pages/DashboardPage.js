import React from 'react';
import { useAuth } from '../hooks/useAuth';
import CreateRoomForm from '../components/listings/CreateRoomForm';
import CreateMessForm from '../components/listings/CreateMessForm'; 
import OwnerBookings from '../components/listings/OwnerBookings';
import StudentBookings from '../components/listings/StudentBookings';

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
                    <StudentBookings />
                </div>
            )}
        </div>
    );
};

export default DashboardPage;