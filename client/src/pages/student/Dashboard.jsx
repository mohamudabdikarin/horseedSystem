import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { MdMenuBook, MdTrendingUp, MdCardMembership, MdSchool } from 'react-icons/md';
import AnimatedCounter from '../../components/AnimatedCounter';
import { API_ENDPOINTS } from '../../config/api';

const Dashboard = () => {
  const [student, setStudent] = useState(null);
  const [grades, setGrades] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('studentToken');
    if (!token) {
      navigate('/login');
      return;
    }

    fetchAllData(token);
  }, [navigate]);

  const fetchAllData = async (token) => {
    try {
      // Fetch both student data and grades in parallel
      const [profileResponse, gradesResponse] = await Promise.all([
        axios.get(API_ENDPOINTS.STUDENT.PROFILE, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(API_ENDPOINTS.STUDENT.GRADES, {
          headers: { Authorization: `Bearer ${token}` },
        })
      ]);

      setStudent(profileResponse.data.student);
      setGrades(gradesResponse.data.grades);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('studentToken');
        navigate('/login');
      } else {
        console.error('Failed to load dashboard data:', err);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate statistics - memoize to recalculate when grades change
  const stats = React.useMemo(() => {
    const totalCourses = grades.length;
    const completedCourses = grades.filter(g => g.mark >= 60).length;
    const averageMark = grades.length > 0 
      ? (grades.reduce((sum, g) => sum + g.mark, 0) / grades.length).toFixed(1)
      : 0;
    
    return { totalCourses, completedCourses, averageMark };
  }, [grades]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="mt-4 text-neutral-500">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-[26px] font-bold text-[#1F2937] mb-1">My Dashboard</h1>
        <p className="text-[15px] text-[#6B7280]">Welcome back! Here's your academic overview.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div className="bg-white p-5 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-neutral-100 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-300 group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[#6B7280] text-[13px] mb-1.5 font-medium">Total Courses</p>
              <p className="text-[28px] font-bold text-[#1F2937]">
                <AnimatedCounter end={stats.totalCourses} duration={2000} />
              </p>
            </div>
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center group-hover:bg-primary transition-all duration-300">
              <MdMenuBook className="text-primary text-xl group-hover:text-white transition-colors" />
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-neutral-100 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-300 group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[#6B7280] text-[13px] mb-1.5 font-medium">Completed</p>
              <p className="text-[28px] font-bold text-[#1F2937]">
                <AnimatedCounter end={stats.completedCourses} duration={2000} />
              </p>
            </div>
            <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center group-hover:bg-emerald-600 transition-all duration-300">
              <MdTrendingUp className="text-emerald-600 text-xl group-hover:text-white transition-colors" />
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-neutral-100 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-300 group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[#6B7280] text-[13px] mb-1.5 font-medium">Average Mark</p>
              <p className="text-[28px] font-bold text-[#1F2937]">
                <AnimatedCounter end={parseFloat(stats.averageMark)} duration={2000} decimals={1} suffix="%" />
              </p>
            </div>
            <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center group-hover:bg-amber-500 transition-all duration-300">
              <MdSchool className="text-amber-600 text-xl group-hover:text-white transition-colors" />
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-neutral-100 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-300 group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[#6B7280] text-[13px] mb-1.5 font-medium">Status</p>
              <p className={`text-[18px] font-bold ${
                student?.status === 'Graduated' ? 'text-emerald-600' : 
                student?.status === 'Active' ? 'text-primary' : 'text-red-500'
              }`}>
                {student?.status}
              </p>
            </div>
            <div className="w-12 h-12 bg-violet-50 rounded-xl flex items-center justify-center group-hover:bg-violet-600 transition-all duration-300">
              <MdCardMembership className="text-violet-600 text-xl group-hover:text-white transition-colors" />
            </div>
          </div>
        </div>
      </div>

      {/* Student Info Card */}
      <div className="bg-white p-6 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-neutral-100 mb-6">
        <h2 className="text-[18px] font-semibold text-[#1F2937] mb-5">Student Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <div>
            <p className="text-[#6B7280] text-[12px] mb-1 font-medium uppercase tracking-wide">Full Name</p>
            <p className="text-[14px] font-semibold text-[#1F2937]">{student?.name}</p>
          </div>
          <div>
            <p className="text-neutral-500 text-sm mb-1">Student ID</p>
            <p className="font-semibold text-neutral-800">{student?.studentId}</p>
          </div>
          <div>
            <p className="text-neutral-500 text-sm mb-1">Department</p>
            <p className="font-semibold text-neutral-800">{student?.department?.name}</p>
          </div>
          <div>
            <p className="text-neutral-500 text-sm mb-1">Batch</p>
            <p className="font-semibold text-neutral-800">{student?.batch}</p>
          </div>
          {student?.certificateCode && (
            <div>
              <p className="text-neutral-500 text-sm mb-1">Certificate Code</p>
              <p className="font-semibold text-neutral-800 font-mono bg-neutral-50 px-2 py-1 rounded inline-block">{student?.certificateCode}</p>
            </div>
          )}
          {student?.graduationDate && (
            <div>
              <p className="text-neutral-500 text-sm mb-1">Graduation Date</p>
              <p className="font-semibold text-neutral-800">
                {new Date(student.graduationDate).toLocaleDateString()}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Grades */}
      <div className="bg-white p-8 rounded-xl shadow-sm border border-neutral-100">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-neutral-800">Recent Grades</h2>
          <button
            onClick={() => navigate('/student/grades')}
            className="text-sm font-semibold text-primary hover:text-primary-700 hover:underline transition-colors"
          >
            View All →
          </button>
        </div>
        {grades.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-primary-50 border-b-2 border-primary-100">
                <tr>
                  <th className="text-left py-3 px-4 text-primary-900 font-bold text-xs uppercase tracking-wider">Course</th>
                  <th className="text-left py-3 px-4 text-primary-900 font-bold text-xs uppercase tracking-wider">Mark</th>
                  <th className="text-left py-3 px-4 text-primary-900 font-bold text-xs uppercase tracking-wider">Grade</th>
                  <th className="text-left py-3 px-4 text-primary-900 font-bold text-xs uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody>
                {grades.slice(0, 5).map((grade) => {
                  const letterGrade = grade.mark >= 90 ? 'A' : 
                                     grade.mark >= 80 ? 'B' : 
                                     grade.mark >= 70 ? 'C' : 
                                     grade.mark >= 60 ? 'D' : 'F';
                  const passed = grade.mark >= 60;
                  
                  return (
                    <tr key={grade._id} className="border-b border-neutral-100 hover:bg-neutral-50 transition-colors">
                      <td className="py-4 px-4 text-neutral-800 font-semibold">{grade.course?.name}</td>
                      <td className="py-4 px-4 text-neutral-800 font-bold">{grade.mark}%</td>
                      <td className="py-4 px-4">
                        <span className={`text-2xl font-bold ${
                          letterGrade === 'A' ? 'text-green-600' :
                          letterGrade === 'B' ? 'text-blue-600' :
                          letterGrade === 'C' ? 'text-primary' :
                          letterGrade === 'D' ? 'text-orange-500' : 'text-red-500'
                        }`}>
                          {letterGrade}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`badge ${
                          passed ? 'badge-success' : 'badge-error'
                        }`}>
                          {passed ? 'Passed' : 'Failed'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <MdSchool className="text-3xl text-neutral-400" />
            </div>
            <p className="text-neutral-500 font-medium">No grades available yet</p>
            <p className="text-neutral-400 text-sm mt-1">Your grades will appear here once published</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

