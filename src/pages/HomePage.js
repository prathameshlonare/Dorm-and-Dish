import React, { useState, useEffect } from 'react';
import { getRooms, getMess } from '../api/listingService';
import Spinner from '../components/common/Spinner';
import MapView from '../components/listings/MapView';
import { FaBars, FaHome, FaUtensils, FaCalendarCheck, FaTimes } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { signOut } from 'aws-amplify/auth';
import './HomePage.css';

const HomePage = () => {
    const [rooms, setRooms] = useState([]);
    const [messServices, setMessServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false); // New state for sidebar

    // <<< ADDED: Auth context and navigation >>>
    const { user } = useAuth();
    const navigate = useNavigate();
    const isAdmin = user?.groups?.includes('admin');
    // ----------------------------------------

    useEffect(() => {
        const fetchListings = async () => {
            try {
                setLoading(true);
                const results = await Promise.allSettled([
                    getRooms(),
                    getMess()
                ]);

                if (results[0].status === 'fulfilled') {
                    setRooms(results[0].value || []);
                } else {
                    console.error("Error fetching rooms:", results[0].reason);
                }

                if (results[1].status === 'fulfilled') {
                    setMessServices(results[1].value || []);
                } else {
                    console.error("Error fetching mess services:", results[1].reason);
                }

            } catch (err) {
                setError('Failed to fetch listings. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        fetchListings();
    }, []);

    // Function to toggle sidebar
    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    // <<< ADDED: Logout Handler >>>
    const handleLogout = async () => {
        try {
            await signOut();
            navigate('/');
        } catch (error) {
            console.error('Error signing out: ', error);
        }
    };
    // ----------------------------


    if (loading) return <Spinner />;
    if (error) return <p className="error-message">{error}</p>;

    return (
        <div className="home-layout">

            {/* 1. Sidebar Component/Overlay */}
            <div className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <button className="sidebar-close-btn" onClick={toggleSidebar}>
                    <FaTimes size={20} />
                </button>
                <div className="sidebar-nav">
                    <h3>Navigation</h3>

                    {/* MODIFIED: Using Link and Hash for SPA-friendly scroll */}
                    <Link to="/#rooms" className="sidebar-item" onClick={toggleSidebar}>
                        <FaHome size={18} /> Rooms
                    </Link>
                    <Link to="/#mess" className="sidebar-item" onClick={toggleSidebar}>
                        <FaUtensils size={18} /> Mess
                    </Link>
                    <Link to="/dashboard" className="sidebar-item" onClick={toggleSidebar}>
                        <FaCalendarCheck size={18} /> Bookings
                    </Link>
                </div>
            </div>

            {isSidebarOpen && <div className="sidebar-overlay" onClick={toggleSidebar}></div>}


            {/* Main Content Area */}
            <div className="main-content">

                {/* <<< HEADER MODIFIED: Title + Nav Links >>> */}
                <header className="page-header-title-bar">
                    <div className="title-and-menu">
                        <button className="menu-button" onClick={toggleSidebar}>
                            <FaBars size={24} />
                        </button>
                        <h1 className="page-title">Find Your Perfect Stay</h1>
                    </div>

                    {/* NAV LINKS/BUTTONS */}
                    <div className="header-nav-links">
                        <Link to="/" className="header-nav-link">Home</Link>
                        {user && (
                            <>
                                {isAdmin && (
                                    <Link to="/admin" className="header-nav-link">Admin</Link>
                                )}
                                <button onClick={handleLogout} className="header-logout-btn">
                                    Logout
                                </button>
                            </>
                        )}
                    </div>
                    {/* ------------------------------------- */}
                </header>
                {/* ------------------------------------------- */}

                <MapView rooms={rooms} messServices={messServices} />
            </div>
        </div>
    );
};

export default HomePage;