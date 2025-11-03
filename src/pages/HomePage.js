import React, { useState, useEffect } from 'react';
import { getRooms, getMess } from '../api/listingService'; // Tumchya API file cha path barobar ahe ka te check kara
import Spinner from '../components/common/Spinner'; // Tumchya Spinner component cha path
import MapView from '../components/listings/MapView'; // Tumchya MapView component cha path
import { FaBars, FaHome, FaUtensils, FaCalendarCheck, FaTimes } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth'; // Tumchya Auth hook cha path
import { signOut } from 'aws-amplify/auth';
import './HomePage.css'; // Tumchya CSS file cha path

const HomePage = () => {
    const [rooms, setRooms] = useState([]);
    const [messServices, setMessServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const { user } = useAuth();
    const navigate = useNavigate();
    const isAdmin = user?.groups?.includes('admin');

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

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const handleLogout = async () => {
        try {
            await signOut();
            navigate('/');
        } catch (error) {
            console.error('Error signing out: ', error);
        }
    };

    if (loading) return <Spinner />;
    if (error) return <p className="error-message">{error}</p>;

    return (
        <div className="home-layout">
            {/* Sidebar */}
            <div className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <button className="sidebar-close-btn" onClick={toggleSidebar}>
                    <FaTimes size={20} />
                </button>
                <div className="sidebar-nav">
                    <h3>Navigation</h3>
                    <Link to="/#rooms" className="sidebar-item" onClick={toggleSidebar}><FaHome size={18} /> Rooms</Link>
                    <Link to="/#mess" className="sidebar-item" onClick={toggleSidebar}><FaUtensils size={18} /> Mess</Link>
                    <Link to="/dashboard" className="sidebar-item" onClick={toggleSidebar}><FaCalendarCheck size={18} /> Bookings</Link>
                </div>
            </div>

            {isSidebarOpen && <div className="sidebar-overlay" onClick={toggleSidebar}></div>}

            {/* Main Content */}
            <div className="main-content">
                <header className="page-header-title-bar">
                    <div className="title-and-menu">
                        <button className="menu-button" onClick={toggleSidebar}>
                            <FaBars size={24} />
                        </button>
                        <h1 className="page-title">Find Your Perfect Stay</h1>
                    </div>
                    <div className="header-nav-links">
                        <Link to="/" className="header-nav-link">Home</Link>
                        {user && (
                            <>
                                {isAdmin && (<Link to="/admin" className="header-nav-link">Admin</Link>)}
                                <button onClick={handleLogout} className="header-logout-btn">Logout</button>
                            </>
                        )}
                    </div>
                </header>

                <MapView rooms={rooms} messServices={messServices} />

                {/* ===== LISTINGS SECTION (HA CODE UPDATE KELELA AHE) ===== */}
                <div className="listings-section">
                    <section id="rooms" className="listing-category">
                        <h2>Available Rooms</h2>
                        <div className="listings-grid">
                            {rooms.length > 0 ? (
                                rooms.map(room => (
                                    <Link to={`/room/${room.room_id}`} key={room.room_id} className="listing-card">
                                        <img 
                                            src={room.cover_photo_url} 
                                            alt={room.title} 
                                            className="listing-card-image" 
                                        />
                                        <div className="listing-card-info">
                                            <h3 className="listing-card-title">{room.title}</h3>
                                            <p className="listing-card-address">{room.address}</p>
                                            <p className="listing-card-rent">₹{room.rent} / month</p>
                                        </div>
                                    </Link>
                                ))
                            ) : (
                                <p>No rooms available at the moment.</p>
                            )}
                        </div>
                    </section>

                    <section id="mess" className="listing-category">
                        <h2>Mess Services</h2>
                        <div className="listings-grid">
                            {messServices.length > 0 ? (
                                messServices.map(mess => (
                                    <Link to={`/mess/${mess.mess_id}`} key={mess.mess_id} className="listing-card">
                                        {/* Jar Mess sathi image asel tar <img> tag vapra */}
                                        <div className="listing-card-info">
                                            <h3 className="listing-card-title">{mess.mess_name}</h3>
                                            <p className="listing-card-address">{mess.address}</p>
                                            <p className="listing-card-rent">₹{mess.monthly_plan} / month</p>
                                        </div>
                                    </Link>
                                ))
                            ) : (
                                <p>No mess services available at the moment.</p>
                            )}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};

export default HomePage;