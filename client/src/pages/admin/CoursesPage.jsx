import React, { useState, useEffect } from 'react';
import useApi from '../../hooks/useApi';
import Modal from '../../components/Modal';
import { FaEdit, FaTrash } from 'react-icons/fa'; // Import Edit icon

const CoursesPage = () => {
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // --- NEW STATE ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentCourse, setCurrentCourse] = useState(null); // null = Create, object = Edit
  const [formError, setFormError] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    departmentId: ''
  });

  const api = useApi();

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [coursesRes, deptsRes] = await Promise.all([
        api.get('/courses'),
        api.get('/departments')
      ]);
      setCourses(coursesRes.data);
      setDepartments(deptsRes.data);
      if (deptsRes.data.length > 0) {
        // Set default department for the create form
        setFormData(prev => ({ ...prev, departmentId: deptsRes.data[0]._id }));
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

  // --- NEW MODAL HANDLERS ---
  const clearForm = () => {
    setFormData({
      name: '',
      code: '',
      departmentId: departments.length > 0 ? departments[0]._id : ''
    });
    setFormError(null);
  };

  const handleOpenCreateModal = () => {
    clearForm();
    setCurrentCourse(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (course) => {
    setFormError(null);
    setCurrentCourse(course);
    setFormData({
      name: course.name,
      code: course.code,
      departmentId: course.department._id
    });
    setIsModalOpen(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // --- NEW UNIFIED SUBMIT HANDLER ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    if (!formData.departmentId) {
      setFormError('Please select a department.');
      return;
    }

    try {
      if (currentCourse) {
        // UPDATE (PUT)
        await api.put(`/courses/${currentCourse._id}`, formData);
      } else {
        // CREATE (POST)
        await api.post('/courses', formData);
      }
      setIsModalOpen(false);
      fetchData(); // Refresh the list
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save course.');
    }
  };
  
  const handleDelete = async (courseId) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        await api.delete(`/courses/${courseId}`);
        fetchData(); // Refresh the list
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete course.');
      }
    }
  };

  return (
    <div>
      {/* --- Page Header --- */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-text">Manage Courses</h1>
        <button
          onClick={handleOpenCreateModal} // Changed
          className="px-4 py-2 bg-primary text-white font-bold rounded-lg shadow-md hover:bg-primary-dark transition-colors"
        >
          Add New Course
        </button>
      </div>

      {/* --- Course List --- */}
      <div className="bg-background p-6 rounded-lg shadow-md border border-accent-border">
        {isLoading && <p>Loading...</p>}
        {error && <p className="text-accent-danger">{error}</p>}
        {!isLoading && !error && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-accent-border">
              <thead className="bg-background-light">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Code</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Department</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-text-secondary uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-background divide-y divide-accent-border">
                {courses.map((course) => (
                  <tr key={course._id}>
                    <td className="px-4 py-3 text-sm font-medium text-text">{course.code}</td>
                    <td className="px-4 py-3 text-sm text-text-secondary">{course.name}</td>
                    <td className="px-4 py-3 text-sm text-text-secondary">{course.department?.name || 'N/A'}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-3">
                      {/* --- NEW EDIT BUTTON --- */}
                      <button
                        onClick={() => handleOpenEditModal(course)}
                        className="text-primary hover:text-primary-dark"
                        title="Edit Course"
                      >
                        <FaEdit size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(course._id)}
                        className="text-accent-danger hover:text-red-800"
                        title="Delete Course"
                      >
                        <FaTrash size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* --- REUSABLE Create/Edit Modal --- */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={currentCourse ? "Edit Course" : "Add New Course"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && <p className="text-sm text-accent-danger">{formError}</p>}
          <div>
            <label className="block text-sm font-medium text-text-secondary">Course Name</label>
            <input type="text" name="name" value={formData.name} onChange={handleFormChange} required
              className="mt-1 block w-full px-3 py-2 border border-accent-border rounded-md shadow-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary">Course Code</label>
            <input type="text" name="code" value={formData.code} onChange={handleFormChange} required
              className="mt-1 block w-full px-3 py-2 border border-accent-border rounded-md shadow-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary">Department</label>
            <select name="departmentId" value={formData.departmentId} onChange={handleFormChange}
              className="mt-1 block w-full px-3 py-2 border border-accent-border rounded-md shadow-sm bg-white">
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
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};

export default CoursesPage;