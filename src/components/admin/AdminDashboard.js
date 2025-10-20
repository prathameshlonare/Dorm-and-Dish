import React, { useState, useEffect } from 'react';
import StatsCard from './StatsCard';
import LineChart from './charts/LineChart';
import PieChart from './charts/PieChart';
import { FaUsers, FaBuilding, FaBook } from 'react-icons/fa';
import './AdminDashboard.css';
// Assume you have these functions in your API service
import { getAdminStats, getUserGrowth, getListingsBreakdown } from '../../api/listingService';
import Spinner from '../common/Spinner';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ totalUsers: 0, totalListings: 0, totalBookings: 0 });
  const [userGrowthData, setUserGrowthData] = useState(null);
  const [listingsData, setListingsData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Fetch all data in parallel
        const [statsRes, growthRes, listingsRes] = await Promise.all([
          getAdminStats(),
          getUserGrowth(),
          getListingsBreakdown()
        ]);
        
        setStats(statsRes);
        setUserGrowthData(growthRes);
        setListingsData(listingsRes);

      } catch (error) {
        console.error("Failed to fetch admin data:", error);
        // You could set an error state here to show a message in the UI
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <Spinner />;
  }

  return (
    <div className="admin-dashboard">
      <div className="stats-container">
        <StatsCard title="Total Users" value={stats.totalUsers} icon={<FaUsers />} />
        <StatsCard title="Total Listings" value={stats.totalListings} icon={<FaBuilding />} />
        <StatsCard title="Total Bookings" value={stats.totalBookings} icon={<FaBook />} />
      </div>
      <div className="charts-container">
        {userGrowthData && (
          <div className="chart-card">
            <h3>User Growth</h3>
            <LineChart data={userGrowthData} />
          </div>
        )}
        {listingsData && (
          <div className="chart-card">
            <h3>Listings Breakdown</h3>
            <PieChart data={listingsData} />
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
