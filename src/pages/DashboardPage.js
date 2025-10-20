import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import StudentBookings from '../components/listings/StudentBookings';
import OwnerBookings from '../components/listings/OwnerBookings';
import CreateRoomForm from '../components/listings/CreateRoomForm';
import CreateMessForm from '../components/listings/CreateMessForm';
import './DashboardPage.css';

const DashboardPage = ({ headerContent }) => {
    const { user } = useAuth();
    const isOwner = user?.groups?.includes('owner');
    const [activeTab, setActiveTab] = useState('bookings');

    const renderOwnerDashboard = () => (
        <div className="container">
            <h1 className="section-title">Owner Dashboard</h1>
            <div className="dashboard-tabs">
                <button onClick={() => setActiveTab('bookings')} className={activeTab === 'bookings' ? 'active' : ''}>My Bookings</button>
                <button onClick={() => setActiveTab('create-room')} className={activeTab === 'create-room' ? 'active' : ''}>Create Room</button>
                <button onClick={() => setActiveTab('create-mess')} className={activeTab === 'create-mess' ? 'active' : ''}>Create Mess</button>
            </div>
            <div className="dashboard-content">
                {activeTab === 'bookings' && <OwnerBookings />}
                {activeTab === 'create-room' && <CreateRoomForm />}
                {activeTab === 'create-mess' && <CreateMessForm />}
            </div>
        </div>
    );

    return (
        <div className="main-content">
            {headerContent}
            {isOwner ? renderOwnerDashboard() : <StudentBookings />}
        </div>
    );
}
export default DashboardPage;