import React, { useState, useEffect } from 'react';
import useApi from '../../hooks/useApi';
import { Link } from 'react-router-dom';
import Modal from '../../components/Modal';

const StudentsPage = () => {
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formError, setFormError] = useState(null);

  // Form state
  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [batch, setBatch] = useState('');
  const [departmentId, setDepartmentId] = useState('');

  const api = useApi();

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [studentsRes, deptsRes] = await Promise.all([
        api.get('/students'),
        api.get('/departments')
      ]);
      setStudents(studentsRes.data);
      setDepartments(deptsRes.data);
      if (deptsRes.data.length > 0) {
        setDepartmentId(deptsRes.data[0]._id);
      }
      setError(null);
    } catch (err) {
      setError('Failed to fetch data.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);
  
  const clearForm = () => {
    setName('');
    setStudentId('');
    setBatch('');
    setFormError(null);
    if (departments.length > 0) {
      setDepartmentId(departments[0]._id);
    }
  };
  
  const handleOpenModal = () => {
    clearForm();
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    if (!departmentId) {
      setFormError('Please select a department.');
      return;
    }
    try {
      await api.post('/students', { name, studentId, batch, departmentId });
      setIsModalOpen(false);
      fetchData(); // Refresh the list
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create student.');
    }
  };

  return (
    <div>
      {/* --- Page Header --- */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-text">Manage Students</h1>
        <button
          onClick={handleOpenModal}
          className="px-4 py-2 bg-primary text-white font-bold rounded-lg shadow-md hover:bg-primary-dark transition-colors"
        >
          Add New Student
        </button>
      </div>

      {/* --- Student List --- */}
      <div className="bg-background p-6 rounded-lg shadow-md border border-accent-border">
        {isLoading && <p>Loading...</p>}
        {error && <p className="text-accent-danger">{error}</p>}
        {!isLoading && !error && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-accent-border">
              <thead className="bg-background-light">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Student ID</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Department</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-text-secondary uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-background divide-y divide-accent-border">
                {students.map((student) => (
                  <tr key={student._id}>
                    <td className="px-4 py-3 text-sm font-medium text-text">{student.studentId}</td>
                    <td className="px-4 py-3 text-sm text-text-secondary whitespace-nowrap">{student.name}</td>
                    <td className="px-4 py-3 text-sm text-text-secondary">{student.department?.name || 'N/A'}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        student.status === 'Graduated' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {student.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Link
                        to={`/admin/student/${student._id}`}
                        className="text-primary hover:text-primary-dark font-medium text-sm"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* --- Add New Student Modal --- */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Student">
        <form onSubmit={handleSubmit} className="space-y-4">
            {formError && <p className="text-sm text-accent-danger">{formError}</p>}
            <div>
              <label className="block text-sm font-medium text-text-secondary">Full Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required
                className="mt-1 block w-full px-3 py-2 border border-accent-border rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary">Student ID</label>
              <input type="text" value={studentId} onChange={(e) => setStudentId(e.target.value)} required
                className="mt-1 block w-full px-3 py-2 border border-accent-border rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary">Batch</label>
              <input type="text" value={batch} onChange={(e) => setBatch(e.target.value)} required
                className="mt-1 block w-full px-3 py-2 border border-accent-border rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary">Department</label>
              <select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-accent-border rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary bg-white">
                {departments.map((dept) => (
                  <option key={dept._id} value={dept._id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="pt-4 flex justify-end">
              <button type="submit"
                className="px-4 py-2 bg-primary text-white font-bold rounded-lg shadow-md hover:bg-primary-dark transition-colors">
                Save Student
              </button>
            </div>
          </form>
      </Modal>

    </div>
  );
};

export default StudentsPage;