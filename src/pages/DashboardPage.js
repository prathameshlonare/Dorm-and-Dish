import React from 'react';
import { useAuth } from '../hooks/useAuth';
import CreateRoomForm from '../components/listings/CreateRoomForm';
// CreateMessForm component pan banvava lagel

const DashboardPage = () => {
    const { user } = useAuth();
    
    // custom:role attribute aivaji apan groups vapru je jast secure ahe
    // Admin ne user la Cognito group madhe add kela pahije
    const isOwner = user?.groups?.includes('owner');

    return (
        <div className="container">
            <h1>Dashboard</h1>
            
            {isOwner ? (
                <div>
                    <h2>Owner Controls</h2>
                    <CreateRoomForm />
                    {/* <CreateMessForm />  // TODO: Create this component */}
                </div>
            ) : (
                <div>
                    <h2>My Bookings</h2>
                    <p>You have no active bookings.</p>
                    {/* Ithe student la tyache bookings distil */}
                </div>
            )}
        </div>
    );
};

export default DashboardPage;