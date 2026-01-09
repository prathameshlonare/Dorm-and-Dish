import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import './Navbar.css';
import { signOut } from 'aws-amplify/auth';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';

const Navbar = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await signOut();
            navigate('/');
        } catch (error) {
            console.error('Error signing out: ', error);
        }
    };

    const getInitials = (name) => {
        return name ? name.charAt(0).toUpperCase() : 'U';
    };

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-logo">
                    Student Accom.
                </Link>
                <ul className="nav-menu">
                    <li className="nav-item">
                        <Link to="/" className="nav-links">
                            Home
                        </Link>
                    </li>
                    {user ? (
                        <>
                            <li className="nav-item">
                                <Link to="/dashboard" className="nav-links">
                                    Dashboard
                                </Link>
                            </li>

                            <li className="nav-item flex items-center gap-4">
                                <Link to="/profile/view" className="flex items-center gap-2">
                                     <Avatar className="h-8 w-8 cursor-pointer hover:opacity-80 transition-opacity">
                                        <AvatarImage src={user?.picture} alt={user?.given_name} />
                                        <AvatarFallback className="bg-green-100 text-green-800">
                                            {getInitials(user?.given_name)}
                                        </AvatarFallback>
                                    </Avatar>
                                </Link>
                                <button onClick={handleLogout} className="nav-links-button ml-2">
                                    Logout
                                </button>
                            </li>
                        </>
                    ) : (
                        <li className="nav-item">
                            {/* User logged in naslyas kahi dakhvu naka */}
                        </li>
                    )}
                </ul>
            </div>
        </nav>
    );
};

export default Navbar;