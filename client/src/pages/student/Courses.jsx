import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaBook, FaCheckCircle, FaTimesCircle, FaGraduationCap } from 'react-icons/fa';
import { API_ENDPOINTS } from '../../config/api';

const Courses = () => {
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="mt-4 text-neutral-500">Loading courses...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-neutral-800">My Courses</h1>
        <p className="text-neutral-500 mt-2">View your enrolled courses and performance progress.</p>
      </div>

      {grades.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {grades.map((grade) => {
            const letterGrade = grade.mark >= 90 ? 'A' : 
                               grade.mark >= 80 ? 'B' : 
                               grade.mark >= 70 ? 'C' : 
                               grade.mark >= 60 ? 'D' : 'F';
            const passed = grade.mark >= 60;

            return (
              <div 
                key={grade._id} 
                className="bg-white p-6 rounded-xl shadow-sm border border-neutral-100 hover:shadow-md transition-all duration-300 group"
              >
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                      <FaBook className="text-primary text-xl group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <h3 className="font-bold text-neutral-800 line-clamp-1" title={grade.course?.name}>{grade.course?.name}</h3>
                      <p className="text-sm text-neutral-500 font-mono">{grade.course?.code || 'N/A'}</p>
                    </div>
                  </div>
                  {passed ? (
                    <FaCheckCircle className="text-green-500 text-xl" title="Passed" />
                  ) : (
                    <FaTimesCircle className="text-red-500 text-xl" title="Failed" />
                  )}
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-xs text-neutral-400 uppercase tracking-wider font-semibold">Score</p>
                      <p className="text-3xl font-bold text-neutral-800">{grade.mark}<span className="text-lg text-neutral-400 font-normal">/100</span></p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-neutral-400 uppercase tracking-wider font-semibold">Grade</p>
                      <p className={`text-3xl font-bold ${
                        letterGrade === 'A' ? 'text-green-600' :
                        letterGrade === 'B' ? 'text-blue-600' :
                        letterGrade === 'C' ? 'text-primary' :
                        letterGrade === 'D' ? 'text-orange-500' : 'text-red-500'
                      }`}>
                        {letterGrade}
                      </p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-neutral-100 rounded-full h-2.5 overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-1000 ease-out ${
                        grade.mark >= 90 ? 'bg-green-500' :
                        grade.mark >= 80 ? 'bg-blue-500' :
                        grade.mark >= 70 ? 'bg-primary' :
                        grade.mark >= 60 ? 'bg-orange-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${grade.mark}%` }}
                    ></div>
                  </div>
                  
                  <div className="pt-4 border-t border-neutral-100 flex justify-between items-center">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                      passed 
                        ? 'bg-green-50 text-green-700 border-green-100' 
                        : 'bg-red-50 text-red-700 border-red-100'
                    }`}>
                      {passed ? 'PASSED' : 'FAILED'}
                    </span>
                    <span className="text-xs text-neutral-400 font-medium">
                      {passed ? 'Keep it up!' : 'Needs improvement'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white p-12 rounded-xl shadow-sm border border-neutral-100 text-center">
          <div className="w-20 h-20 bg-neutral-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <FaGraduationCap className="text-4xl text-neutral-300" />
          </div>
          <h3 className="text-xl font-bold text-neutral-800 mb-2">No Courses Found</h3>
          <p className="text-neutral-500 max-w-md mx-auto">
            You don't seem to have any enrolled courses or grades yet. Once your grades are published, they will appear here.
          </p>
        </div>
      )}
    </div>
  );
};

export default Courses;
