import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
// 'Auth' import chi garaj nahi, te kadhun taka
import { useAuth } from '../../hooks/useAuth'; // Apan banavlela custom hook
import './Navbar.css'; // Apan hi CSS file banavnar ahot
import { signOut } from 'aws-amplify/auth';

const Navbar = () => {
    // setUser chi ithe garaj nahi, AuthContext te handle karel
    const { user } = useAuth(); 
    const navigate = useNavigate();

    // NAVIN LOGIC: Check kara ki user 'admin' group madhe ahe ka
    const isAdmin = user?.groups?.includes('admin');

    const handleLogout = async () => {
        try {
            await signOut(); // Correct function call for v6
            navigate('/');
        } catch (error) {
            console.error('Error signing out: ', error);
        }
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

                            {/* NAVIN ADDITION: Admin Link */}
                            {isAdmin && (
                                <li className="nav-item">
                                    <Link to="/admin" className="nav-links">
                                        Admin
                                    </Link>
                                </li>
                            )}

                            <li className="nav-item">
                                <button onClick={handleLogout} className="nav-links-button">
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