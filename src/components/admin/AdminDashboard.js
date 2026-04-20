// src/components/admin/AdminDashboard.js
import React, { useState, useEffect } from 'react';
import { getAdminStats, getUserGrowth, getListingsBreakdown } from '../../api/listingService';
import StatsCard from '../ui/StatsCard';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Users, CalendarCheck, Clock, Home, TrendingUp, Utensils } from 'lucide-react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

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
    const [userGrowth, setUserGrowth] = useState(null);
    const [listingsBreakdown, setListingsBreakdown] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsData, growthData, listingsData] = await Promise.all([
                    getAdminStats(),
                    getUserGrowth(),
                    getListingsBreakdown()
                ]);
                setStats({
                    totalUsers: statsData.totalUsers || 0,
                    totalStudents: statsData.totalStudents || 0,
                    totalOwners: statsData.totalOwners || 0,
                    totalRooms: statsData.totalRooms || 0,
                    totalMess: statsData.totalMess || 0,
                    activeBookings: statsData.activeBookings || 0,
                    pendingRoomApprovals: statsData.pendingRoomApprovals || 0,
                    pendingMessApprovals: statsData.pendingMessApprovals || 0
                });
                setUserGrowth(growthData);
                setListingsBreakdown(listingsData);
            } catch (error) {
                console.error("Failed to fetch admin data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                        <div key={i} className="bg-white rounded-xl p-6 border border-gray-200">
                            <div className="h-5 w-28 bg-gray-200 rounded animate-pulse mb-2"></div>
                            <div className="h-8 w-16 bg-gray-200 rounded animate-pulse mb-2"></div>
                            <div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div>
                        </div>
                    ))}
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white rounded-xl p-6 border border-gray-200">
                        <div className="h-6 w-40 bg-gray-200 rounded animate-pulse mb-4"></div>
                        <div className="h-64 bg-gray-100 rounded-lg animate-pulse"></div>
                    </div>
                    <div className="bg-white rounded-xl p-6 border border-gray-200">
                        <div className="h-6 w-44 bg-gray-200 rounded animate-pulse mb-4"></div>
                        <div className="h-64 bg-gray-100 rounded-lg animate-pulse"></div>
                    </div>
                </div>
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
            icon: Users,
            iconColorClass: "text-blue-600",
            className: "border-l-blue-600"
        },
        {
            title: "Total Owners",
            count: stats.totalOwners,
            description: "Property owners",
            icon: Users,
            iconColorClass: "text-amber-600",
            className: "border-l-amber-600"
        },
        {
            title: "Active Bookings",
            count: stats.activeBookings,
            description: "Currently active",
            icon: CalendarCheck,
            iconColorClass: "text-purple-600",
            className: "border-l-purple-600"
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
            iconColorClass: "text-pink-600",
            className: "border-l-pink-600"
        },
        {
            title: "Pending Room Approvals",
            count: stats.pendingRoomApprovals,
            description: "Waiting for review",
            icon: Clock,
            iconColorClass: "text-orange-600",
            className: "border-l-orange-600"
        },
        {
            title: "Pending Mess Approvals",
            count: stats.pendingMessApprovals,
            description: "Waiting for review",
            icon: Clock,
            iconColorClass: "text-red-600",
            className: "border-l-red-600"
        }
    ];

    // Analytics data
    const dailySignups = userGrowth?.dailySignups || {};
    const sortedDates = Object.keys(dailySignups).sort().slice(-14);
    const chartLabels = sortedDates.map(date => {
        const d = new Date(date);
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    });
    const chartData = sortedDates.map(date => dailySignups[date]);

    const userGrowthChartData = {
        labels: chartLabels,
        datasets: [
            {
                label: 'New Signups',
                data: chartData,
                backgroundColor: 'rgba(34, 197, 94, 0.7)',
                borderColor: 'rgb(34, 197, 94)',
                borderWidth: 1,
                borderRadius: 4,
            }
        ]
    };

    const userGrowthChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            title: { display: false }
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: { stepSize: 1 }
            }
        }
    };

    const roomsData = listingsBreakdown?.rooms || { total: 0, pending: 0, available: 0, rejected: 0, maintenance: 0 };
    const messData = listingsBreakdown?.mess || { total: 0, pending: 0, available: 0, rejected: 0, maintenance: 0 };

    const listingsChartData = {
        labels: ['Rooms', 'Mess'],
        datasets: [
            {
                label: 'Total',
                data: [roomsData.total, messData.total],
                backgroundColor: 'rgba(59, 130, 246, 0.7)',
                borderColor: 'rgb(59, 130, 246)',
                borderWidth: 1,
                borderRadius: 4,
            },
            {
                label: 'Pending',
                data: [roomsData.pending, messData.pending],
                backgroundColor: 'rgba(234, 179, 8, 0.7)',
                borderColor: 'rgb(234, 179, 8)',
                borderWidth: 1,
                borderRadius: 4,
            }
        ]
    };

    const listingsChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: 'bottom' }
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: { stepSize: 1 }
            }
        }
    };

    // Growth indicators
    const last7DaysUsers = userGrowth?.newUsersLast7Days || 0;
    const prev7DaysUsers = chartData.slice(-14, -7)?.reduce((a, b) => a + b, 0) || 0;
    const growthRate = prev7DaysUsers > 0 ? ((last7DaysUsers - prev7DaysUsers) / prev7DaysUsers * 100).toFixed(1) : 0;
    const isGrowthPositive = growthRate >= 0;

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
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

            {/* Analytics Section */}
            <div className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                    <TrendingUp className="h-5 w-5 text-green-600" />
                    <h3 className="text-lg font-semibold text-gray-800">Analytics & Growth Trend</h3>
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Daily Signups (Last 14 Days)</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-64">
                                {chartData.length > 0 ? (
                                    <Bar data={userGrowthChartData} options={userGrowthChartOptions} />
                                ) : (
                                    <div className="h-full flex items-center justify-center text-gray-400">
                                        No signup data available
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Rooms vs Mess Distribution</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-64">
                                <Bar data={listingsChartData} options={listingsChartOptions} />
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
            
            <div className="mt-4 p-4 bg-white rounded-lg border border-gray-200">
                <p className="text-sm text-gray-500">
                    Last updated: {new Date().toLocaleString()}
                </p>
            </div>
        </div>
    );
};

export default AdminDashboard;
