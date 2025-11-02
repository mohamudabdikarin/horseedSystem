import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useApi from '../../hooks/useApi';

const StudentDetailPage = () => {
  const { id: studentId } = useParams(); // This is the MongoDB _id
  const navigate = useNavigate();
  const api = useApi();

  // State
  const [student, setStudent] = useState(null);
  const [studentIdField, setStudentIdField] = useState('');
  const [grades, setGrades] = useState([]);
  const [courses, setCourses] = useState([]); // All courses for this student's dept
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form states
  const [selectedCourse, setSelectedCourse] = useState('');
  const [mark, setMark] = useState('');
  const [studentStatus, setStudentStatus] = useState('');
  const [graduationDate, setGraduationDate] = useState('');
  
  // Helper to format date for input[type="date"]
  const formatDateForInput = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toISOString().split('T')[0];
  };

  // --- Data Fetching ---
  const fetchStudentData = useCallback(async () => {
    try {
      setIsLoading(true);
      // 1. Get student details
      const studentRes = await api.get(`/students/${studentId}`);
      setStudent(studentRes.data);
      setStudentStatus(studentRes.data.status);
      setGraduationDate(formatDateForInput(studentRes.data.graduationDate));
      setStudentIdField(studentRes.data.studentId);

      // 2. Get all courses for that student's department
      const coursesRes = await api.get(`/courses?departmentId=${studentRes.data.department._id}`);
      
      // 3. Get all existing grades for this student
      const gradesRes = await api.get(`/grades/${studentId}`);
      setGrades(gradesRes.data);

      // 4. Filter out courses the student ALREADY has a grade for
      const gradedCourseIds = new Set(gradesRes.data.map(g => g.course._id));
      const availableCourses = coursesRes.data.filter(c => !gradedCourseIds.has(c._id));
      setCourses(availableCourses);
      
      if (availableCourses.length > 0) {
        setSelectedCourse(availableCourses[0]._id);
      }
      
      setError(null);
    } catch (err) {
      setError('Failed to fetch student data.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [api, studentId]);

  useEffect(() => {
    fetchStudentData();
  }, [fetchStudentData]);

  // --- Event Handlers ---

  const handleAddGrade = async (e) => {
    e.preventDefault();
    try {
      await api.post('/grades', {
        studentId: student._id,
        courseId: selectedCourse,
        mark: Number(mark),
      });
      setMark('');
      fetchStudentData(); // Refresh all data
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add grade.');
    }
  };

  const handleDeleteGrade = async (gradeId) => {
    if (window.confirm('Are you sure you want to delete this grade?')) {
      try {
        await api.delete(`/grades/${gradeId}`);
        fetchStudentData(); // Refresh all data
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete grade.');
      }
    }
  };

  const handleUpdateStudentStatus = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/students/${student._id}`, {
        status: studentStatus,
        studentId: studentIdField,
        graduationDate: studentStatus === 'Graduated' ? graduationDate : null,
      });
      alert('Student status updated!');
      fetchStudentData(); // Refresh
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status.');
    }
  };

  const handleDeleteStudent = async () => {
    if (window.confirm('WARNING: This will permanently delete this student and all their grades. This action cannot be undone. Are you sure?')) {
      try {
        await api.delete(`/students/${student._id}`);
        alert('Student deleted.');
        navigate('/admin/students');
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete student.');
      }
    }
  };

  // --- Render Logic ---
  if (isLoading) return <p>Loading student details...</p>;
  if (error) return <p className="text-accent-danger">{error}</p>;
  if (!student) return <p>Student not found.</p>;

  return (
    <div>
      <h1 className="text-3xl font-bold text-text mb-2">{student.name}</h1>
      <p className="text-lg text-text-secondary">
        ID: {student.studentId} | Batch: {student.batch} | Dept: {student.department.name}
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
        
        {/* --- Left Column: Add Grade & Manage Status --- */}
        <div className="lg:col-span-1 flex flex-col gap-8">
          
          {/* Add Grade Form */}
          <div className="bg-background p-6 rounded-lg shadow-md border border-accent-border">
            <h2 className="text-2xl font-bold text-text mb-4">Add Grade</h2>
            <form onSubmit={handleAddGrade} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary">Course</label>
                <select value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-accent-border rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary bg-white">
                  {courses.length === 0 && <option>No available courses</option>}
                  {courses.map((course) => (
                    <option key={course._id} value={course._id}>
                      {course.code} - {course.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary">Mark (0-100)</label>
                <input type="number" min="0" max="100" value={mark} onChange={(e) => setMark(e.target.value)} required
                  className="mt-1 block w-full px-3 py-2 border border-accent-border rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary" />
              </div>
              <button type="submit" disabled={courses.length === 0}
                className="w-full px-4 py-2 bg-primary text-white font-bold rounded-lg shadow-md hover:bg-primary-dark transition-colors disabled:opacity-50">
                Add Mark
              </button>
            </form>
          </div>

          {/* Manage Status Form */}
          <div className="bg-background p-6 rounded-lg shadow-md border border-accent-border">
            <h2 className="text-2xl font-bold text-text mb-4">Manage Status</h2>
            <form onSubmit={handleUpdateStudentStatus} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary">Student ID (Editable)</label>
                <input 
                  type="text" 
                  value={studentIdField} 
                  onChange={(e) => setStudentIdField(e.target.value)} 
                  required
                  className="mt-1 block w-full px-3 py-2 border border-accent-border rounded-md shadow-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary">Student Status</label>
                <select value={studentStatus} onChange={(e) => setStudentStatus(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-accent-border rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary bg-white">
                  <option value="Active">Active</option>
                  <option value="Graduated">Graduated</option>
                  <option value="Withdrawn">Withdrawn</option>
                </select>
              </div>
              {studentStatus === 'Graduated' && (
                <div>
                  <label className="block text-sm font-medium text-text-secondary">Graduation Date</label>
                  <input type="date" value={graduationDate} onChange={(e) => setGraduationDate(e.target.value)} required
                    className="mt-1 block w-full px-3 py-2 border border-accent-border rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary" />
                </div>
              )}
              <button type="submit"
                className="w-full px-4 py-2 bg-green-600 text-white font-bold rounded-lg shadow-md hover:bg-green-700 transition-colors">
                Update Status
              </button>
            </form>
          </div>

        </div>

        {/* --- Right Column: Existing Grades --- */}
        <div className="lg:col-span-2 bg-background p-6 rounded-lg shadow-md border border-accent-border">

          {student.certificateCode && (
            <div className="mb-4 p-4 bg-primary-light rounded-md border border-primary">
              <h3 className="text-lg font-bold text-primary">Certificate Issued</h3>
              <p className="text-text-secondary">The public Certificate Code for this student is: 
                <strong className="ml-2 font-mono text-text">{student.certificateCode}</strong>
              </p>
            </div>
          )}
          <h2 className="text-2xl font-bold text-text mb-4">Existing Grades</h2>
          {grades.length === 0 ? (
            <p className="text-text-secondary">No grades entered for this student yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-accent-border">
                <thead className="bg-background-light">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Course Code</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Course Name</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Mark</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-text-secondary uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-background divide-y divide-accent-border">
                  {grades.map((grade) => (
                    <tr key={grade._id}>
                      <td className="px-4 py-3 text-sm font-mono text-text">{grade.course.code}</td>
                      <td className="px-4 py-3 text-sm text-text-secondary">{grade.course.name}</td>
                      <td className="px-4 py-3 text-sm font-medium text-text">{grade.mark}</td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          onClick={() => handleDeleteGrade(grade._id)}
                          className="text-accent-danger hover:text-red-800 font-medium text-sm"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* --- Danger Zone --- */}
        <div className="lg:col-span-3 bg-red-50 border border-accent-danger p-6 rounded-lg shadow-md mt-4">
            <h2 className="text-2xl font-bold text-accent-danger mb-4">Danger Zone</h2>
            <p className="text-text-secondary mb-4">
              Deleting a student is permanent and will remove all associated grades. This action cannot be undone.
            </p>
            <button
              onClick={handleDeleteStudent}
              className="px-4 py-2 bg-accent-danger text-white font-bold rounded-lg shadow-md hover:bg-red-700 transition-colors"
            >
              Delete This Student
            </button>
        </div>

      </div>
    </div>
  );
};

export default StudentDetailPage;