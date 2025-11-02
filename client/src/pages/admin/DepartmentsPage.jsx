import React, { useState, useEffect } from 'react';
import useApi from '../../hooks/useApi';
import Modal from '../../components/Modal';
import { FaEdit, FaTrash } from 'react-icons/fa';

const DepartmentsPage = () => {
  const [departments, setDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // --- NEW STATE ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentDept, setCurrentDept] = useState(null); // null = Create, object = Edit
  const [formError, setFormError] = useState(null);

  // Form state (now used for both create and edit)
  const [formData, setFormData] = useState({
    name: '',
    diplomaName: '',
    academicOfficer: '',
    dean: ''
  });

  const api = useApi();

  const fetchDepartments = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/departments');
      setDepartments(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch departments.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  // --- NEW MODAL HANDLERS ---
  const clearForm = () => {
    setFormData({ name: '', diplomaName: '', academicOfficer: '', dean: '' });
    setFormError(null);
  };

  const handleOpenCreateModal = () => {
    clearForm();
    setCurrentDept(null); // Set to "Create" mode
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (dept) => {
    setFormError(null);
    setCurrentDept(dept); // Set to "Edit" mode
    setFormData({ // Pre-fill the form with existing data
      name: dept.name,
      diplomaName: dept.diplomaName,
      academicOfficer: dept.academicOfficer,
      dean: dept.dean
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
    
    try {
      if (currentDept) {
        // UPDATE (PUT)
        await api.put(`/departments/${currentDept._id}`, formData);
      } else {
        // CREATE (POST)
        await api.post('/departments', formData);
      }
      setIsModalOpen(false);
      fetchDepartments(); // Re-fetch the list
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save department.');
    }
  };

  // --- NEW DELETE HANDLER ---
  const handleDelete = async (deptId) => {
    if (window.confirm('Are you sure you want to delete this department?')) {
      try {
        await api.delete(`/departments/${deptId}`);
        fetchDepartments(); // Refresh list
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete department.');
      }
    }
  };

  return (
    <div>
      {/* --- Page Header --- */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-text">Manage Departments</h1>
        <button
          onClick={handleOpenCreateModal} // Changed
          className="px-4 py-2 bg-primary text-white font-bold rounded-lg shadow-md hover:bg-primary-dark transition-colors"
        >
          Add New Department
        </button>
      </div>

      {/* --- Department List --- */}
      <div className="bg-background p-6 rounded-lg shadow-md border border-accent-border">
        {isLoading && <p>Loading...</p>}
        {error && <p className="text-accent-danger">{error}</p>}
        {!isLoading && !error && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-accent-border">
              <thead className="bg-background-light">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Diploma</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Dean</th>
                  {/* --- NEW COLUMN --- */}
                  <th className="px-4 py-3 text-right text-xs font-medium text-text-secondary uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-background divide-y divide-accent-border">
                {departments.map((dept) => (
                  <tr key={dept._id}>
                    <td className="px-4 py-3 text-sm font-medium text-text whitespace-nowrap">{dept.name}</td>
                    <td className="px-4 py-3 text-sm text-text-secondary whitespace-nowrap">{dept.diplomaName}</td>
                    <td className="px-4 py-3 text-sm text-text-secondary whitespace-nowrap">{dept.dean}</td>
                    {/* --- NEW ACTIONS --- */}
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-3">
                      <button
                        onClick={() => handleOpenEditModal(dept)}
                        className="text-primary hover:text-primary-dark"
                        title="Edit Department"
                      >
                        <FaEdit size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(dept._id)}
                        className="text-accent-danger hover:text-red-800"
                        title="Delete Department"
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
        title={currentDept ? "Edit Department" : "Add New Department"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && <p className="text-sm text-accent-danger">{formError}</p>}
          <div>
            <label className="block text-sm font-medium text-text-secondary">Name (e.g., "Health Science")</label>
            <input type="text" name="name" value={formData.name} onChange={handleFormChange} required
              className="mt-1 block w-full px-3 py-2 border border-accent-border rounded-md shadow-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary">Diploma Name (e.g., "Diploma of Health")</label>
            <input type="text" name="diplomaName" value={formData.diplomaName} onChange={handleFormChange} required
              className="mt-1 block w-full px-3 py-2 border border-accent-border rounded-md shadow-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary">Academic Officer</label>
            <input type="text" name="academicOfficer" value={formData.academicOfficer} onChange={handleFormChange} required
              className="mt-1 block w-full px-3 py-2 border border-accent-border rounded-md shadow-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary">Dean / Director</label>
            <input type="text" name="dean" value={formData.dean} onChange={handleFormChange} required
              className="mt-1 block w-full px-3 py-2 border border-accent-border rounded-md shadow-sm" />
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

export default DepartmentsPage;