import React, { useState, useEffect, useMemo } from 'react';
import { getMess } from '../api/listingService';
import MessCard from '../components/listings/MessCard';
import SkeletonCard from '../components/listings/SkeletonCard';
import '../pages/HomePage.css'; // Keep existing styles

const MessPage = ({ headerContent }) => {
    const [messServices, setMessServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filters, setFilters] = useState({
        messType: 'all',
        searchQuery: '',
    });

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

    const filteredMessServices = useMemo(() => {
        return messServices.filter(mess => {
            const passesMessType = filters.messType === 'all' || mess.mess_type === filters.messType;
            const passesSearch = mess.name.toLowerCase().includes(filters.searchQuery.toLowerCase());
            return passesMessType && passesSearch;
        });
    }, [messServices, filters]);

    if (loading) {
        return (
            <div className="main-content">
                {headerContent}
                <div className="container">
                    <h2 id="mess">Mess Services</h2>
                    <div className="filter-controls">
                        {/* Placeholder for filters */}
                    </div>
                    <div className="listings-grid">
                        {Array.from({ length: 6 }).map((_, index) => (
                            <SkeletonCard key={index} />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (error) return <p className="error-message container">{error}</p>;

    return (
        <div className="main-content">
            {headerContent}
            <div className="container">
                <h2 id="mess">Mess Services</h2>
                <div className="filter-controls">
                    <div className="filter-group">
                        <label htmlFor="search">Search by Name:</label>
                        <input
                            type="text"
                            id="search"
                            name="searchQuery"
                            placeholder="e.g., 'Sanchi's Mess'"
                            value={filters.searchQuery}
                            onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
                        />
                    </div>
                    <div className="filter-group">
                        <label htmlFor="mess-type">Filter by Mess Type:</label>
                        <select id="mess-type" value={filters.messType} onChange={(e) => setFilters({ ...filters, messType: e.target.value })}>
                            <option value="all">All</option>
                            <option value="veg">Veg</option>
                            <option value="non-veg">Non-Veg</option>
                            <option value="both">Both</option>
                        </select>
                    </div>
                </div>
                <div className="listings-grid">
                    {filteredMessServices.length > 0 ? (
                        filteredMessServices.map(mess => <MessCard key={mess.mess_id} mess={mess} />)
                    ) : (
                        <p>No mess services match your current filters.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MessPage;