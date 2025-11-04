// src/components/layout/Layout.js (Update Kelela Code)

import React, { useState } from 'react';
import { Link, useNavigate, Outlet } from 'react-router-dom'; // '<Outlet />' la import kara
import { FaBars, FaHome, FaUtensils, FaCalendarCheck, FaThLarge, FaTimes } from 'react-icons/fa';
import { useAuth } from '../../hooks/useAuth';
import { signOut } from 'aws-amplify/auth';
import '../../pages/HomePage.css'; // Path barobar ahe ka check kara

const Layout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const { user } = useAuth();
    const navigate = useNavigate();

    let roleInfo = { text: 'Student', className: 'role-badge-student' }; // Default role
    
    const isOwner = user?.groups?.includes('owner');
    const isAdmin = user?.groups?.includes('admin');

    if (isAdmin) {
        roleInfo = { text: 'Admin', className: 'role-badge-admin' };
    } else if (isOwner) {
        roleInfo = { text: 'Owner', className: 'role-badge-owner' };
    }

    const dashboardLink = {
        path: '/dashboard',
        text: isOwner ? 'Dashboard' : 'My Bookings',
        icon: isOwner ? <FaThLarge size={18} /> : <FaCalendarCheck size={18} />
    };

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

    const handleLogout = async () => {
        try {
            await signOut();
            navigate('/login');
        } catch (error) {
            console.error('Error signing out: ', error);
        }
    };

    return (
        <div className="home-layout">
            {/* Sidebar (ha code barobar ahe) */}
            <div className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <button className="sidebar-close-btn" onClick={toggleSidebar}><FaTimes size={20} /></button>
                <div className="sidebar-nav">
                    {isAdmin ? (
                        <>
                            <h3>Admin</h3>
                            <Link to="/admin" className="sidebar-item" onClick={toggleSidebar}><FaThLarge size={18} /> Admin Panel</Link>
                            <h3>Navigation</h3>
                            <Link to="/" className="sidebar-item" onClick={toggleSidebar}><FaHome size={18} /> Rooms</Link>
                            <Link to="/mess" className="sidebar-item" onClick={toggleSidebar}><FaUtensils size={18} /> Mess</Link>
                        </>
                    ) : (
                        <>
                            <h3>Navigation</h3>
                            <Link to="/" className="sidebar-item" onClick={toggleSidebar}><FaHome size={18} /> Rooms</Link>
                            <Link to="/mess" className="sidebar-item" onClick={toggleSidebar}><FaUtensils size={18} /> Mess</Link>
                            {user && (<Link to={dashboardLink.path} className="sidebar-item" onClick={toggleSidebar}>{dashboardLink.icon} {dashboardLink.text}</Link>)}
                        </>
                    )}
                </div>
            </div>

            {isSidebarOpen && <div className="sidebar-overlay" onClick={toggleSidebar}></div>}

            {/* Main Content Area */}
            <div className="main-content-wrapper"> {/* Ek wrapper div add kela */}
                {/* Header ata hamesha ithe disel */}
                <header className="page-header-title-bar">
                    <div className="title-and-menu">
                        <button className="menu-button" onClick={toggleSidebar}><FaBars size={24} /></button>
                        <h1 className="page-title">Find Your Perfect Stay</h1>
                    </div>
                    <div className="header-nav-links">
                        <Link to="/" className="header-nav-link">Home</Link>
                        {user && (
                            <>
                                {/* ===== NAVIN ROLE BADGE ITHE ADD KELA AHE ===== */}
                                <span className={`role-badge ${roleInfo.className}`}>
                                    {roleInfo.text}
                                </span>

                                <button onClick={handleLogout} className="header-logout-btn">Logout</button>
                            </>
                        )}
                    </div>
                </header>

                {/* ===== HA SARVAT MAHATVACHA BADAL AHE ===== */}
                {/* Router je page sangel, te ithe render hoil */}
                <main className="page-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;