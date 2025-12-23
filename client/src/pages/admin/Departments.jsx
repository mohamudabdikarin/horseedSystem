import React, { useState, useEffect } from 'react';
import useApi from '../../hooks/useApi';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import { FaEdit, FaTrash, FaPlus, FaUserTie, FaGraduationCap } from 'react-icons/fa';
import { Building2, Users, BookOpen } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent } from '../../components/ui/card';

const DepartmentsPage = () => {
  const [departments, setDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentDept, setCurrentDept] = useState(null);
  const [formError, setFormError] = useState(null);
  
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, deptId: null, deptName: '' });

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

  const clearForm = () => {
    setFormData({ name: '', diplomaName: '', academicOfficer: '', dean: '' });
    setFormError(null);
  };

  const handleOpenCreateModal = () => {
    clearForm();
    setCurrentDept(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (dept) => {
    setFormError(null);
    setCurrentDept(dept);
    setFormData({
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    
    try {
      if (currentDept) {
        await api.put(`/departments/${currentDept._id}`, formData);
        toast.success('Department updated successfully!');
      } else {
        await api.post('/departments', formData);
        toast.success('Department created successfully!');
      }
      setIsModalOpen(false);
      fetchDepartments();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save department.');
    }
  };

  const handleDeleteClick = (deptId, deptName) => {
    setConfirmDialog({ isOpen: true, deptId, deptName });
  };

  const handleConfirmDelete = async () => {
    try {
      await api.delete(`/departments/${confirmDialog.deptId}`);
      toast.success('Department deleted successfully!');
      fetchDepartments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete department.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
          <div>
            <h1 className="text-[26px] font-bold text-[#1F2937] mb-1">Manage Departments</h1>
            <p className="text-[15px] text-[#6B7280]">Organize academic departments and their leadership</p>
          </div>
          <Button onClick={handleOpenCreateModal} size="default" className="rounded-xl px-5">
            <FaPlus className="w-3.5 h-3.5 mr-2" />
            Add Department
          </Button>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto mb-4"></div>
            <p className="text-neutral-500">Loading departments...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <Card className="p-6">
          <p className="text-center text-error">{error}</p>
        </Card>
      )}

      {/* Departments Grid */}
      {!isLoading && !error && (
        <>
          {departments.length === 0 ? (
            <Card className="p-12">
              <div className="text-center">
                <Building2 className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-neutral-700 mb-2">No departments yet</h3>
                <p className="text-neutral-500 mb-4">Get started by adding your first department</p>
                <Button onClick={handleOpenCreateModal}>
                  <FaPlus className="w-4 h-4 mr-2" />
                  Add Department
                </Button>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {departments.map((dept) => (
                <Card key={dept._id} className="overflow-hidden hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-all duration-300 group">
                  <CardContent className="p-0">
                    {/* Header - Reduced height */}
                    <div className="bg-gradient-to-br from-primary to-primary-700 px-5 py-4 text-white">
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                          <Building2 className="w-5 h-5" />
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => handleOpenEditModal(dept)}
                            className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-lg flex items-center justify-center transition-colors backdrop-blur-sm"
                            title="Edit Department"
                          >
                            <FaEdit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(dept._id, dept.name)}
                            className="w-8 h-8 bg-white/20 hover:bg-red-500 rounded-lg flex items-center justify-center transition-colors backdrop-blur-sm"
                            title="Delete Department"
                          >
                            <FaTrash className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <h2 className="text-[17px] font-bold mb-0.5 truncate text-white">{dept.name}</h2>
                      <p className="text-[13px] text-white/80 truncate">{dept.diplomaName}</p>
                    </div>

                    {/* Content */}
                    <div className="p-5 space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <FaUserTie className="w-4 h-4 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] text-[#6B7280] uppercase tracking-wider font-semibold mb-0.5">Dean / Director</p>
                          <p className="text-[14px] font-semibold text-[#1F2937] truncate">{dept.dean}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-emerald-50 rounded-lg flex items-center justify-center flex-shrink-0">
                          <FaGraduationCap className="w-4 h-4 text-emerald-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] text-[#6B7280] uppercase tracking-wider font-semibold mb-0.5">Academic Officer</p>
                          <p className="text-[14px] font-semibold text-[#1F2937] truncate">{dept.academicOfficer}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {/* Create/Edit Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={currentDept ? "Edit Department" : "Add New Department"}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {formError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800">{formError}</p>
            </div>
          )}
          
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-neutral-700">Department Name *</label>
            <Input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleFormChange}
              placeholder="e.g., Health Science"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-neutral-700">Diploma Name *</label>
            <Input
              type="text"
              name="diplomaName"
              value={formData.diplomaName}
              onChange={handleFormChange}
              placeholder="e.g., Diploma of Health Science"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-neutral-700">Academic Officer *</label>
            <Input
              type="text"
              name="academicOfficer"
              value={formData.academicOfficer}
              onChange={handleFormChange}
              placeholder="e.g., Dr. John Smith"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-neutral-700">Dean / Director *</label>
            <Input
              type="text"
              name="dean"
              value={formData.dean}
              onChange={handleFormChange}
              placeholder="e.g., Prof. Jane Doe"
              required
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              {currentDept ? 'Update Department' : 'Create Department'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ isOpen: false, deptId: null, deptName: '' })}
        onConfirm={handleConfirmDelete}
        title="Delete Department"
        message={`Are you sure you want to delete "${confirmDialog.deptName}"? This action cannot be undone.`}
        confirmText="Delete"
      />
    </div>
  );
};

export default DepartmentsPage;
