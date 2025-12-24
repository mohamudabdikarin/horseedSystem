import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaGraduationCap, FaBook, FaAward, FaChartLine } from 'react-icons/fa';
import { API_ENDPOINTS } from '../../config/api';
import { FaChartLine, FaTrophy, FaAward, FaMedal } from 'react-icons/fa';

const Grades = () => {
  const [grades, setGrades] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('studentToken');
    if (!token) {
      navigate('/login');
      return;
    }

    fetchGrades(token);
  }, [navigate]);

  const fetchGrades = async (token) => {
    try {
      const response = await axios.get(API_ENDPOINTS.STUDENT.GRADES, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setGrades(response.data.grades);
    } catch (err) {
      console.error('Failed to load grades');
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate statistics
  const calculateStats = () => {
    if (grades.length === 0) return { average: 0, highest: 0, lowest: 0, passed: 0, failed: 0 };
    
    const marks = grades.map(g => g.mark);
    const average = (marks.reduce((sum, mark) => sum + mark, 0) / marks.length).toFixed(1);
    const highest = Math.max(...marks);
    const lowest = Math.min(...marks);
    const passed = grades.filter(g => g.mark >= 60).length;
    const failed = grades.filter(g => g.mark < 60).length;

    return { average, highest, lowest, passed, failed };
  };

  const stats = calculateStats();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="mt-4 text-neutral-500">Loading grades...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-neutral-800">My Grades</h1>
        <p className="text-neutral-500 mt-2">Track your academic performance and progress.</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-100 hover:shadow-md hover:-translate-y-1 transition-all duration-300 group">
          <div className="flex items-center justify-between mb-3">
            <p className="text-neutral-500 text-sm font-medium">Average</p>
            <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
              <FaChartLine className="text-primary group-hover:text-white transition-colors" />
            </div>
          </div>
          <p className="text-3xl font-bold text-primary">{stats.average}%</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-100 hover:shadow-md hover:-translate-y-1 transition-all duration-300 group">
          <div className="flex items-center justify-between mb-3">
            <p className="text-neutral-500 text-sm font-medium">Highest</p>
            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center group-hover:bg-green-600 group-hover:text-white transition-all">
              <FaTrophy className="text-green-600 group-hover:text-white transition-colors" />
            </div>
          </div>
          <p className="text-3xl font-bold text-green-600">{stats.highest}%</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-100 hover:shadow-md hover:-translate-y-1 transition-all duration-300 group">
          <div className="flex items-center justify-between mb-3">
            <p className="text-neutral-500 text-sm font-medium">Lowest</p>
            <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center group-hover:bg-orange-600 group-hover:text-white transition-all">
              <FaAward className="text-orange-600 group-hover:text-white transition-colors" />
            </div>
          </div>
          <p className="text-3xl font-bold text-orange-600">{stats.lowest}%</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-100 hover:shadow-md hover:-translate-y-1 transition-all duration-300 group">
          <div className="flex items-center justify-between mb-3">
            <p className="text-neutral-500 text-sm font-medium">Passed</p>
            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center group-hover:bg-green-600 group-hover:text-white transition-all">
              <FaMedal className="text-green-600 group-hover:text-white transition-colors" />
            </div>
          </div>
          <p className="text-3xl font-bold text-green-600">{stats.passed}</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-100 hover:shadow-md hover:-translate-y-1 transition-all duration-300 group">
          <div className="flex items-center justify-between mb-3">
            <p className="text-neutral-500 text-sm font-medium">Failed</p>
            <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center group-hover:bg-red-600 group-hover:text-white transition-all">
              <FaMedal className="text-red-600 group-hover:text-white transition-colors" />
            </div>
          </div>
          <p className="text-3xl font-bold text-red-600">{stats.failed}</p>
        </div>
      </div>

      {/* Grades Table */}
      <div className="bg-white rounded-xl shadow-sm border border-neutral-100 overflow-hidden">
        <div className="p-6 border-b border-neutral-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center">
              <FaChartLine className="text-primary text-lg" />
            </div>
            <h2 className="text-xl font-bold text-neutral-800">All Grades</h2>
          </div>
        </div>

        {grades.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-primary-50 border-b-2 border-primary-100">
                <tr>
                  <th className="text-left py-3 px-4 text-primary-900 font-bold text-xs uppercase tracking-wider">#</th>
                  <th className="text-left py-3 px-4 text-primary-900 font-bold text-xs uppercase tracking-wider">Course Name</th>
                  <th className="text-left py-3 px-4 text-primary-900 font-bold text-xs uppercase tracking-wider">Course Code</th>
                  <th className="text-center py-3 px-4 text-primary-900 font-bold text-xs uppercase tracking-wider">Mark</th>
                  <th className="text-center py-3 px-4 text-primary-900 font-bold text-xs uppercase tracking-wider">Grade</th>
                  <th className="text-center py-3 px-4 text-primary-900 font-bold text-xs uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-neutral-100">
                {grades.map((grade, index) => {
                  const letterGrade = grade.mark >= 90 ? 'A' : 
                                     grade.mark >= 80 ? 'B' : 
                                     grade.mark >= 70 ? 'C' : 
                                     grade.mark >= 60 ? 'D' : 'F';
                  const passed = grade.mark >= 60;
                  
                  return (
                    <tr key={grade._id} className="hover:bg-neutral-50 transition-colors">
                      <td className="py-4 px-6 text-neutral-500 font-semibold">{index + 1}</td>
                      <td className="py-4 px-6 text-neutral-800 font-semibold">{grade.course?.name}</td>
                      <td className="py-4 px-6 text-neutral-600 font-mono text-sm">{grade.course?.code || 'N/A'}</td>
                      <td className="py-4 px-6 text-center">
                        <span className="font-bold text-neutral-800 text-lg">{grade.mark}%</span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className={`inline-flex items-center justify-center w-12 h-12 rounded-xl font-bold text-white shadow-md ${
                          letterGrade === 'A' ? 'bg-green-500' :
                          letterGrade === 'B' ? 'bg-blue-500' :
                          letterGrade === 'C' ? 'bg-primary' :
                          letterGrade === 'D' ? 'bg-orange-500' : 'bg-red-500'
                        }`}>
                          {letterGrade}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className={`badge ${
                          passed ? 'badge-success' : 'badge-error'
                        }`}>
                          {passed ? 'PASSED' : 'FAILED'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-neutral-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <FaTrophy className="text-4xl text-neutral-300" />
            </div>
            <h3 className="text-xl font-bold text-neutral-800 mb-2">No Grades Yet</h3>
            <p className="text-neutral-500 max-w-md mx-auto">Your grades will appear here once they are available from your instructors.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Grades;
