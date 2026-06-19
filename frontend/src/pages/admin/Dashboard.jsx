import { useEffect, useState } from 'react';
import API from '../../api/axios';
import './Dashboard.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await API.get('/users/dashboard');
        setStats(res.data.stats);
      } catch (err) {
        setError('Failed to load dashboard stats.');
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="dashboard-page">
      <h2>Admin Dashboard</h2>

      {error && <div className="alert alert-error">{error}</div>}

      {!stats ? (
        <p>Loading...</p>
      ) : (
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Users</h3>
            <p>{stats.totalUsers}</p>
          </div>
          <div className="stat-card green">
            <h3>Total Stores</h3>
            <p>{stats.totalStores}</p>
          </div>
          <div className="stat-card orange">
            <h3>Total Ratings</h3>
            <p>{stats.totalRatings}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;