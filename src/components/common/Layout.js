// src/components/common/Layout.js
import React, { useState } from 'react';
import { Link, useNavigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { signOut } from 'aws-amplify/auth';
import Sidebar from './Sidebar';
import { FaBars, FaUserCircle } from 'react-icons/fa';
import { cn } from '../../lib/utils';
import { Button } from '../../components/ui/button';

const Layout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    // User Role Olakha
    let role = null;
    if (user) {
        if (user.groups?.includes('admin')) role = 'admin';
        else if (user.groups?.includes('owner')) role = 'owner';
        else role = 'student';
    }

    const handleLogout = async () => {
        try { await signOut(); navigate('/login'); }
        catch (error) { console.error('Error signing out: ', error); }
    };

    // Header cha title dynamically page nusar set kara
    let headerTitle = "Find Your Perfect Stay";
    if (location.pathname.includes('/create-room')) headerTitle = "Create a New Room Listing";
    if (location.pathname.includes('/create-mess')) headerTitle = "Create a New Mess Listing";
    if (location.pathname.startsWith('/admin')) headerTitle = "Admin Panel";
    if (location.pathname === '/dashboard') headerTitle = "My Bookings";

    return (
        <div className="min-h-screen bg-gray-100 flex">
            {/* Sidebar - SLIDE ANIMATION ONLY */}
            <div className={cn(
                "fixed h-full z-50 transition-all duration-300 ease-in-out",
                isSidebarOpen ? "w-[280px] left-0" : "w-[280px] -left-[280px]"
            )}>
                <Sidebar userRole={role} handleLogout={handleLogout} />
            </div>

            {/* Main Content */}
            <div className={cn(
                "flex-1 transition-all duration-300 ease-in-out min-w-0",
                isSidebarOpen ? "ml-[280px]" : "ml-0"
            )}>

                <header className="bg-sidebar-dark text-white p-4 flex justify-between items-center sticky top-0 z-40 shadow-lg">
                    <div className="flex items-center gap-4">
                        {/* MENU BUTTON - ALWAYS VISIBLE AND CLICKABLE */}
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className="text-white hover:bg-white/10 transition-colors duration-200"
                        >
                            <FaBars />
                        </Button>
                        <h1 className="text-xl font-semibold">{headerTitle}</h1>
                    </div>

                    <div className="flex items-center gap-4">
                        {user ? (
                            <>
                                <Link to="/" className="text-sm font-medium text-white/80 hover:text-white transition-colors duration-200">Home</Link>
                                <span className={cn(
                                    "px-3 py-1 text-xs font-semibold rounded-full text-white transition-colors duration-200",
                                    role === 'admin' ? 'bg-red-600' :
                                        role === 'owner' ? 'bg-blue-600' : 'bg-green-600'
                                )}>
                                    {role.toUpperCase()}
                                </span>
                                <Button variant="ghost" onClick={handleLogout} className="text-white/80 hover:text-white transition-colors duration-200">Logout</Button>
                                <FaUserCircle size={28} className="text-white/80" />
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="text-sm font-medium text-white/80 hover:text-white transition-colors duration-200">
                                    Login / Signup
                                </Link>
                                <span className="px-3 py-1 text-xs font-semibold rounded-full bg-gray-600 text-white transition-colors duration-200">
                                    GUEST
                                </span>
                            </>
                        )}
                    </div>
                </header>

                <main className="p-6 animate-in fade-in duration-300">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;