import React, { useState, useEffect } from 'react';
import useApi from '../../hooks/useApi';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/Modal';
import { FaEdit, FaTrash, FaUserShield } from 'react-icons/fa';

const ManageAdminsPage = () => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Modal States
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  // Form States
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({ email: '', password: '', role: 'Admin' });
  const [formError, setFormError] = useState(null);
  
  const api = useApi();
  const { user: currentUser } = useAuth(); // Get the currently logged-in SuperAdmin

  // --- Data Fetching ---
  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/admin/users');
      setUsers(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch user accounts.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // --- Modal & Form Handling ---
  const handleOpenCreateModal = () => {
    setFormError(null);
    setFormData({ email: '', password: '', role: 'Admin' });
    setIsCreateModalOpen(true);
  };

  const handleOpenEditModal = (user) => {
    setFormError(null);
    setSelectedUser(user);
    setFormData({ email: user.email, role: user.role, password: '' }); // Pre-fill form
    setIsEditModalOpen(true);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // --- API Actions ---
  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setFormError(null);
    try {
      await api.post('/admin/create-admin', {
        email: formData.email,
        password: formData.password,
      });
      fetchUsers();
      setIsCreateModalOpen(false);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create user.');
    }
  };

  const handleUpdateAdmin = async (e) => {
    e.preventDefault();
    setFormError(null);
    
    // Build payload (only send password if it's being changed)
    const payload = {
      email: formData.email,
      role: formData.role,
    };
    if (formData.password) {
      payload.password = formData.password;
    }

    try {
      await api.put(`/admin/users/${selectedUser._id}`, payload);
      fetchUsers();
      setIsEditModalOpen(false);
      setSelectedUser(null);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to update user.');
    }
  };

  const handleDeleteUser = async (userId) => {
    // Safety check
    if (userId === currentUser._id) {
      alert("Error: You cannot delete your own account.");
      return;
    }
    if (window.confirm('Are you sure you want to permanently delete this user?')) {
      try {
        await api.delete(`/admin/users/${userId}`);
        fetchUsers(); // Refresh the list
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete user.');
      }
    }
  };
  
  // --- Render Logic ---
  return (
    <div>
      {/* --- Page Header --- */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-text">Manage Admins</h1>
        <button
          onClick={handleOpenCreateModal}
          className="px-4 py-2 bg-primary text-white font-bold rounded-lg shadow-md hover:bg-primary-dark transition-colors"
        >
          Add New Admin
        </button>
      </div>

      {/* --- Admin List --- */}
      <div className="bg-background p-6 rounded-lg shadow-md border border-accent-border">
        {isLoading && <p>Loading...</p>}
        {error && <p className="text-accent-danger">{error}</p>}
        {!isLoading && !error && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-accent-border">
              <thead className="bg-background-light">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Email</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Role</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">Joined</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-text-secondary uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-background divide-y divide-accent-border">
                {users.map((user) => (
                  <tr key={user._id}>
                    <td className="px-4 py-3 text-sm font-medium text-text">{user.email}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        user.role === 'SuperAdmin' ? 'bg-primary-light text-primary-dark' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-text-secondary">{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-3">
                      <button
                        onClick={() => handleOpenEditModal(user)}
                        className="text-primary hover:text-primary-dark"
                        title="Edit User"
                      >
                        <FaEdit size={18} />
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user._id)}
                        disabled={user._id === currentUser._id} // Disable deleting yourself
                        className="text-accent-danger hover:text-red-800 disabled:text-gray-300 disabled:cursor-not-allowed"
                        title="Delete User"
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

      {/* --- Create Admin Modal --- */}
      <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Create New Admin">
        <form onSubmit={handleCreateAdmin} className="space-y-4">
          {formError && <p className="text-sm text-accent-danger">{formError}</p>}
          <div>
            <label className="block text-sm font-medium text-text-secondary">Email Address</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required
              className="mt-1 block w-full px-3 py-2 border border-accent-border rounded-md shadow-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary">Password</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} required minLength={6}
              className="mt-1 block w-full px-3 py-2 border border-accent-border rounded-md shadow-sm" />
          </div>
          <div className="pt-4 flex justify-end">
            <button type="submit"
              className="px-4 py-2 bg-primary text-white font-bold rounded-lg shadow-md hover:bg-primary-dark">
              Create Account
            </button>
          </div>
        </form>
      </Modal>

      {/* --- Edit Admin Modal --- */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title={`Edit User: ${selectedUser?.email}`}>
        <form onSubmit={handleUpdateAdmin} className="space-y-4">
          {formError && <p className="text-sm text-accent-danger">{formError}</p>}
          <div>
            <label className="block text-sm font-medium text-text-secondary">Email Address</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required
              className="mt-1 block w-full px-3 py-2 border border-accent-border rounded-md shadow-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary">Role</label>
            <select name="role" value={formData.role} onChange={handleChange}
              disabled={selectedUser?._id === currentUser?._id} // Don't let user change their own role
              className="mt-1 block w-full px-3 py-2 border border-accent-border rounded-md shadow-sm bg-white disabled:bg-gray-100"
            >
              <option value="Admin">Admin</option>
              <option value="SuperAdmin">SuperAdmin</option>
            </select>
          </div>
          <hr />
          <p className="text-sm text-text-secondary">Leave password blank to keep it unchanged.</p>
          <div>
            <label className="block text-sm font-medium text-text-secondary">New Password</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} minLength={6}
              className="mt-1 block w-full px-3 py-2 border border-accent-border rounded-md shadow-sm" />
          </div>
          <div className="pt-4 flex justify-end">
            <button type="submit"
              className="px-4 py-2 bg-primary text-white font-bold rounded-lg shadow-md hover:bg-primary-dark">
              Save Changes
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ManageAdminsPage;