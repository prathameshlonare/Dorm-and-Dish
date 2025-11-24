import React, { useState, useEffect } from 'react';
import { getRooms, getMess } from '../api/listingService';
import Spinner from '../components/common/Spinner';
import { FaBars, FaHome, FaUtensils, FaCalendarCheck, FaBed, FaRupeeSign, FaUser, FaBuilding, FaUsers, FaQuestionCircle } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { signOut } from 'aws-amplify/auth';

// Import shadcn components
import { Card, CardContent, CardHeader} from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Sheet, SheetContent, SheetTrigger } from '../components/ui/Sheet';
import { Separator } from '../components/ui/separator';

const HomePage = () => {
    const [rooms, setRooms] = useState([]);
    const [messServices, setMessServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const { user } = useAuth();
    const navigate = useNavigate();
    const isAdmin = user?.groups?.includes('admin');
    const isOwner = user?.groups?.includes('owner');
    const isStudent = user?.groups?.includes('student');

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
        <div className="min-h-[calc(100vh-64px)] py-8 px-4 bg-[#d4c6a6]">
            {/* Header */}
            <div className="text-center mb-8">
                <h1 className="text-4xl md:text-5xl font-serif font-bold text-gray-800 mb-2">
                    Find Your Perfect Stay
                </h1>
                <p className="text-gray-600 max-w-2xl mx-auto">
                    Discover the best rooms and mess services near you
                </p>
            </div>

            {/* Main Content */}
            <div className="w-full max-w-7xl mx-auto px-4">
                <Card className="border-4 border-[#e9d29f] rounded-3xl shadow-xl overflow-hidden">
                    {/* Navigation */}
                    <CardHeader className="bg-gradient-to-r from-amber-100 to-amber-50 py-4 px-6 border-b border-gray-200">
                        <div className="flex justify-between items-center">
                            <Sheet>
                                <SheetTrigger asChild>
                                    <Button variant="default" className="bg-primary hover:bg-primary/90 text-white">
                                        <FaBars className="mr-2 h-4 w-4" />
                                        Menu
                                    </Button>
                                </SheetTrigger>
                                <SheetContent side="left" className="w-64 p-0">
                                    <div className="p-6 pt-12">
                                        <div className="mb-8">
                                            <h3 className="font-serif text-xl font-bold text-gray-800 mb-4">Navigation</h3>
                                            <div className="space-y-2">
                                                {/* Sarva roles sathi home option */}
                                                <Link 
                                                    to="/" 
                                                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
                                                >
                                                    <FaHome size={18} className="text-blue-600" />
                                                    <span>Home</span>
                                                </Link>
                                                
                                                {isOwner && (
                                                    <>
                                                        <Link 
                                                            to="/dashboard/my-rooms" 
                                                            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
                                                        >
                                                            <FaBuilding size={18} className="text-blue-600" />
                                                            <span>My Rooms</span>
                                                        </Link>
                                                        <Link 
                                                            to="/dashboard/my-mess" 
                                                            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
                                                        >
                                                            <FaUtensils size={18} className="text-green-600" />
                                                            <span>My Mess</span>
                                                        </Link>
                                                        <Link 
                                                            to="/dashboard/bookings" 
                                                            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
                                                        >
                                                            <FaCalendarCheck size={18} className="text-amber-600" />
                                                            <span>Bookings</span>
                                                        </Link>
                                                    </>
                                                )}
                                                
                                                {isStudent && (
                                                    <>
                                                        {/* Student sathi search options */}
                                                        <Link 
                                                            to="/rooms" 
                                                            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
                                                        >
                                                            <FaBuilding size={18} className="text-blue-600" />
                                                            <span>Search Rooms</span>
                                                        </Link>
                                                        <Link 
                                                            to="/mess" 
                                                            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
                                                        >
                                                            <FaUtensils size={18} className="text-green-600" />
                                                            <span>Search Mess</span>
                                                        </Link>
                                                        <Link 
                                                            to="/student/bookings" 
                                                            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
                                                        >
                                                            <FaCalendarCheck size={18} className="text-amber-600" />
                                                            <span>My Bookings</span>
                                                        </Link>
                                                    </>
                                                )}
                                                
                                                {isAdmin && (
                                                    <>
                                                        <Link 
                                                            to="/admin" 
                                                            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
                                                        >
                                                            <FaUsers size={18} className="text-purple-600" />
                                                            <span>Admin Dashboard</span>
                                                        </Link>
                                                        <Link 
                                                            to="/admin/listings" 
                                                            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
                                                        >
                                                            <FaCalendarCheck size={18} className="text-amber-600" />
                                                            <span>Approve Listings</span>
                                                        </Link>
                                                        <Link 
                                                            to="/admin/users" 
                                                            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
                                                        >
                                                            <FaUsers size={18} className="text-purple-600" />
                                                            <span>Manage Users</span>
                                                        </Link>
                                                    </>
                                                )}

                                                <Link 
                                                    to="/settings" 
                                                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
                                                >
                                                    <FaUser size={18} className="text-gray-600" />
                                                    <span>Settings</span>
                                                </Link>
                                                <Link 
                                                    to="/help" 
                                                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
                                                >
                                                    <FaQuestionCircle size={18} className="text-gray-600" />
                                                    <span>Help</span>
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </SheetContent>
                            </Sheet>
                            
                            <div className="flex gap-4">
                                <Link to="/" className="text-gray-700 hover:text-primary font-medium px-3 py-1 rounded-lg hover:bg-gray-100 transition-colors">
                                    Home
                                </Link>
                                {user && (
                                    <>
                                        {isAdmin && (
                                            <Link to="/admin" className="text-gray-700 hover:text-primary font-medium px-3 py-1 rounded-lg hover:bg-gray-100 transition-colors">
                                                Admin
                                            </Link>
                                        )}
                                        {isOwner && (
                                            <Link to="/dashboard" className="text-gray-700 hover:text-primary font-medium px-3 py-1 rounded-lg hover:bg-gray-100 transition-colors">
                                                Dashboard
                                            </Link>
                                        )}
                                        {isStudent && (
                                            <Link to="/student/bookings" className="text-gray-700 hover:text-primary font-medium px-3 py-1 rounded-lg hover:bg-gray-100 transition-colors">
                                                My Bookings
                                            </Link>
                                        )}
                                        <button 
                                            onClick={handleLogout}
                                            className="text-red-600 hover:text-red-700 font-medium px-3 py-1 rounded-lg hover:bg-red-50 transition-colors"
                                        >
                                            Logout
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    </CardHeader>

                    {/* Listings Section */}
                    <CardContent className="p-4 md:p-6">
                        <div className="space-y-8">
                            {/* Rooms Section */}
                            <section id="rooms" className="listing-category">
                                <div className="flex items-center gap-2 mb-6">
                                    <span className="bg-blue-100 text-blue-800 rounded-full p-2">
                                        <FaBed size={20} />
                                    </span>
                                    <h2 className="text-2xl font-serif font-bold text-gray-800">Available Rooms</h2>
                                </div>
                                
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {rooms.length > 0 ? (
                                        rooms.map(room => (
                                            <Link 
                                                to={`/room/${room.room_id}`} 
                                                key={room.room_id} 
                                                className="block"
                                            >
                                                <Card className="border border-gray-200 rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-shadow">
                                                    <div className="relative">
                                                        {room.cover_photo_url ? (
                                                            <img 
                                                                src={room.cover_photo_url} 
                                                                alt={room.title} 
                                                                className="w-full h-48 object-cover"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-48 bg-gray-100 flex items-center justify-center">
                                                                <FaBed className="text-gray-400 text-4xl" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <CardContent className="p-4">
                                                        <h3 className="font-serif text-lg font-bold text-gray-800 truncate">{room.title}</h3>
                                                        <p className="text-gray-600 text-sm truncate">{room.address}</p>
                                                        <div className="mt-3 flex items-center justify-between">
                                                            <span className="font-bold text-primary flex items-center gap-1">
                                                                <FaRupeeSign size={14} />
                                                                {room.rent} / month
                                                            </span>
                                                            <Badge variant="secondary" className="text-xs">
                                                                {room.roomType}
                                                            </Badge>
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            </Link>
                                        ))
                                    ) : (
                                        <div className="col-span-full text-center py-8">
                                            <p className="text-gray-500 text-lg">No rooms available at the moment.</p>
                                        </div>
                                    )}
                                </div>
                            </section>

                            <Separator />

                            {/* Mess Section */}
                            <section id="mess" className="listing-category">
                                <div className="flex items-center gap-2 mb-6">
                                    <span className="bg-green-100 text-green-800 rounded-full p-2">
                                        <FaUtensils size={20} />
                                    </span>
                                    <h2 className="text-2xl font-serif font-bold text-gray-800">Mess Services</h2>
                                </div>
                                
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {messServices.length > 0 ? (
                                        messServices.map(mess => (
                                            <Link 
                                                to={`/mess/${mess.mess_id}`} 
                                                key={mess.mess_id} 
                                                className="block"
                                            >
                                                <Card className="border border-gray-200 rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-shadow">
                                                    <div className="relative">
                                                        {mess.cover_photo_url ? (
                                                            <img 
                                                                src={mess.cover_photo_url} 
                                                                alt={mess.name} 
                                                                className="w-full h-48 object-cover"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-48 bg-gray-100 flex items-center justify-center">
                                                                <FaUtensils className="text-gray-400 text-4xl" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <CardContent className="p-4">
                                                        <h3 className="font-serif text-lg font-bold text-gray-800 truncate">{mess.name}</h3>
                                                        <p className="text-gray-600 text-sm truncate">{mess.address}</p>
                                                        <div className="mt-3 flex items-center justify-between">
                                                            <span className="font-bold text-primary flex items-center gap-1">
                                                                <FaRupeeSign size={14} />
                                                                {mess.monthly_plan} / month
                                                            </span>
                                                            <Badge 
                                                                variant={mess.menu.type === 'veg' ? "default" : "secondary"} 
                                                                className={`text-xs ${
                                                                    mess.menu.type === 'veg' 
                                                                        ? 'bg-green-100 text-green-800' 
                                                                        : 'bg-red-100 text-red-800'
                                                                }`}
                                                            >
                                                                {mess.menu.type === 'veg' ? 'Veg' : 'Veg & Non-Veg'}
                                                            </Badge>
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            </Link>
                                        ))
                                    ) : (
                                        <div className="col-span-full text-center py-8">
                                            <p className="text-gray-500 text-lg">No mess services available at the moment.</p>
                                        </div>
                                    )}
                                </div>
                            </section>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default HomePage;