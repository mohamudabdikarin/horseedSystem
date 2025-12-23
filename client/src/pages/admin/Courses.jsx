import React, { useState, useEffect, useMemo } from 'react';
import useApi from '../../hooks/useApi';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import { FaEdit, FaTrash, FaChevronDown, FaChevronRight, FaPlus, FaBook } from 'react-icons/fa';
import { BookOpen, GraduationCap, Search } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';

const CoursesPage = () => {
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // UI State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentCourse, setCurrentCourse] = useState(null);
  const [formError, setFormError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedDepts, setExpandedDepts] = useState(new Set());
  
  // Confirm dialog state
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, courseId: null, courseName: '' });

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
      
      // Expand all departments by default
      setExpandedDepts(new Set(deptsRes.data.map(d => d._id)));
      
      if (deptsRes.data.length > 0) {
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

  // Group courses by department
  const coursesByDepartment = useMemo(() => {
    const grouped = {};
    departments.forEach(dept => {
      grouped[dept._id] = {
        department: dept,
        courses: courses.filter(c => c.department?._id === dept._id)
      };
    });
    return grouped;
  }, [courses, departments]);

  // Filter courses by search term
  const filteredCoursesByDept = useMemo(() => {
    if (!searchTerm) return coursesByDepartment;
    
    const filtered = {};
    Object.keys(coursesByDepartment).forEach(deptId => {
      const deptData = coursesByDepartment[deptId];
      const matchingCourses = deptData.courses.filter(course =>
        course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.code.toLowerCase().includes(searchTerm.toLowerCase())
      );
      if (matchingCourses.length > 0) {
        filtered[deptId] = {
          ...deptData,
          courses: matchingCourses
        };
      }
    });
    return filtered;
  }, [coursesByDepartment, searchTerm]);

  const toggleDepartment = (deptId) => {
    setExpandedDepts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(deptId)) {
        newSet.delete(deptId);
      } else {
        newSet.add(deptId);
      }
      return newSet;
    });
  };

  const expandAll = () => {
    setExpandedDepts(new Set(departments.map(d => d._id)));
  };

  const collapseAll = () => {
    setExpandedDepts(new Set());
  };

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
  
  // --- DELETE HANDLERS ---
  const handleDeleteClick = (courseId, courseName) => {
    setConfirmDialog({ isOpen: true, courseId, courseName });
  };

  const handleConfirmDelete = async () => {
    try {
      await api.delete(`/courses/${confirmDialog.courseId}`);
      toast.success('Course deleted successfully!');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete course.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
          <div>
            <h1 className="text-[26px] font-bold text-[#1F2937] mb-1">Manage Courses</h1>
            <p className="text-[15px] text-[#6B7280]">Organize and manage courses by department</p>
          </div>
          <Button onClick={handleOpenCreateModal} size="default" className="rounded-xl px-5">
            <FaPlus className="w-3.5 h-3.5 mr-2" />
            Add Course
          </Button>
        </div>

        {/* Search and Controls */}
        <Card className="p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-center">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#9CA3AF] w-4 h-4" />
              <Input
                type="text"
                placeholder="Search courses by name or code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-10 rounded-xl"
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={expandAll} className="rounded-lg text-[13px]">
                Expand All
              </Button>
              <Button variant="outline" size="sm" onClick={collapseAll} className="rounded-lg text-[13px]">
                Collapse All
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Loading & Error States */}
      {isLoading && (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto mb-4"></div>
            <p className="text-neutral-500">Loading courses...</p>
          </div>
        </div>
      )}

      {error && (
        <Card className="p-6">
          <p className="text-center text-error">{error}</p>
        </Card>
      )}

      {/* Courses by Department */}
      {!isLoading && !error && (
        <div className="space-y-4">
          {Object.keys(filteredCoursesByDept).length === 0 ? (
            <Card className="p-12">
              <div className="text-center">
                <BookOpen className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-neutral-700 mb-2">
                  {searchTerm ? 'No courses found' : 'No courses yet'}
                </h3>
                <p className="text-neutral-500">
                  {searchTerm ? 'Try adjusting your search terms' : 'Get started by adding your first course'}
                </p>
              </div>
            </Card>
          ) : (
            Object.entries(filteredCoursesByDept).map(([deptId, { department, courses: deptCourses }]) => {
              const isExpanded = expandedDepts.has(deptId);
              
              return (
                <Card key={deptId} className="overflow-hidden">
                  {/* Department Header */}
                  <div
                    onClick={() => toggleDepartment(deptId)}
                    className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-neutral-50 transition-colors border-b border-neutral-100"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-primary/10 rounded-xl flex items-center justify-center">
                        <GraduationCap className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <h2 className="text-[15px] font-semibold text-[#1F2937]">{department.name}</h2>
                        <p className="text-[12px] text-[#6B7280]">
                          {deptCourses.length} {deptCourses.length === 1 ? 'course' : 'courses'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="font-mono text-[12px] px-2 py-0.5">
                        {deptCourses.length}
                      </Badge>
                      {isExpanded ? (
                        <FaChevronDown className="w-4 h-4 text-[#9CA3AF]" />
                      ) : (
                        <FaChevronRight className="w-4 h-4 text-[#9CA3AF]" />
                      )}
                    </div>
                  </div>

                  {/* Course List */}
                  {isExpanded && (
                    <div className="divide-y divide-neutral-100">
                      {deptCourses.length === 0 ? (
                        <div className="p-6 text-center text-[#6B7280]">
                          <FaBook className="w-10 h-10 text-neutral-200 mx-auto mb-2" />
                          <p className="text-[14px]">No courses in this department</p>
                        </div>
                      ) : (
                        deptCourses.map((course) => (
                          <div
                            key={course._id}
                            className="flex items-center justify-between px-5 py-3 hover:bg-neutral-50 transition-colors"
                          >
                            <div className="flex items-center gap-3 flex-1">
                              <div className="w-8 h-8 bg-[#E5E7EB] rounded-lg flex items-center justify-center">
                                <FaBook className="w-3.5 h-3.5 text-[#6B7280]" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="text-[14px] font-medium text-[#1F2937] truncate">{course.name}</h3>
                                <p className="text-[12px] text-[#6B7280] font-mono">{course.code}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleOpenEditModal(course)}
                                className="w-8 h-8 p-0 text-primary hover:text-primary-700 hover:bg-primary/10 rounded-lg"
                              >
                                <FaEdit className="w-3.5 h-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteClick(course._id, course.name)}
                                className="w-8 h-8 p-0 text-red-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                              >
                                <FaTrash className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </Card>
              );
            })
          )}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={currentCourse ? "Edit Course" : "Add New Course"}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {formError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800">{formError}</p>
            </div>
          )}
          
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-neutral-700">Course Name *</label>
            <Input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleFormChange}
              placeholder="e.g., Introduction to Computer Science"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-neutral-700">Course Code *</label>
            <Input
              type="text"
              name="code"
              value={formData.code}
              onChange={handleFormChange}
              placeholder="e.g., CS101"
              className="font-mono"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-neutral-700">Department *</label>
            <select
              name="departmentId"
              value={formData.departmentId}
              onChange={handleFormChange}
              className="flex h-11 w-full rounded-lg border border-neutral-300 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              required
            >
              {departments.map((dept) => (
                <option key={dept._id} value={dept._id}>
                  {dept.name}
                </option>
              ))}
            </select>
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
              {currentCourse ? 'Update Course' : 'Create Course'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* --- Delete Confirmation Dialog --- */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ isOpen: false, courseId: null, courseName: '' })}
        onConfirm={handleConfirmDelete}
        title="Delete Course"
        message={`Are you sure you want to delete "${confirmDialog.courseName}"? This action cannot be undone.`}
        confirmText="Delete"
      />
    </div>
  );
};

export default CoursesPage;