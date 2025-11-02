import React, { useState, useEffect } from 'react';
import useApi from '../../hooks/useApi';
import StatCard from '../../components/StatCard';
import { FaUsers, FaUserGraduate, FaBuilding, FaBook } from 'react-icons/fa';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

// Colors for the Pie Chart
const PIE_COLORS = {
  'Active': '#2B6CB0',     // Blue
  'Graduated': '#38A169', // Green
  'Withdrawn': '#E53E3E',   // Red
};

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const api = useApi();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        // --- NEW: Single API Call ---
        const response = await api.get('/dashboard/stats');
        setDashboardData(response.data);
        setError(null);
      } catch (err) {
        setError('Failed to fetch dashboard data.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [api]);

  if (isLoading) return <p>Loading dashboard...</p>;
  if (error) return <p className="text-accent-danger">{error}</p>;
  if (!dashboardData) return <p>No data available.</p>;

  return (
    <div>
      <h1 className="text-3xl font-bold text-text mb-6">Dashboard</h1>
      
      {/* --- Stat Cards Grid (now uses new data source) --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          title="Total Students" 
          value={dashboardData.totalStudents} 
          icon={FaUsers} 
        />
        <StatCard 
          title="Graduated Students" 
          value={dashboardData.graduatedStudents} 
          icon={FaUserGraduate} 
        />
        <StatCard 
          title="Total Departments" 
          value={dashboardData.totalDepartments} 
          icon={FaBuilding} 
        />
        <StatCard 
          title="Total Courses" 
          value={dashboardData.totalCourses} 
          icon={FaBook} 
        />
      </div>

      {/* --- NEW: Charts Section --- */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* --- Chart 1: Student Body (Donut Chart) --- */}
        <div className="lg:col-span-2 bg-background p-6 rounded-lg shadow-md border border-accent-border">
          <h2 className="text-2xl font-bold text-text mb-4">Student Body</h2>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={dashboardData.studentStatusBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                 
                >
                  {dashboardData.studentStatusBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[entry.name]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* --- Chart 2: Grade Distribution (Bar Chart) --- */}
        <div className="lg:col-span-3 bg-background p-6 rounded-lg shadow-md border border-accent-border">
          <h2 className="text-2xl font-bold text-text mb-4">Overall Grade Distribution</h2>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <BarChart
                data={dashboardData.gradeDistribution}
                margin={{ top: 5, right: 0, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" fontSize={12} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" name="Total Grades" fill="#2B6CB0" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;