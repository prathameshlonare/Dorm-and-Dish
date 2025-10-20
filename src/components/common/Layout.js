import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaBars, FaHome, FaUtensils, FaCalendarCheck, FaThLarge, FaTimes } from 'react-icons/fa'; 
import { useAuth } from '../../hooks/useAuth'; // Ensure correct relative path
import { signOut } from 'aws-amplify/auth';
import '../../pages/HomePage.css'; // Common styles

const Layout = ({ children }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const { user } = useAuth();
    const navigate = useNavigate();

    // User role check
    const isOwner = user?.groups?.includes('owner');
    const isAdmin = user?.groups?.includes('admin');

        const dashboardLink = {
        path: '/dashboard',
        text: isOwner ? 'Dashboard' : 'My Bookings',
        icon: isOwner ? <FaThLarge size={18} /> : <FaCalendarCheck size={18} />
    };

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const handleLogout = async () => {
        try {
            await signOut();
            navigate('/login'); // Logout nantar login page var
        } catch (error) {
            console.error('Error signing out: ', error);
        }
    };
    
    const headerContent = (
        <header className="page-header-title-bar">
            {/* ... (Header Structure: Title/Menu + Nav Links) ... */}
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
                        <button onClick={handleLogout} className="header-logout-btn">
                            Logout
                        </button>
                    </>
                )}
            </div>
        </header>
    );

    return (
        <div className="home-layout">
            {/* Sidebar (with updated Links) */}
            <div className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <button className="sidebar-close-btn" onClick={toggleSidebar}>
                    <FaTimes size={20} />
                </button>
                <div className="sidebar-nav">
                    {isAdmin ? (
                        <>
                            <h3>Admin</h3>
                            <Link to="/admin" className="sidebar-item" onClick={toggleSidebar}>
                                <FaThLarge size={18} /> Admin Panel
                            </Link>
                            <h3>Navigation</h3>
                            <Link to="/" className="sidebar-item" onClick={toggleSidebar}>
                                <FaHome size={18} /> Rooms
                            </Link>
                            <Link to="/mess" className="sidebar-item" onClick={toggleSidebar}>
                                <FaUtensils size={18} /> Mess
                            </Link>
                        </>
                    ) : (
                        <>
                            <h3>Navigation</h3>
                            <Link to="/" className="sidebar-item" onClick={toggleSidebar}>
                                <FaHome size={18} /> Rooms
                            </Link>
                            <Link to="/mess" className="sidebar-item" onClick={toggleSidebar}>
                                <FaUtensils size={18} /> Mess
                            </Link>
                            {user && (
                                <Link to={dashboardLink.path} className="sidebar-item" onClick={toggleSidebar}>
                                    {dashboardLink.icon} {dashboardLink.text}
                                </Link>
                            )}
                        </>
                    )}
                </div>
            </div>
            
            {isSidebarOpen && <div className="sidebar-overlay" onClick={toggleSidebar}></div>}

            {/* Render the wrapped component */}
            {React.cloneElement(children, { isSidebarOpen, toggleSidebar, headerContent })}
        </div>
    );
};

export default Layout;