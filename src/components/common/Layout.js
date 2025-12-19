import React from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { signOut } from 'aws-amplify/auth';
import Sidebar from './Sidebar';
import { FaBars, FaUserCircle } from 'react-icons/fa';
import { cn } from '../../lib/utils';
import { Button } from '../../components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '../ui/sheet';

const Layout = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const isHomepage = location.pathname === '/homepage' || location.pathname === '/';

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
        <div className="min-h-screen bg-gray-100 flex flex-col">

            {/* Header - Globally Transparent & Absolute */}
            <header className={cn(
                "absolute top-0 left-0 right-0 bg-[rgb(216,179,118)] p-4 flex justify-between items-center z-40 transition-all duration-300",
                isHomepage ? "text-brown/90" : "text-gray-800"
            )}>
                <div className="flex items-center gap-4">
                    {/* MENU BUTTON - TRIGGERS SHEET */}
                    <Sheet>
                        <SheetTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className={cn(
                                    "transition-colors duration-200",
                                    isHomepage ? "text-white hover:bg-white/10" : "text-gray-800 hover:bg-gray-200"
                                )}
                            >
                                <FaBars className="h-5 w-5" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="left" className="p-0 w-[280px] bg-sidebar-dark border-r-0 text-white">
                            <Sidebar userRole={role} handleLogout={handleLogout} isSheet={true} />
                        </SheetContent>
                    </Sheet>

                    {/* Header Title or Logo */}
                    {!isHomepage && <h1 className="text-xl font-semibold hidden md:block">{headerTitle}</h1>}

                    {/* Navigation Links (Home / About) */}
                    <div className="hidden md:flex items-center gap-6 ml-4">
                        <Link to="/homepage" className={cn("text-sm font-medium transition-colors", isHomepage ? "hover:text-white/80" : "hover:text-gray-600")}>Home</Link>
                        <Link to="/about" className={cn("text-sm font-medium transition-colors", isHomepage ? "hover:text-white/80" : "hover:text-gray-600")}>About</Link>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    {user ? (
                        <>
                            <span className={cn(
                                "px-3 py-1 text-xs font-semibold rounded-full text-white transition-colors duration-200 hidden sm:inline-block",
                                role === 'admin' ? 'bg-red-600' :
                                    role === 'owner' ? 'bg-blue-600' : 'bg-green-600'
                            )}>
                                {role.toUpperCase()}
                            </span>
                            <Button variant="ghost" onClick={handleLogout} className={cn("transition-colors duration-200 hidden sm:flex", isHomepage ? "text-white/80 hover:text-white" : "text-gray-600 hover:text-gray-900")}>Logout</Button>
                            <FaUserCircle size={28} className={cn(isHomepage ? "text-white/80" : "text-gray-600")} />
                        </>
                    ) : (
                        <>
                            <Link to="/login" className={cn("text-sm font-medium transition-colors duration-200", isHomepage ? "text-white/80 hover:text-white" : "text-gray-600 hover:text-gray-900")}>
                                Login / Signup
                            </Link>
                            <span className="px-3 py-1 text-xs font-semibold rounded-full bg-gray-600 text-white transition-colors duration-200 hidden sm:inline-block">
                                GUEST
                            </span>
                        </>
                    )}
                </div>
            </header>

            {/* Main Content */}
            <main className={cn(
                "flex-1",
                !isHomepage && "pt-20 p-6" // Add top padding for non-homepage content to account for absolute header
            )}>
                <motion.div
                    key={location.pathname}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="h-full"
                >
                    <Outlet />
                </motion.div>
            </main>
        </div>
    );
};

export default Layout;
