// src/components/admin/AdminDashboard.js
import React, { useState, useEffect } from 'react';
import { getAdminStats } from '../../api/listingService';
import Spinner from '../common/Spinner';
import StatsCard from '../ui/StatsCard';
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

    // Define card data
    const statCards = [
        {
            title: "Total Users",
            count: stats.totalUsers,
            description: "All registered users",
            icon: Users,
            iconColorClass: "text-green-600",
            className: "border-l-green-600"
        },
        {
            title: "Total Students",
            count: stats.totalStudents,
            description: "Student accounts",
            icon: User,
            iconColorClass: "text-blue-600",
            className: "border-l-blue-600"
        },
        {
            title: "Total Owners",
            count: stats.totalOwners,
            description: "Property owners",
            icon: User,
            iconColorClass: "text-amber-600",
            className: "border-l-amber-600"
        },
        {
            title: "Active Bookings",
            count: stats.activeBookings,
            description: "Currently active",
            icon: CalendarCheck,
            iconColorClass: "text-green-600",
            className: "border-l-green-600"
        },
        {
            title: "Total Rooms",
            count: stats.totalRooms,
            description: "Listed rooms",
            icon: Home,
            iconColorClass: "text-indigo-600",
            className: "border-l-indigo-600"
        },
        {
            title: "Total Messes",
            count: stats.totalMess,
            description: "Listed messes",
            icon: Utensils,
            iconColorClass: "text-purple-600",
            className: "border-l-purple-600"
        },
        {
            title: "Pending Room Approvals",
            count: stats.pendingRoomApprovals,
            description: "Waiting for review",
            icon: Clock,
            iconColorClass: "text-amber-600",
            className: "border-l-amber-600"
        },
        {
            title: "Pending Mess Approvals",
            count: stats.pendingMessApprovals,
            description: "Waiting for review",
            icon: Clock,
            iconColorClass: "text-amber-600",
            className: "border-l-amber-600"
        }
    ];

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Stats Grid - 2 rows x 4 columns on large screens */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((card, index) => (
                    <StatsCard
                        key={index}
                        title={card.title}
                        count={card.count}
                        description={card.description}
                        icon={card.icon}
                        iconColorClass={card.iconColorClass}
                        className={card.className}
                    />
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