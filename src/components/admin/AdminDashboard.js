// src/components/admin/AdminDashboard.js
import React, { useState, useEffect } from 'react';
import { getAdminStats } from '../../api/listingService';
import Spinner from '../common/Spinner';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
// import { Badge } from '../../components/ui/badge';
import { Users, CalendarCheck, User, Clock, Home, Utensils } from 'lucide-react';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalStudents: 0,
        totalOwners: 0,
        totalRooms: 0,
        totalMess: 0,
        activeBookings: 0,
        pendingRoomApprovals: 0,
        pendingMessApprovals: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await getAdminStats();
                setStats({
                    totalUsers: data.totalUsers || 0,
                    totalStudents: data.totalStudents || 0,
                    totalOwners: data.totalOwners || 0,
                    totalRooms: data.totalRooms || 0,
                    totalMess: data.totalMess || 0,
                    activeBookings: data.activeBookings || 0,
                    pendingRoomApprovals: data.pendingRoomApprovals || 0,
                    pendingMessApprovals: data.pendingMessApprovals || 0
                });
            } catch (error) {
                console.error("Failed to fetch admin stats", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) {
        return (
            <div className="w-full h-[calc(100vh-200px)] flex items-center justify-center">
                <Spinner />
            </div>
        );
    }

    // Define card styles for different types
    const statCards = [
        {
            title: "Total Users",
            value: stats.totalUsers,
            subtitle: "All registered users",
            icon: <Users className="h-6 w-6 text-green-600" />,
            color: "bg-green-50"
        },
        {
            title: "Total Students",
            value: stats.totalStudents,
            subtitle: "Student accounts",
            icon: <User className="h-6 w-6 text-blue-600" />,
            color: "bg-blue-50"
        },
        {
            title: "Total Owners",
            value: stats.totalOwners,
            subtitle: "Property owners",
            icon: <User className="h-6 w-6 text-amber-600" />,
            color: "bg-amber-50"
        },
        {
            title: "Active Bookings",
            value: stats.activeBookings,
            subtitle: "Currently active",
            icon: <CalendarCheck className="h-6 w-6 text-green-600" />,
            color: "bg-green-50"
        },
        {
            title: "Total Rooms",
            value: stats.totalRooms,
            subtitle: "Listed rooms",
            icon: <Home className="h-6 w-6 text-indigo-600" />,
            color: "bg-indigo-50"
        },
        {
            title: "Total Messes",
            value: stats.totalMess,
            subtitle: "Listed messes",
            icon: <Utensils className="h-6 w-6 text-purple-600" />,
            color: "bg-purple-50"
        },
        {
            title: "Pending Room Approvals",
            value: stats.pendingRoomApprovals,
            subtitle: "Waiting for review",
            icon: <Clock className="h-6 w-6 text-amber-600" />,
            color: "bg-amber-50"
        },
        {
            title: "Pending Mess Approvals",
            value: stats.pendingMessApprovals,
            subtitle: "Waiting for review",
            icon: <Clock className="h-6 w-6 text-amber-600" />,
            color: "bg-amber-50"
        }
    ];

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Stats Grid - 2 rows x 4 columns on large screens */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((card, index) => (
                    <Card key={index} className={`border-2 border-gray-200 hover:shadow-lg transition-shadow ${card.color}`}>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-lg">{card.title}</CardTitle>
                            {card.icon}
                        </CardHeader>
                        <CardContent>
                            <h2 className="text-3xl font-bold text-gray-900">{card.value}</h2>
                            <p className="text-gray-500 text-sm mt-1">{card.subtitle}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>
            
            {/* Add a footer or additional information if needed */}
            <div className="mt-8 p-4 bg-white rounded-lg border border-gray-200">
                <p className="text-sm text-gray-500">
                    Last updated: {new Date().toLocaleString()}
                </p>
            </div>
        </div>
    );
};

export default AdminDashboard;