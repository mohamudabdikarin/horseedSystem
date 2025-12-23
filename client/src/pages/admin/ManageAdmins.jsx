import React, { useState, useEffect } from 'react';
import useApi from '../../hooks/useApi';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import { FaEdit, FaTrash, FaUserShield } from 'react-icons/fa';
import { toast } from 'sonner';

const ManageAdminsPage = () => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({ email: '', password: '', role: 'Admin' });
  const [formError, setFormError] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, userId: null, userEmail: '' });
  
  const api = useApi();
  const { user: currentUser, setUser } = useAuth();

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

  const handleOpenCreateModal = () => {
    setFormError(null);
    setFormData({ email: '', password: '', role: 'Admin' });
    setIsCreateModalOpen(true);
  };

  const handleOpenEditModal = (user) => {
    setFormError(null);
    setSelectedUser(user);
    setFormData({ email: user.email, role: user.role, password: '' });
    setIsEditModalOpen(true);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setFormError(null);
    try {
      await api.post('/admin/create-admin', {
        email: formData.email,
        password: formData.password,
        role: formData.role,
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

    try {
      const response = await api.put(`/admin/users/${selectedUser._id}`, {
        email: formData.email,
        role: formData.role,
      });
      
      // If user is updating their own account, update localStorage and auth context
      if (selectedUser._id === currentUser._id) {
        localStorage.setItem('userRole', formData.role);
        // Update the auth context with new user data
        const updatedUser = { ...currentUser, role: formData.role, email: formData.email };
        setUser(updatedUser);
        toast.success('Your account updated successfully! Dashboard will refresh.');
        // Force a page reload to refresh the dashboard with new role
        setTimeout(() => window.location.reload(), 1000);
      } else {
        toast.success('Admin updated successfully!');
      }
      
      fetchUsers();
      setIsEditModalOpen(false);
      setSelectedUser(null);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to update user.');
    }
  };

  const refreshUserRole = async () => {
    try {
      const response = await api.get('/users/me');
      const actualRole = response.data.role;
      localStorage.setItem('userRole', actualRole);
      toast.success(`Role refreshed: ${actualRole}. Page will reload.`);
      setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
      toast.error('Failed to refresh role');
    }
  };

  const handleDeleteClick = (userId, userEmail) => {
    if (currentUser && userId === currentUser._id) {
      toast.error("You cannot delete your own account.");
      return;
    }
    setConfirmDialog({ isOpen: true, userId, userEmail });
  };

  const handleConfirmDelete = async () => {
    try {
      await api.delete(`/admin/users/${confirmDialog.userId}`);
      toast.success('User deleted successfully!');
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user.');
    }
  };
  
  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-[26px] font-bold text-[#1F2937] mb-1">Manage Admins</h1>
          <p className="text-[15px] text-[#6B7280]">Create and manage administrator accounts</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={refreshUserRole}
            className="px-4 py-2.5 bg-neutral-100 text-neutral-700 text-[14px] font-medium rounded-xl hover:bg-neutral-200 transition-all whitespace-nowrap"
            title="Refresh your role from server"
          >
            Refresh Role
          </button>
          <button
            onClick={handleOpenCreateModal}
            className="px-5 py-2.5 bg-primary text-white text-[14px] font-semibold rounded-xl shadow-[0_2px_8px_rgba(39,76,119,0.25)] hover:bg-primary-700 hover:shadow-[0_4px_12px_rgba(39,76,119,0.35)] transition-all whitespace-nowrap"
          >
            Add New Admin
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-neutral-100 overflow-hidden">
        {isLoading && <div className="p-8 text-center text-[#6B7280]">Loading...</div>}
        {error && <div className="p-8 text-center text-red-500">{error}</div>}
        {!isLoading && !error && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-neutral-100">
              <thead className="bg-[#F8F9FB]">
                <tr>
                  <th className="px-6 py-4 text-left text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider">Email</th>
                  <th className="px-6 py-4 text-left text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider">Role</th>
                  <th className="px-6 py-4 text-left text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider">Joined</th>
                  <th className="px-6 py-4 text-right text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-neutral-100">
                {users.map((user) => (
                  <tr key={user._id} className="hover:bg-neutral-50 transition-colors">
                    <td className="px-6 py-5 whitespace-nowrap text-[14px] font-medium text-[#1F2937]">{user.email}</td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <span className={`px-3 py-1.5 rounded-full text-[12px] font-semibold ${
                        user.role === 'SuperAdmin' 
                          ? 'bg-primary/10 text-primary' 
                          : user.role === 'AttendanceManager'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-neutral-100 text-[#6B7280]'
                      }`}>
                        {user.role === 'AttendanceManager' ? 'Attendance Manager' : user.role}
                      </span>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-[14px] text-[#6B7280]">{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-5 whitespace-nowrap text-right space-x-3">
                      <button
                        onClick={() => handleOpenEditModal(user)}
                        className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-primary hover:bg-primary/10 transition-colors"
                        title="Edit User"
                      >
                        <FaEdit size={15} />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(user._id, user.email)}
                        disabled={currentUser && user._id === currentUser._id}
                        className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-red-500 hover:bg-red-50 disabled:text-neutral-300 disabled:cursor-not-allowed transition-colors"
                        title="Delete User"
                      >
                        <FaTrash size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Create New Admin">
        <form onSubmit={handleCreateAdmin} className="space-y-4">
          {formError && <p className="text-[14px] text-red-500">{formError}</p>}
          <div>
            <label className="block text-[13px] font-medium text-[#1F2937] mb-1.5">Email Address</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required
              className="block w-full px-4 py-2.5 text-[14px] border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#1F2937] mb-1.5">Password</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} required minLength={6}
              className="block w-full px-4 py-2.5 text-[14px] border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#1F2937] mb-1.5">Role</label>
            <select name="role" value={formData.role} onChange={handleChange}
              className="block w-full px-4 py-2.5 text-[14px] border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white"
            >
              <option value="Admin">Admin</option>
              <option value="AttendanceManager">Attendance Manager</option>
              <option value="SuperAdmin">SuperAdmin</option>
            </select>
          </div>
          <div className="pt-3 flex justify-end gap-2">
            <button type="button" onClick={() => setIsCreateModalOpen(false)}
              className="px-4 py-2 text-[14px] font-medium text-[#6B7280] bg-neutral-100 rounded-xl hover:bg-neutral-200 transition-colors">
              Cancel
            </button>
            <button type="submit"
              className="px-5 py-2 text-[14px] font-semibold text-white bg-primary rounded-xl shadow-[0_2px_8px_rgba(39,76,119,0.25)] hover:bg-primary-700 transition-all">
              Create Account
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Admin">
        <form onSubmit={handleUpdateAdmin} className="space-y-4">
          {formError && <p className="text-[14px] text-red-500">{formError}</p>}
          <div>
            <label className="block text-[13px] font-medium text-[#1F2937] mb-1.5">Email Address</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required
              className="block w-full px-4 py-2.5 text-[14px] border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#1F2937] mb-1.5">Role</label>
            <select name="role" value={formData.role} onChange={handleChange}
              className="block w-full px-4 py-2.5 text-[14px] border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white"
            >
              <option value="Admin">Admin</option>
              <option value="AttendanceManager">Attendance Manager</option>
              <option value="SuperAdmin">SuperAdmin</option>
            </select>
            {selectedUser?._id === currentUser?._id && (
              <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <p className="text-[12px] text-amber-700 font-medium">⚠️ Warning: You are editing your own account</p>
                <p className="text-[11px] text-amber-600 mt-1">
                  Changing your role will affect your dashboard access. The page will reload after saving.
                </p>
              </div>
            )}
          </div>
          <div className="pt-3 flex justify-end gap-2">
            <button type="button" onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 text-[14px] font-medium text-[#6B7280] bg-neutral-100 rounded-xl hover:bg-neutral-200 transition-colors">
              Cancel
            </button>
            <button type="submit"
              className="px-5 py-2 text-[14px] font-semibold text-white bg-primary rounded-xl shadow-[0_2px_8px_rgba(39,76,119,0.25)] hover:bg-primary-700 transition-all">
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ isOpen: false, userId: null, userEmail: '' })}
        onConfirm={handleConfirmDelete}
        title="Delete Admin User"
        message={`Are you sure you want to delete "${confirmDialog.userEmail}"? This action cannot be undone.`}
        confirmText="Delete"
      />
    </div>
  );
};

export default ManageAdminsPage;