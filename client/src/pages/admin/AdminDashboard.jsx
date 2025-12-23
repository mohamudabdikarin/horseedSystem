import React, { useState, useEffect } from 'react';
import useApi from '../../hooks/useApi';
import { Users, GraduationCap, Building2, BookOpen, TrendingUp, Award, Activity } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import AnimatedCounter from '../../components/AnimatedCounter';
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
  Cell,
  LineChart,
  Line
} from 'recharts';

const PIE_COLORS = {
  'Active': '#3b82f6',
  'Graduated': '#10b981', 
  'Withdrawn': '#ef4444',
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto mb-4"></div>
          <p className="text-neutral-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardContent className="pt-6">
          <p className="text-red-600 font-medium">{error}</p>
        </CardContent>
      </Card>
    );
  }

  if (!dashboardData) return <p className="text-neutral-500">No data available.</p>;

  const stats = [
    {
      title: 'Total Students',
      value: dashboardData.totalStudents,
      icon: Users,
      description: 'Enrolled students',
      iconColor: 'text-primary',
      bgColor: 'bg-primary/10',
      hoverBg: 'group-hover:bg-primary',
    },
    {
      title: 'Graduated',
      value: dashboardData.graduatedStudents,
      icon: GraduationCap,
      description: 'Completed programs',
      iconColor: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      hoverBg: 'group-hover:bg-emerald-600',
    },
    {
      title: 'Departments',
      value: dashboardData.totalDepartments,
      icon: Building2,
      description: 'Active departments',
      iconColor: 'text-violet-600',
      bgColor: 'bg-violet-50',
      hoverBg: 'group-hover:bg-violet-600',
    },
    {
      title: 'Courses',
      value: dashboardData.totalCourses,
      icon: BookOpen,
      description: 'Available courses',
      iconColor: 'text-amber-600',
      bgColor: 'bg-amber-50',
      hoverBg: 'group-hover:bg-amber-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-[26px] font-bold text-[#1F2937] mb-1">Dashboard</h1>
        <p className="text-[15px] text-[#6B7280]">Welcome back! Here's what's happening with your academy.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white p-5 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-neutral-100 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-300 group">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[#6B7280] text-[13px] mb-1.5 font-medium">{stat.title}</p>
                  <p className="text-[28px] font-bold text-[#1F2937]">
                    <AnimatedCounter end={stat.value} duration={2000} />
                  </p>
                  <p className="text-[12px] text-[#9CA3AF] mt-0.5">{stat.description}</p>
                </div>
                <div className={`w-12 h-12 ${stat.bgColor} ${stat.hoverBg} rounded-xl flex items-center justify-center transition-all duration-300`}>
                  <Icon className={`w-5 h-5 ${stat.iconColor} group-hover:text-white transition-colors`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Student Status Breakdown */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Student Status
            </CardTitle>
            <CardDescription>Current enrollment breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={dashboardData.studentStatusBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {dashboardData.studentStatusBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[entry.name] || '#8884d8'} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#fff', 
                      borderRadius: '8px', 
                      border: '1px solid #e5e7eb',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36}
                    iconType="circle"
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            {/* Status Summary */}
            <div className="mt-4 space-y-2 border-t pt-4">
              {dashboardData.studentStatusBreakdown.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: PIE_COLORS[item.name] }}
                    />
                    <span className="text-sm text-neutral-600">{item.name}</span>
                  </div>
                  <Badge variant="outline">{item.value}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Grade Distribution */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Grade Distribution
            </CardTitle>
            <CardDescription>Overall academic performance metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={dashboardData.gradeDistribution}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis 
                    dataKey="name" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false}
                    tick={{ fill: '#6b7280' }}
                  />
                  <YAxis 
                    allowDecimals={false} 
                    tickLine={false} 
                    axisLine={false}
                    tick={{ fill: '#6b7280' }}
                    fontSize={12}
                  />
                  <Tooltip 
                    cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }}
                    contentStyle={{ 
                      backgroundColor: '#fff', 
                      borderRadius: '8px', 
                      border: '1px solid #e5e7eb',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Bar 
                    dataKey="count" 
                    name="Number of Grades" 
                    fill="#3b82f6" 
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Grade Summary */}
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 border-t pt-4">
              {dashboardData.gradeDistribution.map((grade, index) => (
                <div key={index} className="text-center">
                  <p className="text-2xl font-bold text-neutral-900">{grade.count}</p>
                  <p className="text-xs text-neutral-500">{grade.name}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats Footer */}
      <Card className="bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-3 rounded-lg">
                <Award className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-neutral-600">Graduation Rate</p>
                <p className="text-2xl font-bold text-neutral-900">
                  <AnimatedCounter 
                    end={dashboardData.totalStudents > 0 
                      ? Math.round((dashboardData.graduatedStudents / dashboardData.totalStudents) * 100)
                      : 0}
                    duration={2000}
                    suffix="%"
                  />
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-neutral-500">
                {dashboardData.graduatedStudents} of {dashboardData.totalStudents} students graduated
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;