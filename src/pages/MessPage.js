import React, { useState, useEffect } from 'react';
import { getMess } from '../api/listingService';
import MessCard from '../components/listings/MessCard';
import Spinner from '../components/common/Spinner';
import '../pages/HomePage.css'; // Keep existing styles

const MessPage = ({ headerContent }) => {
    const [messServices, setMessServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchMess = async () => {
            try {
                setLoading(true);
                const results = await Promise.allSettled([getMess()]);

                if (results[0].status === 'fulfilled') {
                    setMessServices(results[0].value || []);
                } else {
                    console.error("Error fetching mess services:", results[0].reason);
                }

            } catch (err) {
                setError('Failed to fetch mess services. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        fetchMess();
    }, []);

    if (loading) return <div className="container"><Spinner /></div>;
    if (error) return <p className="error-message container">{error}</p>;

    return (
        <div className="main-content">
            {headerContent}
            <div className="container">
                <h2 id="mess">Mess Services</h2>
                <div className="listings-grid">
                    {messServices.length > 0 ? (
                        messServices.map(mess => <MessCard key={mess.mess_id} mess={mess} />)
                    ) : (
                        <p>No mess services available at the moment.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MessPage;